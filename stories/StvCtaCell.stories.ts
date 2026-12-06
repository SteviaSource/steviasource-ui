import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvCtaCell from '../src/components/StvCtaCell.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvCtaCell',
  component: StvCtaCell,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The ink call-to-action cell after the last card of a StvGrid ("More on GitHub"): index and marker at the top, the title (Display/Section) low, the text (Body/M, grey-300) and a primary button. The whole cell is one link (stretched link on the button, `.stv-card-link`): one tab stop, hover wash, press scale. As the last item of a StvGrid it fills the rest of the last row: the grid counts the items before it and sets `span` and `tabletSpan` (768–1099 px, with the grid\'s `tabletColumns`). When the items fill their rows exactly it becomes a flat band (`band`, `tabletBand`): from 1100 px index and title left, the text in the middle, the button right; from 768 to 1099 px the button at the bottom right. Below 768 px a full-width cell with a full-width button. `titleLines` breaks the title in a cell and joins it in a band. `newTab` opens a new tab and says so (`newTabLabel`); `to` is routed with vue-router.',
      },
    },
  },
  argTypes: {
    index: { control: 'text' },
    title: { control: 'text' },
    titleLines: { control: 'object' },
    text: { control: 'text' },
    buttonLabel: { control: 'text' },
    href: { control: 'text' },
    to: { control: 'text' },
    newTab: { control: 'boolean' },
    newTabLabel: { control: 'text' },
    symbol: { control: 'inline-radio', options: ['+', '↗', '↓', '→', '○'] },
    icon: { control: 'inline-radio', options: ['↗', '↓', '→', null] },
    as: { control: 'inline-radio', options: ['h2', 'h3', 'h4'] },
    span: { control: { type: 'number', min: 1, max: 3 } },
    tabletSpan: { control: { type: 'number', min: 1, max: 2 } },
    band: { control: 'boolean' },
    tabletBand: { control: 'boolean' },
  },
  args: {
    index: '07',
    titleLines: ['More on', 'GitHub'],
    text: 'Everything else, from small tools to experiments, is on GitHub.',
    buttonLabel: 'GitHub profile',
    href: 'https://github.com/SteviaSource',
    newTab: true,
  },
  render: (args) => ({
    components: { StvCtaCell, StvGrid, StvGridCell, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvGrid :tablet-columns="2"><StvGridCell v-for="i in 4" :key="i"><p class="text-heading-cell">Card {{ i }}</p></StvGridCell><StvCtaCell v-bind="args" /></StvGrid></DocPage>',
  }),
} satisfies Meta<typeof StvCtaCell>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** After 5, 4 and 6 cards (3 columns, 2 from 768 to 1099 px): the span fills the last row, a band when the cards fill theirs. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true }, pseudo: { hover: ['.st-hover .stv-card-link__target'], focusVisible: ['.st-focus .stv-card-link__target'] } },
  render: () => ({
    components: { StvCtaCell, StvGrid, StvGridCell, DocPage, VariantFrame },
    setup: () => ({ cta: { index: '07', titleLines: ['More on', 'GitHub'], text: 'Everything else is on GitHub.', buttonLabel: 'GitHub profile', href: '#github' } }),
    template: `
      <DocPage>
        <VariantFrame v-for="n in [5, 4, 6]" :key="n" :label="n + ' cards'">
          <StvGrid :tablet-columns="2"><StvGridCell v-for="i in n" :key="i"><p class="text-heading-cell">Card {{ i }}</p></StvGridCell><StvCtaCell v-bind="cta" /></StvGrid>
        </VariantFrame>
        <VariantFrame label="State hover"><StvGrid :columns="1"><StvCtaCell class="st-hover" v-bind="cta" /></StvGrid></VariantFrame>
        <VariantFrame label="State focus"><StvGrid :columns="1"><StvCtaCell class="st-focus" v-bind="cta" /></StvGrid></VariantFrame>
      </DocPage>`,
  }),
}

/** Below 768 px: a full-width cell, full-width button. */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}
