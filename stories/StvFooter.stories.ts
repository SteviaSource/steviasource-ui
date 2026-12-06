import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvFooter from '../src/components/StvFooter.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvFooter',
  component: StvFooter,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The CV\'s MORE / GITHUB.COM/STEVIASOURCE line (Display/Footer), a 2 px rule (`--size-line`), then the small print: copyright, Impressum, Datenschutz and "Back to top ↑". Below 768 px (container query on the footer\'s width) the big line takes three lines with the link right-aligned, and the small print stacks with "Top ↑". The GitHub link opens in a new tab; `newTabLabel` is its screen-reader text (default \"(opens in a new tab)\"; German \"(öffnet in neuem Tab)\"). Router: legal links with `to` and `topTo` are routed with vue-router when the app has it.',
      },
    },
  },
  argTypes: {
    more: { control: 'text' },
    githubLabel: { control: 'text' },
    githubHref: { control: 'text' },
    copyright: { control: 'text' },
    legal: { control: 'object' },
    topLabel: { control: 'text' },
    topShort: { control: 'text' },
    topHref: { control: 'text' },
    newTabLabel: { control: 'text' },
  },
  args: {
    more: 'More',
    githubLabel: 'github.com/SteviaSource',
    githubHref: 'https://github.com/SteviaSource',
    copyright: '© 2026 Henrik Hoppe · Darmstadt',
    legal: [
      { label: 'Impressum', href: '#impressum' },
      { label: 'Datenschutz', href: '#datenschutz' },
    ],
    topLabel: 'Back to top',
    topShort: 'Top',
    topHref: '#top',
    newTabLabel: '(opens in a new tab)',
  },
  render: (args) => ({
    components: { StvFooter },
    setup: () => ({ args }),
    template: '<div style="padding-top: 48px"><StvFooter v-bind="args" /></div>',
  }),
} satisfies Meta<typeof StvFooter>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Desktop and Mobile (390 px frame) as on the board. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvFooter, DocPage, VariantFrame },
    template: `
      <DocPage>
        <VariantFrame label="Breakpoint Desktop" tone="paper"><StvFooter /></VariantFrame>
        <VariantFrame label="Breakpoint Mobile" tone="paper" :width="390"><StvFooter /></VariantFrame>
      </DocPage>`,
  }),
}
