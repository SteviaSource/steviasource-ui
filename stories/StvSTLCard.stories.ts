import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvSTLCard from '../src/components/StvSTLCard.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import StvHeader from '../src/components/StvHeader.vue'
import DocPage from './support/DocPage.vue'
import { clipStl } from './support/stl'

const meta = {
  title: 'Components/StvSTLCard',
  component: StvSTLCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The compact STL viewer: a 3D model as one grid column in the StvCard rhythm. The media (260 px, 220 on mobile) is a compact `StvSTLViewer` with the "3D · STL" badge and only the Fullscreen control (the full toolbar appears in fullscreen); it can be dragged, pinched and focused like the full viewer. Below: file name and size, the title (H3), a text and the links Open viewer ( + ) and Download ( ↓ ). Without `viewerHref`, Open viewer is a button that opens the model fullscreen. Without `description` the text is the bounding box and triangle count plus `labels.cardHint`. Because the media stays interactive, the card is not one big link like StvCard. All strings are in `labels` (defaults `stvSTLCardLabels`, which include the viewer\'s).',
      },
    },
  },
  argTypes: {
    src: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    fileName: { control: 'text' },
    fileSize: { control: 'number' },
    viewerHref: { control: 'text' },
    downloadHref: { control: 'text' },
    locale: { control: 'text' },
    labels: { control: 'object' },
  },
  args: { src: clipStl, title: 'Clip v2', fileName: 'clip_v2.stl', viewerHref: '#viewer', locale: 'en-US', labels: {} },
  render: (args) => ({
    components: { StvSTLCard, StvGrid, StvGridCell, StvHeader, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <StvHeader index="03" title="3D model" meta="Compact card" />
        <StvGrid :columns="3">
          <StvSTLCard v-bind="args" />
          <StvGridCell :span="2" class="stl-demo-rest">Case study text · two columns</StvGridCell>
        </StvGrid>
      </DocPage>`,
  }),
} satisfies Meta<typeof StvSTLCard>

export default meta
type Story = StoryObj<typeof meta>

/** One grid column next to the case study text, like on a project page. */
export const Playground: Story = { name: 'Compact card' }

/** Phone (Mobile 390): 220 px media, the next cell below. */
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** Without viewerHref: Open viewer opens the model fullscreen. */
export const FullscreenButton: Story = {
  name: 'Open viewer = fullscreen',
  args: { viewerHref: null },
}
