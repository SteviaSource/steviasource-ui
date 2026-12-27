import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import StvPrintViewer from '../src/components/StvPrintViewer.vue'
import StvHeader from '../src/components/StvHeader.vue'
import DocPage from './support/DocPage.vue'
import { stvPrintViewerLabels } from '../src/print/labels'
import { card, holdPrintDrag, voucher } from './support/print'
import type { StvPrintSide } from '../src/types'

const meta = {
  title: 'Components/StvPrintViewer',
  component: StvPrintViewer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'A printed, two-sided piece (voucher, business card) as a real object: pick it up, turn it, look at the back. The sibling of StvSTLViewer, with the same stage, hints, toolbar and caption row. The active piece stands in front, the other beside it, both true to scale. Stage 600 px high, 400 below 768 px; on a stage narrower than 700 px the tabs and the sides become two full-width strips and the other tools stay on the keys.',
          '**Movement:** a drag turns 1:1 with the pointer (0.45° per pixel) and tilts, softly stopped at 28° up and 22° down. On release a throw carries on and settles on the nearest side. A click, Enter or the Back cell turns the piece over, always the same way round; a tab or a click on the other piece makes them trade places, and each keeps the side it shows. Every axis is one critically damped spring (about 0.5 s, no overshoot) that takes over the current speed, so every movement can be interrupted. The mouse leans the active piece by up to 7°.',
          '**Loading:** CSS 3D only, no three.js. Sizes and the resting pose are plain CSS, so the server-rendered page shows the front without JavaScript (controls disabled until it runs). Frames run only while something moves; auto-rotate pauses off-screen.',
          '**Keyboard,** only while the stage has focus: ← → turn 15°, ↑ ↓ tilt 7°, Enter turns over, 1 2 choose the piece, 0 resets, A auto-rotate, F fullscreen. The keys are listed top left on keyboard focus.',
          '**Touch:** a horizontal swipe turns the piece, a vertical one scrolls the page (`touch-action: pan-y`); in fullscreen the piece moves freely.',
          '**Reduced motion:** no leaning, no auto-rotate (its button is disabled), no spring: sides and pieces change at once.',
          '**Text alternatives:** give each item a `frontAlt` and `backAlt`; only the side that shows is exposed. Every built-in string is in `labels` (partial, over `stvPrintViewerLabels`).',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    items: { control: 'object', description: '`name`, `front`, `back` (images), `width` and `height` in mm, optional `frontAlt`, `backAlt` and `facts` (caption cells). One item hides the tabs.' },
    active: { control: 'number', description: 'v-model:active, which piece is in front.' },
    side: { control: 'inline-radio', options: ['front', 'back'], description: 'v-model:side, which side the active piece shows.' },
    autoRotate: { control: 'boolean', description: 'v-model:autoRotate, 26° per second. Off under reduced motion; stops at the first touch.' },
    caption: { control: 'boolean', description: 'The paper row below the stage.' },
    height: { control: 'number', description: 'Stage height in px; default 600, below 768 px 400.' },
    locale: { control: 'text', description: 'Number format of the caption, e.g. "de-DE" → 85,6 × 54 mm.' },
    labels: { control: 'object', description: 'Partial override of `stvPrintViewerLabels` (all built-in strings).' },
  },
  args: { items: [voucher, card], active: 0, side: 'front', autoRotate: false, caption: true, locale: 'en-US', labels: {} },
  render: (args, { parameters }) => ({
    components: { StvPrintViewer, StvHeader, DocPage },
    setup: () => ({ args, meta: parameters.boardMeta ?? 'Rest' }),
    template: `
      <DocPage>
        <StvHeader index="04" title="In print" :meta="meta" />
        <StvPrintViewer v-bind="args" />
      </DocPage>`,
  }),
} satisfies Meta<typeof StvPrintViewer>

export default meta
type Story = StoryObj<typeof meta>

/** The active piece in front, the other beside it: hint top left, tabs bottom left, toolbar bottom right, caption row. */
export const Playground: Story = { name: 'Rest' }

/** Mid-drag, held: turned and tilted with the pointer. */
export const Dragging: Story = {
  parameters: { boardMeta: 'Dragging' },
  play: async ({ canvasElement }) => holdPrintDrag(canvasElement, -75, 65),
}

/** The back of the active piece; the other one keeps its side. */
export const TurnedOver: Story = { args: { side: 'back' }, parameters: { boardMeta: 'Turned over' } }

/** The card in front, the voucher behind it. */
export const OtherPiece: Story = { args: { active: 1 }, parameters: { boardMeta: 'Other piece' } }

/** Slow turn, 26° per second; stops at the first touch. */
export const AutoRotate: Story = { args: { autoRotate: true }, parameters: { boardMeta: 'Auto-rotate' } }

/** One piece: in the middle, no tabs. Here with its own caption cells. */
export const SinglePiece: Story = {
  args: {
    items: [{ ...card, facts: [{ label: 'Piece', value: 'Business card' }, { label: 'Paper', value: 'Uncoated, 350 g/m²' }] }],
  },
  parameters: { boardMeta: 'Single piece' },
}

/** Only the stage, 420 px high. */
export const WithoutCaption: Story = { args: { caption: false, height: 420 }, parameters: { boardMeta: 'No caption · 420 px' } }

/** The cells of the tabs and the toolbar (shared with StvSTLViewer): 44 px, rules 1.5 px. */
export const ToolbarCells: Story = {
  parameters: { pseudo: { hover: ['.st-hover'], focusVisible: ['.st-focus'] }, controls: { disable: true } },
  render: () => ({
    setup: () => ({
      cells: [
        { label: 'Default' },
        { label: 'Hover', cls: 'st-hover' },
        { label: 'On', cls: 'is-on' },
        { label: 'Focus', cls: 'st-focus' },
        { label: 'Disabled', disabled: true },
      ],
    }),
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 28px; padding: 28px; background: var(--color-ink)">
        <div v-for="c in cells" :key="c.label">
          <div style="display: flex; width: fit-content; border: var(--border-tag) solid var(--color-line-on-ink)">
            <button type="button" :disabled="c.disabled" :class="['stv-viewer__tool stv-viewer__tool--text stv-viewer__tool--last text-ui-button-s', c.cls]">Back</button>
          </div>
          <p class="text-label-caps" style="margin: 12px 0 0; color: var(--color-grey-300)">{{ c.label }}</p>
        </div>
      </div>`,
  }),
}

/** Phone (Mobile 390): 400 px stage, tabs and sides as two full-width strips, caption stacked. On touch the hint reads ( SWIPE ) TURN. */
export const Mobile: Story = { globals: { viewport: { value: 'mobile390', isRotated: false } } }

/** Phone, the card in front. */
export const MobileOtherPiece: Story = {
  name: 'Mobile · other piece',
  args: { active: 1 },
  parameters: { boardMeta: 'Other piece' },
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** Piece, side and auto-rotate bound from outside. */
export const Controlled: Story = {
  render: (args) => ({
    components: { StvPrintViewer, StvHeader, DocPage },
    setup: () => {
      const active = ref(0)
      const side = ref<StvPrintSide>('front')
      const autoRotate = ref(false)
      return { args, active, side, autoRotate }
    },
    template: `
      <DocPage>
        <StvHeader index="04" title="In print" meta="v-model" />
        <p class="text-mono-value" style="display: flex; flex-wrap: wrap; gap: 12px 24px; margin: 0">
          <label><input v-model.number="active" type="radio" :value="0" /> Voucher</label>
          <label><input v-model.number="active" type="radio" :value="1" /> Card</label>
          <label><input v-model="side" type="radio" value="front" /> Front</label>
          <label><input v-model="side" type="radio" value="back" /> Back</label>
          <label><input v-model="autoRotate" type="checkbox" /> Auto-rotate</label>
        </p>
        <StvPrintViewer v-bind="args" v-model:active="active" v-model:side="side" v-model:autoRotate="autoRotate" />
      </DocPage>`,
  }),
}

/** German strings through `labels`. */
export const Translated: Story = {
  args: {
    locale: 'de-DE',
    items: [
      { ...voucher, name: 'Gutschein', frontAlt: undefined, backAlt: undefined },
      { ...card, name: 'Visitenkarte', frontAlt: undefined, backAlt: undefined },
    ],
    labels: {
      ...stvPrintViewerLabels,
      stage: '{names} in 3D',
      stageHelp: 'Pfeiltasten links und rechts drehen das Stück, hoch und runter kippen es, Eingabe dreht es um, 0 setzt die Ansicht zurück, A schaltet das Drehen um, F den Vollbildmodus.',
      stageHelpPieces: 'Zifferntasten wählen das Stück.',
      frontAlt: '{name}, Vorderseite',
      backAlt: '{name}, Rückseite',
      controls: 'Steuerung',
      pieces: 'Stück',
      choosePiece: 'Stück wählen',
      reset: 'Ansicht zurücksetzen',
      autoRotate: 'Automatisch drehen',
      front: 'Vorne',
      back: 'Hinten',
      turnOver: 'Umdrehen',
      fullscreen: 'Vollbild',
      exitFullscreen: 'Vollbild beenden',
      piece: 'Stück',
      format: 'Format',
      sides: 'Seiten',
      frontAndBack: 'Vorne und hinten',
      drag: 'Ziehen',
      turn: 'Drehen',
      click: 'Klick',
      swipe: 'Wischen',
      enterKey: 'Eingabe',
      resetShort: 'Zurück',
    },
  },
}
