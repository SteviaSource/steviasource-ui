import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvComment from '../src/components/StvComment.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvComment',
  component: StvComment,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'On ink in the skills cell: a `<dt>` / `<dd>` pair (put groups in a `<dl>`), the group label in Label/Caps grey-300 and the items as "// a · b · c" in Mono/Skill paper. The `//` is hidden from screen readers.',
      },
    },
  },
  argTypes: { group: { control: 'text' }, items: { control: 'object' } },
  args: { group: 'Frontend', items: ['Vue.js', 'TypeScript', 'JavaScript'] },
  render: (args) => ({
    components: { StvComment, DocPage },
    setup: () => ({ args }),
    template: '<DocPage tone="ink"><dl style="margin:0; max-width:370px"><StvComment v-bind="args" /></dl></DocPage>',
  }),
} satisfies Meta<typeof StvComment>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** One group as on the board and a list with a long line that wraps. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvComment, DocPage, VariantFrame },
    template: `
      <DocPage>
        <div class="vf-row">
          <VariantFrame label="One group" tone="ink" :width="434">
            <dl class="vf-pad-ink" style="margin:0"><StvComment group="Frontend" :items="['Vue.js', 'TypeScript', 'JavaScript']" /></dl>
          </VariantFrame>
          <VariantFrame label="Groups · long line wraps" tone="ink" :width="434">
            <dl class="vf-pad-ink" style="margin:0; display:flex; flex-direction:column; gap:16px">
              <StvComment group="Frontend" :items="['Vue.js', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Pinia', 'Vite']" />
              <StvComment group="Tools" :items="['Git', 'Docker', 'FigCraft']" />
            </dl>
          </VariantFrame>
        </div>
      </DocPage>`,
  }),
}
