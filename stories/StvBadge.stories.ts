import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import StvBadge from '../src/components/StvBadge.vue'
import StateMatrix, { type MatrixRow } from './support/StateMatrix.vue'
import DocPage from './support/DocPage.vue'
import { forcedStates } from './support/pseudo'

const meta = {
  title: 'Components/StvBadge',
  component: StvBadge,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Tech stack on project cards and in the timeline (outline), skill pills on ink (inverse). Tags are plain labels; hover, focus and selected only apply when a tag filters something (`interactive`, rendered as a toggle button with `aria-pressed`).',
      },
    },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'inverse'] },
    selected: { control: 'boolean' },
    interactive: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: { variant: 'outline', selected: false, interactive: false, label: 'Flutter' },
  render: (args) => ({
    components: { StvBadge, DocPage },
    setup: () => ({ args }),
    template:
      '<DocPage :tone="args.variant === \'inverse\' ? \'ink\' : \'paper\'"><div><StvBadge v-bind="args" /></div></DocPage>',
  }),
} satisfies Meta<typeof StvBadge>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Inverse: Story = { args: { variant: 'inverse', label: 'Vue.js' } }

/** Interactive tags as a stack filter: click to toggle. */
export const Filter: Story = {
  render: () => ({
    components: { StvBadge, DocPage },
    setup: () => {
      const stacks = ['Vue', 'TypeScript', 'Flutter', 'PHP', 'Docker']
      const active = ref<string[]>(['Vue'])
      const toggle = (s: string) => {
        active.value = active.value.includes(s) ? active.value.filter((x) => x !== s) : [...active.value, s]
      }
      return { stacks, active, toggle }
    },
    template: `
      <DocPage>
        <div style="display:flex; gap:8px; flex-wrap:wrap">
          <StvBadge v-for="s in stacks" :key="s" interactive :label="s" :selected="active.includes(s)" @click="toggle(s)" />
        </div>
      </DocPage>`,
  }),
}

const STATES = ['Default', 'Hover', 'Focus', 'Selected'] as const
const ROWS: MatrixRow[] = [
  { label: 'Outline', tone: 'paper', variant: 'outline' },
  { label: 'Inverse · on ink', tone: 'ink', variant: 'inverse' },
]

/** The FigCraft matrix: outline in all states (interactive), inverse as a plain label. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { ...forcedStates, controls: { disable: true } },
  render: () => ({
    components: { StvBadge, StateMatrix, DocPage },
    setup: () => ({ STATES, ROWS }),
    template: `
      <DocPage>
        <StateMatrix :cols="[...STATES]" :rows="ROWS" :col-width="160" :row-height="72" :pad="[24, 32]">
          <template #cell="{ row, col }">
            <template v-if="row.variant === 'outline'">
              <StvBadge
                variant="outline" label="Tag" interactive :selected="col === 'Selected'"
                :class="{ 'st-hover': col === 'Hover', 'st-focus': col === 'Focus' }"
              />
            </template>
            <StvBadge v-else-if="col === 'Default'" variant="inverse" label="Tag" />
          </template>
        </StateMatrix>
      </DocPage>`,
  }),
}
