/** Demo models and helpers for the StvSTLViewer and StvSTLCard stories. */
export const clipStl = 'stl/clip_v2.stl'
export const brokenStl = 'stl/broken.stl'
/** Served by installSlowStl(): the first `fraction` of clip_v2.stl, then the response never ends. */
export const slowStl = 'stl/__slow/clip_v2.stl'

let installed = false
/** Loading state for the stories: patches fetch so `slowStl` stops at `fraction` with a real Content-Length. */
export function installSlowStl(fraction = 0.64) {
  if (installed) return
  installed = true
  const real = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (!url.includes('/__slow/')) return real(input, init)
    const res = await real(url.replace('/__slow/', '/'), init)
    const all = new Uint8Array(await res.arrayBuffer())
    const part = all.slice(0, Math.round(all.length * fraction))
    const body = new ReadableStream<Uint8Array>({ start: (c) => c.enqueue(part) })
    return new Response(body, { headers: { 'Content-Length': String(all.length) } })
  }
}

const until = async <T>(get: () => T | null | undefined, ms = 10000): Promise<T> => {
  const end = Date.now() + ms
  for (;;) {
    const v = get()
    if (v) return v
    if (Date.now() > end) throw new Error('timeout')
    await new Promise((r) => setTimeout(r, 50))
  }
}
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))

/**
 * Interacting state for the stories: a drag (mouse) or a pinch (two touches) on the stage that is left held, so
 * the readout stays. Synthetic pointers can't be captured, so setPointerCapture is made a no-op for them.
 */
export async function holdGesture(root: HTMLElement, kind: 'drag' | 'pinch') {
  const gl = await until(() => root.querySelector<HTMLCanvasElement>('.stv-stl.is-ready canvas'))
  gl.setPointerCapture = () => {}
  const r = gl.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  const fire = (type: string, id: number, x: number, y: number) =>
    gl.dispatchEvent(
      new PointerEvent(type, {
        pointerId: id,
        pointerType: kind === 'drag' ? 'mouse' : 'touch',
        isPrimary: id === 1,
        button: 0,
        buttons: 1,
        clientX: x,
        clientY: y,
        bubbles: true,
      }),
    )
  if (kind === 'drag') {
    fire('pointerdown', 1, cx - 200, cy - 60)
    for (let i = 1; i <= 12; i++) {
      fire('pointermove', 1, cx - 200 + i * 3, cy - 60 + i * 1.6)
      await frame()
    }
  } else {
    fire('pointerdown', 1, cx + 30, cy - 30)
    fire('pointerdown', 2, cx - 30, cy + 30)
    for (let i = 1; i <= 12; i++) {
      fire('pointermove', 1, cx + 30 + i * 1.6, cy - 30 - i * 1.6)
      fire('pointermove', 2, cx - 30 - i * 1.6, cy + 30 + i * 1.6)
      await frame()
    }
  }
}
