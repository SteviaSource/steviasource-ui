import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvPager from '../src/components/StvPager.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import { forcedStates } from './support/pseudo'

const meta = {
  title: 'Components/StvPager',
  component: StvPager,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The full-width ink link cell at the end of a case study: "NEXT PROJECT · 02" (Label/Caps grey-300), the title in Display/Section and a big →. Hover underlines the title (3 px, 8 px offset) and moves the arrow 6 px; keyboard focus shows a 2 px paper ring inside the cell (`outline-offset: -4px`). `to` (instead of `href`) is a location in the app: routed with vue-router when the app has it (no page reload; an anchor on the same page scrolls to it), a plain link otherwise.',
      },
    },
  },
  argTypes: {
    title: { control: 'text' },
    href: { control: 'text' },
    label: { control: 'text' },
    index: { control: 'text' },
  },
  args: { title: 'Mino Agent', href: '#mino-agent', label: 'Next project', index: '02' },
  render: (args) => ({
    components: { StvPager, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvPager v-bind="args" /></DocPage>',
  }),
} satisfies Meta<typeof StvPager>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Default, Hover and Focus as on the board (hover and focus forced with the pseudo-states addon). */
export const AllStates: Story = {
  name: 'All states',
  parameters: { ...forcedStates, controls: { disable: true } },
  render: () => ({
    components: { StvPager, DocPage, VariantFrame },
    template: `
      <DocPage>
        <VariantFrame label="State default"><StvPager title="Mino Agent" index="02" href="#mino-agent" /></VariantFrame>
        <VariantFrame label="State hover"><StvPager class="st-hover" title="Mino Agent" index="02" href="#mino-agent" /></VariantFrame>
        <VariantFrame label="State focus"><StvPager class="st-focus" title="Mino Agent" index="02" href="#mino-agent" /></VariantFrame>
        <VariantFrame label="Long title wraps"><StvPager title="Factorio Docker with backups" index="05" href="#factorio" /></VariantFrame>
      </DocPage>`,
  }),
}
