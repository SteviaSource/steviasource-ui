import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvSTLMedia from '../src/components/StvSTLMedia.vue'
import StvCard from '../src/components/StvCard.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvBadgeList from '../src/components/StvBadgeList.vue'
import DocPage from './support/DocPage.vue'
import { brokenStl, clipStl } from './support/stl'
import clip480 from './assets/clip-render-480.webp'
import clip960 from './assets/clip-render-960.webp'

const poster = {
  poster: clip960,
  posterSrcset: `${clip480} 480w, ${clip960} 960w`,
  posterSizes: '(max-width: 767px) calc(100vw - 32px), (max-width: 1099px) 50vw, 434px',
  posterWidth: 960,
  posterHeight: 576,
}
// The poster is a 2× capture of StvSTLViewer on the case-study page: fit 0.55 and grid 0.45 give the same start
// frame, so the canvas fades in without a visible change.

const meta = {
  title: 'Components/StvSTLMedia',
  component: StvSTLMedia,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An STL model turning slowly on ink, as the media of a StvCard (`#media` slot). It is a picture, not a viewer: no toolbar, no caption, no orbit or drag and nothing focusable, so a click anywhere goes to the card\'s link and the card keeps its one tab stop. The still `poster` (a render of the same start view, 5:3) is an `<img>` with `alt` and stays the accessible picture; the canvas over it is aria-hidden.\n\n' +
          '**Loading.** three.js and the STL are fetched only when the media comes within `rootMargin` (300 px) of the viewport. The canvas fades in over the poster (`--duration-reveal`, `--ease-out`) once its first frame with the model is drawn, so nothing moves or changes size. Rendering pauses while the media is off-screen or the tab is hidden; the pixel ratio is capped at `maxPixelRatio` (2).\n\n' +
          '**Rotation.** Constant, one turn per `turnSeconds` (40 s), timed by the frame clock so 60 and 120 Hz screens turn at the same speed; it eases in over its first half second.\n\n' +
          '**Poster only.** Under `prefers-reduced-motion`, with `still`, without WebGL and when the file can\'t be loaded, the poster stays and (for reduced motion and `still`) nothing is loaded. Switching reduced motion on while it turns stops it and shows the poster.',
      },
    },
  },
  argTypes: {
    src: { control: 'text' },
    poster: { control: 'text' },
    alt: { control: 'text' },
    still: { control: 'boolean' },
    startAzimuth: { control: { type: 'number', min: -180, max: 360, step: 1 } },
    startElevation: { control: { type: 'number', min: 2, max: 88, step: 1 } },
    grid: { control: { type: 'number', min: 0, max: 1, step: 0.05 } },
    fit: { control: { type: 'number', min: 0.2, max: 1, step: 0.01 } },
    turnSeconds: { control: { type: 'number', min: 5, max: 120, step: 1 } },
    maxPixelRatio: { control: { type: 'number', min: 1, max: 3, step: 0.5 } },
    rootMargin: { control: 'text' },
  },
  args: { src: clipStl, ...poster, alt: '3D model of the helmet visor clip', still: false, fit: 0.55, grid: 0.45, turnSeconds: 40, maxPixelRatio: 2, rootMargin: '300px' },
  render: (args) => ({
    components: { StvSTLMedia, StvCard, StvGrid, StvBadgeList, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <StvGrid :columns="1" class="demo-one-column">
          <StvCard
            index="06"
            year="2026"
            title="Helmet Visor Clip"
            description="A clip that holds the visor of a motorcycle helmet open a crack against fogging. Printed in PETG."
            link1="Case study"
            link1-href="#case-study"
            link2="Files"
            link2-href="https://github.com/"
          >
            <template #media><StvSTLMedia v-bind="args" /></template>
            <template #tags><StvBadgeList :tags="['3D printing', 'SolidCraft', 'STL', 'STEP']" /></template>
          </StvCard>
        </StvGrid>
      </DocPage>`,
  }),
} satisfies Meta<typeof StvSTLMedia>

export default meta
type Story = StoryObj<typeof meta>

/** In a StvCard: the model turns once loaded; a click anywhere on the card opens the case study. */
export const Playground: Story = {}

/** Turning, poster only (`still`, what reduced motion shows) and a file that can't be loaded (poster stays). */
export const AllStates: Story = {
  name: 'All states',
  render: (args) => ({
    components: { StvSTLMedia, StvGrid, DocPage },
    setup: () => ({ args, brokenStl }),
    template: `
      <DocPage>
        <div class="stl-media-states">
          <figure><div class="stl-media-box"><StvSTLMedia v-bind="args" /></div><figcaption>Turning</figcaption></figure>
          <figure><div class="stl-media-box"><StvSTLMedia v-bind="args" still /></div><figcaption>Still (reduced motion)</figcaption></figure>
          <figure><div class="stl-media-box"><StvSTLMedia v-bind="args" :src="brokenStl" /></div><figcaption>File can't be loaded: poster</figcaption></figure>
        </div>
      </DocPage>`,
  }),
}

/**
 * What prefers-reduced-motion shows: the poster, no three.js, no STL. Here with `still`; the real media query does
 * the same (try it with the OS setting or the browser's rendering emulation).
 */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  args: { still: true },
}

/** Phone (Mobile 390): 220 px media, the poster cropped like the model. */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** Below the fold: nothing is loaded until the card comes within 300 px of the viewport. Scroll down. */
export const LazyLoading: Story = {
  name: 'Lazy loading',
  render: (args) => ({
    components: { StvSTLMedia, StvCard, StvGrid, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <p class="stl-media-spacer">Scroll down: three.js and the STL load when the card comes near.</p>
        <StvGrid :columns="1" class="demo-one-column">
          <StvCard index="06" year="2026" title="Helmet Visor Clip" description="Loaded when it comes near the viewport." link1="Case study" link1-href="#case-study">
            <template #media><StvSTLMedia v-bind="args" /></template>
          </StvCard>
        </StvGrid>
      </DocPage>`,
  }),
}
