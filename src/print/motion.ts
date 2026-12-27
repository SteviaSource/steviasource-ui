import type { StvPrintItem } from '../types'

/** Movement, positions and light of StvPrintViewer: plain numbers, no DOM. */

/** Every piece rests at this angle, front or back (degrees). */
export const REST = { yaw: -24, pitch: 5 }
/** The mouse leans the active piece by up to this many degrees. */
export const LEAN = 7
/** Degrees per second. */
export const AUTO_ROTATE = 26
/** Stage width below which the narrow layout applies; the same value is in the component's container queries. */
export const NARROW = 700
const MAX_UP = 28
const MAX_DOWN = -22

const rad = (deg: number) => (deg * Math.PI) / 180

/** A critically damped spring: no overshoot, and a new target takes over the current speed. */
export interface Spring {
  x: number
  to: number
  v: number
}
export const spring = (x: number): Spring => ({ x, to: x, v: 0 })
export function jump(s: Spring, to = s.to) {
  s.x = s.to = to
  s.v = 0
}
const STIFFNESS = 9 // settles in about 0.5 s
/** Moves the spring by `dt` seconds; false once it rests. */
export function step(s: Spring, dt: number) {
  s.v += (STIFFNESS * STIFFNESS * (s.to - s.x) - 2 * STIFFNESS * s.v) * dt
  s.x += s.v * dt
  if (Math.abs(s.to - s.x) >= 0.02 || Math.abs(s.v) >= 0.05) return true
  jump(s)
  return false
}

/** Tilt while dragging: gives way softly beyond the limits. */
export const softTilt = (p: number) =>
  p > MAX_UP ? MAX_UP + (p - MAX_UP) * 0.2 : p < MAX_DOWN ? MAX_DOWN + (p - MAX_DOWN) * 0.2 : p
export const clampTilt = (p: number) => Math.max(MAX_DOWN, Math.min(MAX_UP, p))

const halfTurns = (yaw: number) => Math.round((yaw - REST.yaw) / 180)
export const isBack = (yaw: number) => Math.abs(halfTurns(yaw)) % 2 === 1
/** The resting angle of the side nearest to `yaw`. */
export const nearestSide = (yaw: number) => REST.yaw + halfTurns(yaw) * 180
/** The resting angle of the front nearest to `yaw`. */
export const nearestFront = (yaw: number) => REST.yaw + Math.round((yaw - REST.yaw) / 360) * 360

/** Turning brings one edge forward: how far a piece `width` px wide steps back to stay on the stage. */
export const stepBack = (yaw: number, width: number) => Math.max(0, Math.abs(Math.sin(rad(yaw))) - 0.5) * width * 0.95
/** A tilted piece rises by this share of its width, so its lowest corner never goes through the floor. */
export const lift = (yaw: number, pitch: number) => Math.abs(Math.sin(rad(pitch)) * Math.sin(rad(yaw))) * 0.4

/** Light on one side of the paper: a shade over it and a soft spot that wanders with the angle. */
export function light(yaw: number, back: boolean) {
  const facing = Math.cos(rad(yaw)) * (back ? -1 : 1)
  const side = Math.sin(rad(yaw)) * (back ? -1 : 1)
  return {
    shade: Math.max(0, 0.34 * (1 - facing) + Math.max(0, 0.1 * side)),
    glow: Math.max(0, facing) * 0.35,
    glowX: side * 55,
  }
}

/** Largest width and height of all pieces (mm); the scale of the whole stage follows from them. */
export const extent = (items: readonly StvPrintItem[]) => ({
  width: Math.max(1, ...items.map((i) => i.width)),
  height: Math.max(1, ...items.map((i) => i.height)),
})

/** Where a piece stands: x as a share of the stage width, y and z in px (y from its place on the floor). */
export interface Place {
  x: number
  y: number
  z: number
}
/**
 * The active piece stands in front, the others beside it. The largest piece has the place on the left, smaller ones
 * the place on the right, nearer to the viewer the smaller they are (a business card next to an A6 voucher = 1).
 */
export function place(items: readonly StvPrintItem[], index: number, active: number, narrow: boolean): Place {
  const y0 = narrow ? -26 : -4
  if (items.length < 2) return { x: 0, y: y0 + (narrow ? -22 : 0), z: 0 }
  const size = (i: StvPrintItem) => i.width * i.height
  const largest = items.reduce((best, it, i) => (size(it) > size(items[best]!) ? i : best), 0)
  const on = index === active
  if (index === largest) {
    if (narrow) return on ? { x: -0.05, y: y0 - 22, z: 0 } : { x: 0.09, y: y0, z: -330 }
    return on ? { x: -0.15, y: y0, z: 0 } : { x: -0.17, y: y0, z: -330 }
  }
  const near = Math.min(1, (1 - items[index]!.height / extent(items).height) / (1 - 55 / 105))
  if (on) return narrow ? { x: -0.06, y: y0 - 14, z: 150 * near } : { x: 0.09, y: y0 - 26 * near, z: 330 * near }
  // A third piece and more wait further back, one behind the other.
  const waiting = items.filter((_, i) => i < index && i !== largest && i !== active).length
  return { x: (narrow ? 0.15 : 0.215) + waiting * 0.06, y: y0, z: (narrow ? 70 : 110) * near - waiting * 260 }
}
