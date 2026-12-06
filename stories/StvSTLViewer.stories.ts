import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvSTLViewer from '../src/components/StvSTLViewer.vue'
import StvHeader from '../src/components/StvHeader.vue'
import DocPage from './support/DocPage.vue'
import { stvSTLViewerLabels } from '../src/stl/labels'
import { brokenStl, clipStl, holdGesture, installSlowStl, slowStl } from './support/stl'

const meta = {
  title: 'Components/StvSTLViewer',
  component: StvSTLViewer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'Shows an STL file in 3D on an ink stage in the site\'s grid: a light grey model about 70 % of the stage high, seen from 26° above, on a 5 mm ground grid that fades out, with a soft contact shadow. One quiet toolbar bottom right and a caption row with what the file is (file and size, bounding box in mm, triangles). Stage 600 px high, 340 below 768 px; the caption stacks into one cell when the viewer is narrower than 600 px.',
          '**three.js is loaded lazily.** The component imports its scene module with a dynamic `import()` when the viewer comes within 300 px of the viewport, so the library\'s main chunk and pages without a viewer never load three.js. It renders only while something moves (a drag and its inertia, a key tween, auto-rotate, a resize), caps the pixel ratio at 2, pauses off-screen and disposes everything on unmount. No WebGL shows the error state.',
          '**Toolbar:** Reset view, Auto-rotate (toggle), Solid / Wire (`v-model:mode`), Fullscreen. 44 px cells with 1.5 px rules; hover = body wash, on = paper fill + `aria-pressed`, keyboard focus = inset 2 px ring, tooltip with name and key (hover after 400 ms, focus at once). While loading the toolbar is there but disabled, so nothing moves when the model arrives; the error state has none.',
          '**Stage:** one tab stop, `role="img"` with the file name and bounding box. While it has focus: ← → ↑ ↓ orbit 15° (Shift 45°), + / − zoom, 0 or R reset; A, W and F toggle auto-rotate, wireframe and fullscreen (single keys only while the viewer has focus, WCAG 2.1.4); Esc leaves fullscreen and focus returns to the Fullscreen button. With keyboard focus on a wide stage the keys are listed bottom left.',
          '**Pointer and touch:** the hint top left (( DRAG ) ORBIT … on mouse, ( SWIPE ) ROTATE ( PINCH ) ZOOM on touch) gives way to a readout of angle and zoom while interacting. Inline, a horizontal swipe orbits, a pinch zooms and a vertical swipe scrolls the page (`touch-action: pan-y`), so the viewer never traps the scroll; in fullscreen the model orbits freely. The drag tracks the pointer 1:1 and coasts a little on release (no coasting with reduced motion).',
          '**Auto-rotate** (`v-model:autoRotate`) is off by default, is switched off under `prefers-reduced-motion` and stops on the first interaction.',
          '**Strings:** every built-in string is in `labels` (a partial object over the English defaults exported as `stvSTLViewerLabels`), so the site can translate them; `locale` formats the numbers.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    src: { control: 'text', description: 'URL of a binary or ASCII STL.' },
    fileName: { control: 'text', description: 'Caption and aria-label; defaults to the last part of `src`.' },
    fileSize: { control: 'number', description: 'Bytes; read from the response when not set.' },
    caption: { control: 'boolean', description: 'The paper row under the stage (file, bounding box, triangles).' },
    variant: { control: 'inline-radio', options: ['full', 'compact'], description: 'Compact = media of a StvSTLCard, toolbar = Fullscreen only.' },
    mode: { control: 'inline-radio', options: ['solid', 'wire'], description: 'v-model:mode.' },
    autoRotate: { control: 'boolean', description: 'v-model:autoRotate. Off for prefers-reduced-motion; stops on first interaction.' },
    height: { control: 'number', description: 'Stage height in px; default 600 desktop / 340 mobile.' },
    downloadHref: { control: 'text', description: 'Download file in the error state; defaults to `src`.' },
    locale: { control: 'text', description: 'Number format, e.g. "de-DE" → 24,6 × 24,0 × 13,6 mm.' },
    labels: { control: 'object', description: 'Partial override of `stvSTLViewerLabels` (all built-in strings).' },
  },
  args: {
    src: clipStl,
    fileName: 'clip_v2.stl',
    caption: true,
    variant: 'full',
    mode: 'solid',
    autoRotate: false,
    locale: 'en-US',
    labels: {},
  },
  render: (args, { parameters }) => ({
    components: { StvSTLViewer, StvHeader, DocPage },
    setup: () => ({ args, meta: parameters.boardMeta ?? 'Loaded' }),
    template: `
      <DocPage>
        <StvHeader index="03" title="3D model" :meta="meta" />
        <StvSTLViewer v-bind="args" />
      </DocPage>`,
  }),
} satisfies Meta<typeof StvSTLViewer>

export default meta
type Story = StoryObj<typeof meta>

/** Loaded: hint top left, toolbar bottom right, caption row with file, bounding box and triangles. */
export const Playground: Story = { name: 'Loaded' }

/** Loading at 64 %: 2 px bar, percent and MB; the toolbar is there but disabled, so nothing jumps when the model arrives. */
export const Loading: Story = {
  args: { src: slowStl, fileName: 'clip_v2.stl' },
  render: (args) => ({
    components: { StvSTLViewer, StvHeader, DocPage },
    setup: () => {
      installSlowStl(0.64)
      return { args }
    },
    template: `
      <DocPage>
        <StvHeader index="03" title="3D model" meta="Loading · 64 %" />
        <StvSTLViewer v-bind="args" />
      </DocPage>`,
  }),
}

/** Mid-drag: the hint gives way to the readout (azimuth from the start view, elevation, zoom). */
export const Interacting: Story = {
  render: (args) => ({
    components: { StvSTLViewer, StvHeader, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <StvHeader index="03" title="3D model" meta="Interacting" />
        <StvSTLViewer v-bind="args" />
      </DocPage>`,
  }),
  play: async ({ canvasElement }) => holdGesture(canvasElement, 'drag'),
}

/** Wireframe with auto-rotate on: triangle edges over a dark solid, Auto-rotate and Wire pressed. */
export const Wireframe: Story = {
  name: 'Wireframe · auto-rotate',
  args: { mode: 'wire', autoRotate: true },
  render: (args) => ({
    components: { StvSTLViewer, StvHeader, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <StvHeader index="03" title="3D model" meta="Wireframe · auto-rotate on" />
        <StvSTLViewer v-bind="args" />
      </DocPage>`,
  }),
}

/** The file can't be read: message on the stage, Try again and Download file, no toolbar. */
export const ErrorState: Story = {
  name: 'Error',
  args: { src: brokenStl, fileName: 'clip_v2.stl', downloadHref: clipStl },
  render: (args) => ({
    components: { StvSTLViewer, StvHeader, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <StvHeader index="03" title="3D model" meta="Error" />
        <StvSTLViewer v-bind="args" />
      </DocPage>`,
  }),
}

/** Phone (Mobile 390): 340 px stage, caption stacked in one cell. On a touch screen the hint reads ( SWIPE ) ROTATE ( PINCH ) ZOOM. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** Phone, mid-pinch: the readout shows only the zoom. */
export const MobileInteracting: Story = {
  name: 'Mobile · interacting',
  parameters: { boardMeta: 'Interacting' },
  globals: { viewport: { value: 'mobile390', isRotated: false } },
  play: async ({ canvasElement }) => holdGesture(canvasElement, 'pinch'),
}

/** German strings and number format through `labels` and `locale`. */
export const Translated: Story = {
  args: {
    locale: 'de-DE',
    labels: {
      ...stvSTLViewerLabels,
      stage: '3D-Modell von {file}',
      stageWithSize: '3D-Modell von {file}, {size}',
      stageHelp: 'Pfeiltasten drehen das Modell, Plus und Minus zoomen, 0 oder R setzt die Ansicht zurück, A schaltet das Drehen um, W das Drahtgitter, F den Vollbildmodus.',
      controls: 'Steuerung',
      loading: 'Modell wird geladen',
      reset: 'Ansicht zurücksetzen',
      autoRotate: 'Automatisch drehen',
      solid: 'Fläche',
      wire: 'Gitter',
      wireframe: 'Drahtgitter',
      fullscreen: 'Vollbild',
      exitFullscreen: 'Vollbild beenden',
      file: 'Datei',
      size: 'Größe',
      mesh: 'Netz',
      boundingBox: 'Begrenzungsrahmen',
      triangles: 'Dreiecke',
      binary: 'Binäre STL',
      drag: 'Ziehen',
      orbit: 'Drehen',
      scroll: 'Scrollen',
      zoom: 'Zoom',
      rightDrag: 'Rechts ziehen',
      pan: 'Verschieben',
      resetShort: 'Zurück',
    },
  },
}
