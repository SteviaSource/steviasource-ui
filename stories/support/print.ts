/** Sample pieces and helpers for the StvPrintViewer stories: a made-up shop, drawn for this repo. */
import type { StvPrintItem } from '../../src/types'
import voucherFront from '../assets/print-voucher-front.svg'
import voucherBack from '../assets/print-voucher-back.svg'
import cardFront from '../assets/print-card-front.svg'
import cardBack from '../assets/print-card-back.svg'

export const voucher: StvPrintItem = {
  name: 'Voucher',
  front: voucherFront,
  back: voucherBack,
  width: 148,
  height: 105,
  frontAlt: 'Voucher, front: a boat at sunset next to lines for a name, an amount and a number',
  backAlt: 'Voucher, back: how to use it, opening hours and the address of the shop',
}
export const card: StvPrintItem = {
  name: 'Card',
  front: cardFront,
  back: cardBack,
  width: 85,
  height: 55,
  frontAlt: 'Business card, front: the name of the shop above waves',
  backAlt: 'Business card, back: name, role and contact',
}

const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))

/** Dragging state for the stories: a drag that is left held (synthetic pointers can't be captured). */
export async function holdPrintDrag(root: HTMLElement, dx: number, dy: number) {
  const scene = root.querySelector<HTMLElement>('.stv-print__scene')!
  while (!scene.hasAttribute('tabindex')) await frame()
  scene.setPointerCapture = () => {}
  const r = scene.getBoundingClientRect()
  const fire = (type: string, i: number) =>
    scene.dispatchEvent(
      new PointerEvent(type, {
        pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, bubbles: true,
        clientX: r.left + r.width / 2 + dx * i, clientY: r.top + r.height / 2 + dy * i,
      }),
    )
  fire('pointerdown', 0)
  for (let i = 1; i <= 12; i++) {
    fire('pointermove', i / 12)
    await frame()
  }
}
