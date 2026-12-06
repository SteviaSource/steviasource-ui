import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvCarousel from '../src/components/StvCarousel.vue'
import StvPhoneFrame from '../src/components/StvPhoneFrame.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import { screens } from './support/demo'

const meta = {
  title: 'Components/StvCarousel',
  component: StvCarousel,
  subcomponents: { StvPhoneFrame },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Phone screenshots (StvPhoneFrame) with captions on ink. 1100 px and wider: one row. Below 1100 px (switch to "Mobile 390" or "Breakpoint 768"): a horizontal strip that snaps per screen, with a "( ← → ) Scroll" hint; while it can scroll it is a tab stop named by `label` and the arrow keys scroll it, with the focus ring inside the strip.',
      },
    },
  },
  argTypes: {
    screens: { control: 'object' },
    label: { control: 'text' },
    hint: { control: 'text' },
  },
  args: { screens, label: 'Todoz app screens', hint: 'Scroll' },
  render: (args) => ({
    components: { StvCarousel, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvCarousel v-bind="args" /></DocPage>',
  }),
} satisfies Meta<typeof StvCarousel>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Below 1100 px: the scrolling strip (Mobile 390 viewport). Tab to it, then use ← →. */
export const Scroll: Story = {
  name: 'Scroll · mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** Row at 1100 px and wider (this canvas); the scroll layout shows below 1100 px. Three screens also fill the row. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvCarousel, DocPage, VariantFrame },
    setup: () => ({ screens }),
    template: `
      <DocPage>
        <VariantFrame label="Layout row (scroll below 1100 px)"><StvCarousel :screens="screens" label="Todoz app screens" /></VariantFrame>
        <VariantFrame label="Three screens"><StvCarousel :screens="screens.slice(0, 3)" label="Three Todoz screens" /></VariantFrame>
      </DocPage>`,
  }),
}
