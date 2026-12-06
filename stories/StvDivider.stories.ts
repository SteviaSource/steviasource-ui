import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvDivider from '../src/components/StvDivider.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

/** StvDivider, and the helper classes of utilities.css (.stv-container, .stv-color-*, .stv-visually-hidden). */
const meta = {
  title: 'Components/StvDivider',
  component: StvDivider,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`StvDivider`: a 1 px hairline (`<hr>`) between groups inside a cell, ink on paper and --color-line-on-ink on ink (`tone`). It is a thematic break for screen readers; add `aria-hidden="true"` when it is only decoration.\n\nHelper classes (utilities.css): `.stv-container` (the page container with its gutters, full width below 768 px), the text colours `.stv-color-ink`, `-body`, `-grey-700`, `-grey-500`, `-grey-300`, `-paper`, and `.stv-visually-hidden`.',
      },
    },
  },
  argTypes: { tone: { control: 'inline-radio', options: ['paper', 'ink'] } },
  args: { tone: 'paper' },
  render: (args) => ({
    components: { StvDivider, StvGrid, StvGridCell, DocPage },
    setup: () => ({ args }),
    template: `<DocPage><StvGrid :columns="1"><StvGridCell :tone="args.tone" pad="lg" style="display: flex; flex-direction: column; gap: 16px"><p class="text-body-m">Above</p><StvDivider v-bind="args" /><p class="text-body-m">Below</p></StvGridCell></StvGrid></DocPage>`,
  }),
} satisfies Meta<typeof StvDivider>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Dividers on paper and ink, and the colour classes. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvDivider, StvGrid, StvGridCell, DocPage, VariantFrame },
    template: `
      <DocPage>
        <VariantFrame label="Divider on paper and ink">
          <StvGrid :columns="2">
            <StvGridCell pad="lg" style="display: flex; flex-direction: column; gap: 16px"><p class="text-body-m">Languages</p><StvDivider /><p class="text-body-m">Interests</p></StvGridCell>
            <StvGridCell tone="ink" pad="lg" style="display: flex; flex-direction: column; gap: 16px"><p class="text-body-m">Skills</p><StvDivider tone="ink" /><p class="text-body-m">Top skills</p></StvGridCell>
          </StvGrid>
        </VariantFrame>
        <VariantFrame label="Colour classes">
          <StvGrid :columns="2">
            <StvGridCell pad="lg"><p class="text-body-m stv-color-ink">stv-color-ink</p><p class="text-body-m stv-color-body">stv-color-body</p><p class="text-body-m stv-color-grey-700">stv-color-grey-700</p><p class="text-body-m stv-color-grey-500">stv-color-grey-500</p></StvGridCell>
            <StvGridCell tone="ink" pad="lg"><p class="text-body-m stv-color-paper">stv-color-paper</p><p class="text-body-m stv-color-grey-300">stv-color-grey-300</p><p class="text-body-m stv-color-grey-500">stv-color-grey-500</p></StvGridCell>
          </StvGrid>
        </VariantFrame>
      </DocPage>`,
  }),
}

export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
  parameters: { controls: { disable: true } },
  render: AllStates.render,
}
