import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvBreadcrumb from '../src/components/StvBreadcrumb.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvBreadcrumb',
  component: StvBreadcrumb,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The row above a project page\'s title: a back link "← BACK" (UI/Link) on the left and where the page sits in its list, "PROJECT 02 / 06" (UI/Nav, grey-500), on the right, in a `<nav>` labelled by `label`. On hover (pointer devices) the label underlines and the arrow nudges 4 px back (--duration-hover, --ease-out; without the slide with reduced motion). Keyboard focus shows the 2 px ring. `to` is routed with vue-router when the app has it (a plain href otherwise); `href` is always a plain link. Numbers are padded to two digits. Every string is a prop: `backLabel`, `label`, `positionLabel`.',
      },
    },
  },
  argTypes: {
    backLabel: { control: 'text' },
    to: { control: 'text' },
    href: { control: 'text' },
    label: { control: 'text' },
    positionLabel: { control: 'text' },
    index: { control: 'text' },
    total: { control: 'text' },
  },
  args: { backLabel: 'Back', to: '#projects', label: 'Breadcrumb', positionLabel: 'Project', index: '02', total: '06' },
  render: (args) => ({
    components: { StvBreadcrumb, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvBreadcrumb v-bind="args" /></DocPage>',
  }),
} satisfies Meta<typeof StvBreadcrumb>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Default, hover (label underlined, arrow 4 px back) and keyboard focus, in English and German, and without a position. */
export const AllStates: Story = {
  name: 'All states',
  render: () => ({
    components: { StvBreadcrumb, DocPage, VariantFrame },
    template: `
      <DocPage>
        <VariantFrame label="State default"><StvBreadcrumb to="#projects" index="2" total="6" /></VariantFrame>
        <VariantFrame label="State hover"><StvBreadcrumb class="st-hover-scope" to="#projects" index="2" total="6" /></VariantFrame>
        <VariantFrame label="State focus"><StvBreadcrumb class="st-focus-scope" to="#projects" index="2" total="6" /></VariantFrame>
        <VariantFrame label="German"><StvBreadcrumb to="#projects" back-label="Zurück" label="Brotkrumen" position-label="Projekt" index="04" total="06" /></VariantFrame>
        <VariantFrame label="Without position"><StvBreadcrumb href="/" back-label="Home" /></VariantFrame>
      </DocPage>`,
  }),
  parameters: {
    controls: { disable: true },
    pseudo: { hover: ['.st-hover-scope .stv-crumb__back'], focusVisible: ['.st-focus-scope .stv-crumb__back'] },
  },
}

/** Below 768 px: 4 px from the nav instead of 12. */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}
