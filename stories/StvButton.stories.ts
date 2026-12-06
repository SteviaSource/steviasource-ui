import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvButton from '../src/components/StvButton.vue'
import StateMatrix, { type MatrixRow } from './support/StateMatrix.vue'
import DocPage from './support/DocPage.vue'
import { forcedStates } from './support/pseudo'

const meta = {
  title: 'Components/StvButton',
  component: StvButton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One primary action per cell (Contact me, Download CV); Secondary for the action next to it; Text for quiet links like GitHub ↗. The arrow says where it goes: → on the page, ↗ external, ↓ download. Use tone `ink` on ink cells. Hover inverts ink and paper (text: underline off, arrow moves 4 px); keyboard focus shows a 2 px ring 2 px outside. `to` (instead of `href`) is a location in the app: routed with vue-router when the app has it (no page reload; an anchor on the same page scrolls to it), a plain link otherwise.',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'text'] },
    tone: { control: 'inline-radio', options: ['paper', 'ink'] },
    size: { control: 'inline-radio', options: ['l', 's'] },
    icon: {
      control: 'select',
      options: ['↗', '↓', '→', null],
      labels: { null: 'none' } as Record<string, string>,
    },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
    href: { control: 'text' },
    type: { control: 'inline-radio', options: ['button', 'submit', 'reset'] },
  },
  args: {
    variant: 'primary',
    tone: 'paper',
    size: 'l',
    disabled: false,
    label: 'Download CV',
    icon: '↓',
  },
  render: (args) => ({
    components: { StvButton, DocPage },
    setup: () => ({ args }),
    template: '<DocPage :tone="args.tone"><div><StvButton v-bind="args" /></div></DocPage>',
  }),
} satisfies Meta<typeof StvButton>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Secondary: Story = { args: { variant: 'secondary', label: 'Contact me', icon: '→' } }

export const Text: Story = { args: { variant: 'text', label: 'GitHub', icon: '↗', href: 'https://github.com/' } }

export const OnInk: Story = { args: { tone: 'ink', label: 'Download CV' } }

const STATES = ['Default', 'Hover', 'Focus', 'Disabled'] as const
const ROWS: MatrixRow[] = (['paper', 'ink'] as const).flatMap((tone) =>
  (['primary', 'secondary', 'text'] as const).flatMap((variant) =>
    (['l', 's'] as const).map((size) => ({
      label: `${variant} · ${size}${tone === 'ink' ? ' · on ink' : ''}`,
      tone,
      variant,
      size,
    })),
  ),
)

/** The FigCraft matrix: 3 styles × 2 sizes × 2 tones × 4 states (paper above, ink below). */
export const AllStates: Story = {
  name: 'All states',
  parameters: { ...forcedStates, controls: { disable: true } },
  render: () => ({
    components: { StvButton, StateMatrix, DocPage },
    setup: () => ({ STATES, ROWS }),
    template: `
      <DocPage>
        <StateMatrix :cols="[...STATES]" :rows="ROWS" :col-width="220" :row-height="76" :pad="[24, 40]">
          <template #cell="{ row, col }">
            <StvButton
              :variant="row.variant" :tone="row.tone" :size="row.size" label="Button" icon="↗"
              :disabled="col === 'Disabled'"
              :class="{ 'st-hover': col === 'Hover', 'st-focus': col === 'Focus' }"
            />
          </template>
        </StateMatrix>
      </DocPage>`,
  }),
}
