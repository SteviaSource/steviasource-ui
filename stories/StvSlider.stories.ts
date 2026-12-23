import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { computed, ref, watch } from 'vue'
import StvSlider from '../src/components/StvSlider.vue'
import StateMatrix, { type MatrixRow } from './support/StateMatrix.vue'
import DocPage from './support/DocPage.vue'

const meta = {
  title: 'Components/StvSlider',
  component: StvSlider,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A number on a line, for settings that show their effect at once (`v-model`). Label left, value right, a square thumb on a 2 px track. It is a native range input, so the arrow keys, Page Up / Down, Home and End work. Set `origin` to 0 for a range that goes both ways: the thick part then starts at the tick instead of the left end. `valueText` is the value as shown and as read by screen readers. Use tone `ink` on ink cells.',
      },
    },
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ['paper', 'ink'] },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
    valueText: { control: 'text' },
  },
  args: { label: 'Volume', min: 0, max: 100, step: 1, modelValue: 60, tone: 'paper', disabled: false },
  render: (args) => ({
    components: { StvSlider, DocPage },
    setup: () => {
      const value = ref(args.modelValue ?? 0)
      watch(() => args.modelValue, (v) => (value.value = v ?? 0))
      return { args, value }
    },
    template:
      '<DocPage :tone="args.tone"><div style="max-width: 320px"><StvSlider v-bind="args" v-model="value" /></div></DocPage>',
  }),
} satisfies Meta<typeof StvSlider>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const OnInk: Story = { args: { tone: 'ink' } }

/** Both ways from the middle: `origin` 0 and a `valueText` that names the side. */
export const Balance: Story = {
  args: { label: 'Balance', min: -1, max: 1, step: 0.05, origin: 0, modelValue: -0.4 },
  render: (args) => ({
    components: { StvSlider, DocPage },
    setup: () => {
      const value = ref(args.modelValue ?? 0)
      const text = computed(() => {
        const percent = Math.round(Math.abs(value.value) * 100)
        return percent === 0 ? 'Centre' : value.value < 0 ? `Left ${percent} %` : `Right ${percent} %`
      })
      return { args, value, text }
    },
    template:
      '<DocPage :tone="args.tone"><div style="max-width: 320px"><StvSlider v-bind="args" v-model="value" :value-text="text" /></div></DocPage>',
  }),
}

const STATES = ['Default', 'Hover', 'Focus', 'Disabled'] as const
const ROWS: MatrixRow[] = [
  { label: 'From the left', tone: 'paper', origin: 0, value: 60 },
  { label: 'From the middle', tone: 'paper', origin: 50, value: 20 },
  { label: 'From the left · on ink', tone: 'ink', origin: 0, value: 60 },
  { label: 'From the middle · on ink', tone: 'ink', origin: 50, value: 20 },
]

export const AllStates: Story = {
  name: 'All states',
  parameters: { pseudo: { hover: ['.st-hover-in .stv-slider__input'], focusVisible: ['.st-focus-in .stv-slider__input'] }, controls: { disable: true } },
  render: () => ({
    components: { StvSlider, StateMatrix, DocPage },
    setup: () => ({ STATES, ROWS }),
    template: `
      <DocPage>
        <StateMatrix :cols="[...STATES]" :rows="ROWS" :col-width="240" :row-height="96" :pad="[24, 32]">
          <template #cell="{ row, col }">
            <div style="width: 180px" :class="{ 'st-hover-in': col === 'Hover', 'st-focus-in': col === 'Focus' }">
              <StvSlider label="Volume" :model-value="row.value" :origin="row.origin" :tone="row.tone" :disabled="col === 'Disabled'" />
            </div>
          </template>
        </StateMatrix>
      </DocPage>`,
  }),
}
