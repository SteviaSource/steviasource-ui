import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvMediaBand from '../src/components/StvMediaBand.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import type { StvMediaBandImage } from '../src/types'
import wide from './assets/placeholder-wide.webp'
import page from './assets/placeholder-page.webp'
import phoneA from './assets/placeholder-screen-list.webp'
import phoneB from './assets/placeholder-screen-grid.webp'

/** Neutral generated placeholders (no real app or newspaper). */
const screens: StvMediaBandImage[] = [
  { src: wide, alt: 'A dashboard with a sidebar and six cards', caption: 'Foundations', width: 1280, height: 800 },
  { src: wide, alt: 'A dashboard with a sidebar and six cards', caption: 'Components', width: 1280, height: 800 },
  { src: wide, alt: 'A dashboard with a sidebar and six cards', caption: 'Storybook', width: 1280, height: 800 },
]
const pages: StvMediaBandImage[] = [
  { src: page, alt: 'A printed page in three columns', caption: 'A4 · Front page', width: 480, height: 679, kind: 'page' },
  { src: page, alt: 'A printed page in three columns', caption: 'A4 · Data', width: 480, height: 679, kind: 'page' },
  { src: phoneA, alt: 'A phone page with a list', caption: 'Phone · Front page', width: 330, height: 733, kind: 'phone' },
  { src: phoneB, alt: 'A phone page with a grid', caption: 'Phone · Weather', width: 330, height: 733, kind: 'phone' },
]

const meta = {
  title: 'Components/StvMediaBand',
  component: StvMediaBand,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A full-width ink band on a StvGrid sheet: a heading (Heading/Cell, paper; `headingId` labels the band), an optional note (Body/S, grey-300) and images with captions (Label/Caps, grey-300), lazily loaded. `layout="screens"`: 16:10 screenshots cropped from the top left, three in a row (two below 1100 px, one below 768 px), outlined in --color-line-on-ink, radius 4. `layout="pages"`: whole pages of different ratios at one height; the columns are computed from each image\'s `width / height`, so nothing is cropped. All in one row; below 1100 px printed pages (`kind: "page"`) left and phone pages (`kind: "phone"`) right. The default slot replaces the image list for other media in the same band.',
      },
    },
  },
  argTypes: {
    title: { control: 'text' },
    note: { control: 'text' },
    headingId: { control: 'text' },
    layout: { control: 'inline-radio', options: ['screens', 'pages'] },
    as: { control: 'inline-radio', options: ['h2', 'h3'] },
    images: { control: 'object' },
  },
  args: { title: 'Screenshots', note: 'Placeholders, not the real app', headingId: 'band-title', layout: 'screens', images: screens },
  render: (args) => ({
    components: { StvMediaBand, StvGrid, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvGrid><StvMediaBand v-bind="args" /></StvGrid></DocPage>',
  }),
} satisfies Meta<typeof StvMediaBand>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Screens, pages with computed ratio columns, and the slot with media of its own, on a sheet. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvMediaBand, StvGrid, StvGridCell, DocPage, VariantFrame },
    setup: () => ({ screens, pages }),
    template: `
      <DocPage>
        <VariantFrame label="Layout screens">
          <StvGrid><StvGridCell :span="3"><p class="text-body-m">A cell above the band.</p></StvGridCell><StvMediaBand title="Screenshots" heading-id="b1" :images="screens" /></StvGrid>
        </VariantFrame>
        <VariantFrame label="Layout pages (columns from the ratios)">
          <StvGrid><StvMediaBand title="One edition" note="Mock pages, blurred placeholders" heading-id="b2" layout="pages" :images="pages" /></StvGrid>
        </VariantFrame>
        <VariantFrame label="Slot: media of its own">
          <StvGrid><StvMediaBand title="Faces" note="Drawn, no screenshots" heading-id="b3">
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px"><div v-for="i in 4" :key="i" style="aspect-ratio: 4 / 3; border: 1.5px solid var(--color-line-on-ink); border-radius: 4px" /></div>
          </StvMediaBand></StvGrid>
        </VariantFrame>
      </DocPage>`,
  }),
}

/** Below 768 px: one screenshot per row; pages two columns (pages left, phones right). */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
  parameters: { controls: { disable: true } },
  render: AllStates.render,
}
