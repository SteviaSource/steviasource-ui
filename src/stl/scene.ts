/**
 * The three.js side of StvSTLViewer. Loaded lazily: StvSTLViewer.vue imports this module with a dynamic import() once
 * the viewer comes into view, so three.js (and this file) end up in their own chunk and pages without a viewer
 * never load them.
 *
 * Renders only when something changes: a drag or its inertia, a key tween, auto-rotate, a resize, a mode switch.
 * The loop stops by itself when nothing moves. Everything (geometry, materials, renderer, controls, observers) is
 * disposed in dispose().
 */
import {
  AmbientLight,
  Box3,
  BufferGeometry,
  Color,
  DirectionalLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Spherical,
  Vector3,
  WebGLRenderer,
  WireframeGeometry,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { StvSTLMode, StvSTLStats } from '../types'

/** Camera of the framed start view: 26° above the ground, from the front right. */
const HOME_ELEVATION = 26
const HOME_AZIMUTH = 35
/** The model fills about 70 % of the stage height (and at most 64 % of its width). */
const FIT_HEIGHT = 0.7
const FIT_WIDTH = 0.64
const FOV = 30
const MAX_DPR = 2
/** Elevation limits: never under the ground grid. */
const MIN_POLAR = (2 * Math.PI) / 180
const MAX_POLAR = (88 * Math.PI) / 180
const KEY_TWEEN_MS = 200 // --duration-panel
const RESET_TWEEN_MS = 420 // --duration-reveal

const INK = new Color('#0A0A0A')

export type InteractionKind = 'orbit' | 'zoom'

export interface ViewState {
  /** Degrees from the start view, −180…180. */
  azimuth: number
  /** Degrees above the ground. */
  elevation: number
  /** 1 = framed start view, 2 = twice as close. */
  zoom: number
}

export interface SceneOptions {
  reducedMotion: boolean
  /** Called whenever the camera moved (drag, inertia, tween, auto-rotate). */
  onView: (view: ViewState) => void
  /** A pointer / wheel / touch interaction started or changed kind (pinch after swipe) or ended (null). */
  onInteraction: (kind: InteractionKind | null) => void
  /** The WebGL context was lost and can't be used any more. */
  onContextLost: () => void
  /**
   * false: a picture, not a control (StvSTLMedia): no orbit, zoom or touch handling, and the canvas lets clicks
   * through to what is under it. Default true.
   */
  interactive?: boolean
  /** Pixel ratio the canvas renders at: the device's, within these limits. Defaults 1 and 2. */
  minPixelRatio?: number
  maxPixelRatio?: number
  /** Seconds per full turn of auto-rotate. Default 37.5 (OrbitControls speed 1.6). */
  turnSeconds?: number
  /** Start view: degrees around the model (default 35, front right) and above the ground (default 26). */
  startAzimuth?: number
  startElevation?: number
  /** Part of the stage height the model fills in the start view (default 0.7; at most 0.64 / 0.7 of that in width). */
  fit?: number
  /** Strength of the ground grid lines, 0–1 (default 1). */
  grid?: number
  /** Called after each frame drawn (StvSTLMedia fades the canvas in after the first one with the model). */
  onRender?: () => void
}

export interface StlScene {
  /** Parses the STL (binary or ASCII) and frames it. Throws when the file has no triangles. */
  load(buffer: ArrayBuffer): StvSTLStats
  setMode(mode: StvSTLMode): void
  setAutoRotate(on: boolean): void
  setReducedMotion(on: boolean): void
  /** Inline: horizontal swipes orbit, vertical swipes scroll the page. Fullscreen: free orbit. */
  setFullscreen(on: boolean): void
  /** Turns by the given degrees (keyboard). */
  orbitBy(azimuthDeg: number, elevationDeg: number): void
  /** Zooms in (factor > 1) or out (keyboard). */
  zoomBy(factor: number): void
  /** Back to the framed start view. */
  reset(): void
  dispose(): void
}

/** STL binary files are 84 bytes of header and count plus 50 bytes per triangle. */
function isBinaryStl(buffer: ArrayBuffer) {
  if (buffer.byteLength < 84) return false
  const count = new DataView(buffer).getUint32(80, true)
  return 84 + count * 50 === buffer.byteLength
}

/** Ink ground: a 5 mm grid that fades out, a faint light under the model and a soft contact shadow. */
function groundUniforms() {
  return {
    uCell: { value: 5 },
    uFade: { value: 100 },
    uShadow: { value: [10, 10] },
    uCenter: { value: [0, 0] },
    uGrid: { value: 1 },
  }
}
function groundMaterial(uniforms: ReturnType<typeof groundUniforms>) {
  return new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vXZ;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vXZ = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    // Output in sRGB directly (no colour-space chunk): ink #0A0A0A, lines a little lighter.
    fragmentShader: /* glsl */ `
      uniform float uCell;
      uniform float uFade;
      uniform vec2 uShadow;
      uniform vec2 uCenter;
      uniform float uGrid;
      varying vec2 vXZ;
      void main() {
        vec2 p = vXZ - uCenter;
        vec2 g = vXZ / uCell;
        vec2 d = abs(fract(g - 0.5) - 0.5) / fwidth(g);
        float line = 1.0 - min(min(d.x, d.y), 1.0);
        float r = length(p);
        float fade = 1.0 - smoothstep(uFade * 0.15, uFade, r);
        float glow = (1.0 - smoothstep(0.0, uFade * 0.55, r)) * 0.035;
        float s = length(p / uShadow);
        float shadow = (1.0 - smoothstep(0.35, 1.3, s)) * 0.75;
        vec3 ink = vec3(0.0392);
        vec3 col = ink + glow;
        col = mix(col, vec3(0.16), line * fade * fade * 0.8 * uGrid);
        col *= 1.0 - shadow;
        gl_FragColor = vec4(col, 1.0);
      }`,
  })
}

/** 5 mm for small parts; coarser for big ones so the grid stays a grid. */
function cellFor(maxDim: number) {
  for (const c of [5, 10, 25, 50, 100, 250]) if (maxDim / c <= 12) return c
  return 500
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 5) // close to --ease-out (0.23, 1, 0.32, 1)

export function createStlScene(host: HTMLElement, options: SceneOptions): StlScene {
  let reduced = options.reducedMotion
  let renderer: WebGLRenderer
  try {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: 'low-power' })
  } catch (e) {
    throw new Error(`WebGL unavailable: ${(e as Error).message}`)
  }
  const interactive = options.interactive !== false
  renderer.setPixelRatio(
    Math.max(options.minPixelRatio ?? 1, Math.min(window.devicePixelRatio || 1, options.maxPixelRatio ?? MAX_DPR)),
  )
  renderer.setClearColor(INK, 1)
  const canvas = renderer.domElement
  canvas.className = 'stv-stl__gl'
  canvas.setAttribute('aria-hidden', 'true')
  host.appendChild(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 1000)
  scene.add(camera)
  scene.add(new AmbientLight(0xffffff, 0.35))
  // Key and fill light move with the camera: every side you turn to is lit the same way.
  const key = new DirectionalLight(0xffffff, 2.6)
  key.position.set(-1.2, 1.8, 1)
  camera.add(key)
  const fill = new DirectionalLight(0xffffff, 0.45)
  fill.position.set(1.4, -0.2, 0.6)
  camera.add(fill)

  const groundU = groundUniforms()
  groundU.uGrid.value = options.grid ?? 1
  const ground = new Mesh(new PlaneGeometry(1, 1), groundMaterial(groundU))
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)

  const solidMaterial = new MeshStandardMaterial({ color: '#bdbdbd', roughness: 0.7, metalness: 0 })
  const wireBaseMaterial = new MeshStandardMaterial({
    color: '#1c1c1c',
    roughness: 1,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
  const wireMaterial = new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.42 })
  let mesh: Mesh | null = null
  let wire: LineSegments | null = null
  let mode: StvSTLMode = 'solid'

  // Pointer listener before OrbitControls' own, so a touch can lock the elevation first (inline swipes orbit only
  // around the vertical axis; vertical swipes belong to the page, touch-action: pan-y).
  let fullscreen = false
  let touches = 0
  const onTouchDown = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    touches++
    if (!fullscreen && touches === 1) {
      const phi = controls.getPolarAngle()
      controls.minPolarAngle = phi
      controls.maxPolarAngle = phi
    }
  }
  const onTouchUp = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return
    touches = Math.max(0, touches - 1)
    if (touches === 0) unlockPolar()
  }
  function unlockPolar() {
    if (controls.minPolarAngle === MIN_POLAR && controls.maxPolarAngle === MAX_POLAR) return
    controls.minPolarAngle = MIN_POLAR
    controls.maxPolarAngle = MAX_POLAR
    // Drop the vertical inertia collected while locked, or the view would drift up after the swipe.
    ;(controls as unknown as { _sphericalDelta: Spherical })._sphericalDelta.phi = 0
  }
  if (interactive) {
    canvas.addEventListener('pointerdown', onTouchDown)
    canvas.addEventListener('pointerup', onTouchUp)
    canvas.addEventListener('pointercancel', onTouchUp)
  }

  // Not interactive: OrbitControls only drives auto-rotate (no DOM element, so it attaches no listeners).
  const controls = new OrbitControls(camera, interactive ? canvas : undefined)
  controls.enableDamping = !reduced
  controls.dampingFactor = 0.12
  controls.rotateSpeed = 0.75
  controls.zoomSpeed = 0.8
  // OrbitControls turns 2π / 60 · speed per second.
  controls.autoRotateSpeed = options.turnSeconds ? 60 / options.turnSeconds : 1.6
  controls.minPolarAngle = MIN_POLAR
  controls.maxPolarAngle = MAX_POLAR
  controls.screenSpacePanning = true
  if (interactive) {
    controls.cursorStyle = 'grab'
    canvas.style.touchAction = 'pan-y'
  } else {
    controls.enabled = false
    canvas.style.pointerEvents = 'none'
  }

  // Framed start view, set by frame().
  const home = {
    target: new Vector3(),
    distance: 50,
    theta: ((options.startAzimuth ?? HOME_AZIMUTH) * Math.PI) / 180,
    phi: ((90 - (options.startElevation ?? HOME_ELEVATION)) * Math.PI) / 180,
  }
  const fitH = options.fit ?? FIT_HEIGHT
  const fitW = (FIT_WIDTH / FIT_HEIGHT) * fitH
  let box: Box3 | null = null
  let atHome = true

  // ---- render loop (on demand) ----------------------------------------------------------------------------
  let raf = 0
  let last = 0
  /** On screen and the tab is showing: rendering pauses otherwise. */
  let visible = true
  let onScreen = true
  let dirty = true
  let pointerDown = false
  let tween: null | {
    start: number
    ms: number
    from: { target: Vector3; distance: number; theta: number; phi: number }
    to: { target: Vector3; distance: number; theta: number; phi: number }
  } = null
  const sph = new Spherical()
  const tmp = new Vector3()

  function request() {
    if (!raf && visible) raf = requestAnimationFrame(tick)
  }
  function applyView(v: { target: Vector3; distance: number; theta: number; phi: number }) {
    controls.target.copy(v.target)
    sph.set(v.distance, v.phi, v.theta)
    camera.position.copy(tmp.setFromSpherical(sph).add(v.target))
    camera.lookAt(v.target)
  }
  function currentView() {
    tmp.copy(camera.position).sub(controls.target)
    sph.setFromVector3(tmp)
    return { target: controls.target.clone(), distance: sph.radius, theta: sph.theta, phi: sph.phi }
  }
  function tick(t: number) {
    raf = 0
    const dt = last ? Math.min((t - last) / 1000, 0.1) : 1 / 60
    last = t
    let moving = false
    if (tween) {
      const k = Math.min(1, (t - tween.start) / tween.ms)
      const e = easeOut(k)
      const f = tween.from
      const to = tween.to
      applyView({
        target: f.target.clone().lerp(to.target, e),
        distance: f.distance + (to.distance - f.distance) * e,
        theta: f.theta + (to.theta - f.theta) * e,
        phi: f.phi + (to.phi - f.phi) * e,
      })
      if (k >= 1) tween = null
      moving = true
    }
    const changed = controls.update(dt)
    if (changed || moving || dirty) {
      renderer.render(scene, camera)
      dirty = false
      options.onRender?.()
    }
    if (changed || moving || tween || controls.autoRotate || pointerDown) request()
    else last = 0
  }
  function invalidate() {
    dirty = true
    request()
  }

  function viewState(): ViewState {
    const v = currentView()
    let az = ((v.theta - home.theta) * 180) / Math.PI
    az = ((((az + 180) % 360) + 360) % 360) - 180
    return { azimuth: az, elevation: 90 - (v.phi * 180) / Math.PI, zoom: home.distance / v.distance }
  }

  const STATE_ZOOM = new Set([1, 5, 6]) // DOLLY, TOUCH_DOLLY_PAN, TOUCH_DOLLY_ROTATE
  controls.addEventListener('start', () => {
    tween = null
    atHome = false
    pointerDown = true
    // Wheel zoom has no state; pointer and touch gestures set it before 'start'.
    const state = (controls as unknown as { state: number }).state
    options.onInteraction(state === -1 || STATE_ZOOM.has(state) ? 'zoom' : 'orbit')
    request()
  })
  controls.addEventListener('end', () => {
    pointerDown = false
    options.onInteraction(null)
  })
  controls.addEventListener('change', () => {
    dirty = true
    options.onView(viewState())
  })

  // ---- framing --------------------------------------------------------------------------------------------
  /** Points whose projection is fitted: up to ~4000 vertices of the model (its silhouette), else the box corners. */
  let fitPoints: Vector3[] = []
  function setFitPoints(geometry: BufferGeometry | null) {
    if (!geometry) {
      const b = box!
      fitPoints = []
      for (const x of [b.min.x, b.max.x])
        for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) fitPoints.push(new Vector3(x, y, z))
      return
    }
    const pos = geometry.getAttribute('position')
    const stride = Math.max(1, Math.floor(pos.count / 4000))
    fitPoints = []
    for (let i = 0; i < pos.count; i += stride) fitPoints.push(new Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)))
  }
  const projected = new Vector3()
  function projectedExtent(distance: number, target: Vector3) {
    applyView({ target, distance, theta: home.theta, phi: home.phi })
    camera.updateMatrixWorld()
    let xMin = Infinity
    let xMax = -Infinity
    let yMin = Infinity
    let yMax = -Infinity
    for (const v of fitPoints) {
      const p = projected.copy(v).project(camera)
      if (p.x < xMin) xMin = p.x
      if (p.x > xMax) xMax = p.x
      if (p.y < yMin) yMin = p.y
      if (p.y > yMax) yMax = p.y
    }
    return { w: (xMax - xMin) / 2, h: (yMax - yMin) / 2, cx: (xMax + xMin) / 2, cy: (yMax + yMin) / 2 }
  }
  function fitDistance(target: Vector3) {
    const size = box!.getSize(new Vector3()).length()
    let lo = size * 0.2
    let hi = size * 40
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2
      const e = projectedExtent(mid, target)
      if (e.h <= fitH && e.w <= fitW) hi = mid
      else lo = mid
    }
    return hi
  }
  /** Distance and target of the start view for the current aspect ratio; the model is centred on the stage. */
  function frame() {
    if (!box) return
    const target = box.getCenter(new Vector3())
    let distance = fitDistance(target)
    // Centre the silhouette: move the target along the camera's right and up by the projected offset, fit again.
    const tan = Math.tan(((FOV / 2) * Math.PI) / 180)
    for (let pass = 0; pass < 2; pass++) {
      const { cx, cy } = projectedExtent(distance, target)
      const right = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
      const up = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion)
      target.addScaledVector(right, cx * tan * camera.aspect * distance)
      target.addScaledVector(up, cy * tan * distance)
      distance = fitDistance(target)
    }
    home.target.copy(target)
    home.distance = distance
    controls.minDistance = distance * 0.3
    controls.maxDistance = distance * 3
    camera.near = distance / 100
    camera.far = distance * 100
    camera.updateProjectionMatrix()
  }

  // ---- size -----------------------------------------------------------------------------------------------
  function resize() {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    if (box) {
      const before = currentView()
      const zoom = home.distance / before.distance
      frame()
      // Keep the user's angle and zoom; the start view follows the new aspect.
      applyView(atHome ? home : { ...before, distance: home.distance / zoom })
    }
    invalidate()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  function updateVisible() {
    visible = onScreen && !document.hidden
    if (visible) invalidate()
    else {
      cancelAnimationFrame(raf)
      raf = 0
      last = 0
    }
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting
    updateVisible()
  })
  io.observe(host)
  document.addEventListener('visibilitychange', updateVisible)

  const onLost = (e: Event) => {
    e.preventDefault()
    options.onContextLost()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  // Ground before the model arrives: grid around a 25 mm part, so loading and error show the same stage.
  function setGround(b: Box3) {
    const size = b.getSize(new Vector3())
    const maxDim = Math.max(size.x, size.y, size.z)
    const centre = b.getCenter(new Vector3())
    const fade = Math.max(maxDim * 2.6, 50)
    const u = groundU
    u.uCell.value = cellFor(maxDim)
    u.uFade.value = fade
    u.uShadow.value = [Math.max(size.x / 2, 1) * 1.15, Math.max(size.z / 2, 1) * 1.15]
    u.uCenter.value = [centre.x, centre.z]
    ground.scale.set(fade * 2.2, fade * 2.2, 1)
    ground.position.set(centre.x, -maxDim * 0.0005, centre.z)
  }
  box = new Box3(new Vector3(-12.5, 0, -12.5), new Vector3(12.5, 14, 12.5))
  setGround(box)
  setFitPoints(null)
  // No contact shadow while there is no model.
  groundU.uShadow.value = [0.001, 0.001]
  resize()
  frame()
  applyView(home)
  controls.update()
  invalidate()

  function swapMode() {
    if (!mesh) return
    mesh.material = mode === 'wire' ? wireBaseMaterial : solidMaterial
    if (mode === 'wire' && !wire) {
      wire = new LineSegments(new WireframeGeometry(mesh.geometry), wireMaterial)
      mesh.add(wire)
    }
    if (wire) wire.visible = mode === 'wire'
    invalidate()
  }

  return {
    load(buffer) {
      const format = isBinaryStl(buffer) ? 'binary' : 'ascii'
      let geometry: BufferGeometry = new STLLoader().parse(buffer)
      const count = geometry.getAttribute('position')?.count ?? 0
      if (!count) {
        geometry.dispose()
        throw new Error('The file has no triangles')
      }
      geometry.computeBoundingBox()
      const raw = geometry.boundingBox!.getSize(new Vector3())
      // STL is Z-up (mm); three is Y-up. Stand the part on the ground, centred over the origin.
      geometry.rotateX(-Math.PI / 2)
      geometry.computeBoundingBox()
      const b = geometry.boundingBox!
      geometry.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2)
      // Smooth curved faces, keep the edges of flat ones crisp.
      const creased = toCreasedNormals(geometry, (35 * Math.PI) / 180)
      geometry.dispose()
      geometry = creased
      geometry.computeBoundingBox()
      geometry.computeBoundingSphere()

      if (mesh) {
        mesh.geometry.dispose()
        wire?.geometry.dispose()
        mesh.removeFromParent()
        wire = null
      }
      mesh = new Mesh(geometry, solidMaterial)
      scene.add(mesh)
      box = geometry.boundingBox!.clone()
      setGround(box)
      setFitPoints(geometry)
      frame()
      applyView(home)
      atHome = true
      swapMode()
      controls.update()
      invalidate()
      return { triangles: count / 3, size: [raw.x, raw.y, raw.z], format, bytes: buffer.byteLength }
    },
    setMode(m) {
      mode = m
      swapMode()
    },
    setAutoRotate(on) {
      controls.autoRotate = on
      if (on) atHome = false
      request()
    },
    setReducedMotion(on) {
      reduced = on
      controls.enableDamping = !on
    },
    setFullscreen(on) {
      fullscreen = on
      canvas.style.touchAction = on ? 'none' : 'pan-y'
      unlockPolar()
    },
    orbitBy(az, el) {
      const from = tween ? tween.to : currentView()
      const phi = Math.min(MAX_POLAR, Math.max(MIN_POLAR, from.phi - (el * Math.PI) / 180))
      go({ ...from, target: from.target.clone(), theta: from.theta + (az * Math.PI) / 180, phi }, KEY_TWEEN_MS)
    },
    zoomBy(factor) {
      const from = tween ? tween.to : currentView()
      const distance = Math.min(controls.maxDistance, Math.max(controls.minDistance, from.distance / factor))
      go({ ...from, target: from.target.clone(), distance }, KEY_TWEEN_MS)
    },
    reset() {
      const from = currentView()
      // Turn back the short way round.
      let theta = home.theta
      while (theta - from.theta > Math.PI) theta -= 2 * Math.PI
      while (from.theta - theta > Math.PI) theta += 2 * Math.PI
      go({ ...home, target: home.target.clone(), theta }, RESET_TWEEN_MS)
      atHome = true
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', updateVisible)
      canvas.removeEventListener('pointerdown', onTouchDown)
      canvas.removeEventListener('pointerup', onTouchUp)
      canvas.removeEventListener('pointercancel', onTouchUp)
      canvas.removeEventListener('webglcontextlost', onLost)
      if (interactive) controls.dispose()
      mesh?.geometry.dispose()
      wire?.geometry.dispose()
      ground.geometry.dispose()
      ;(ground.material as ShaderMaterial).dispose()
      solidMaterial.dispose()
      wireBaseMaterial.dispose()
      wireMaterial.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }

  function go(to: { target: Vector3; distance: number; theta: number; phi: number }, ms: number) {
    atHome = false
    controls.autoRotate = false
    if (reduced) {
      tween = null
      applyView(to)
      controls.update()
      invalidate()
      return
    }
    tween = { start: performance.now(), ms, from: currentView(), to }
    request()
  }
}
