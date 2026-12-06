import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvBadgeList from '../src/components/StvBadgeList.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvBadgeList',
  component: StvBadgeList,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A `<ul>` of StvBadge with an aria-label (`label`): outline on paper (project cards, timeline), inverse on ink (top skills). Tags wrap, 8 px apart.',
      },
    },
  },
  argTypes: {
    tags: { control: 'object' },
    variant: { control: 'inline-radio', options: ['outline', 'inverse'] },
    label: { control: 'text' },
  },
  args: { tags: ['Flutter', 'Firebase', 'Firestore'], variant: 'outline', label: 'Tech stack' },
  render: (args) => ({
    components: { StvBadgeList, DocPage },
    setup: () => ({ args }),
    template: '<DocPage :tone="args.variant === \'inverse\' ? \'ink\' : \'paper\'"><div style="max-width:370px"><StvBadgeList v-bind="args" /></div></DocPage>',
  }),
} satisfies Meta<typeof StvBadgeList>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Paper (outline) and Ink (inverse), 370 px wide as on the board; a long list wraps. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvBadgeList, DocPage, VariantFrame },
    template: `
      <DocPage>
        <div class="vf-row">
          <VariantFrame label="Tone paper · outline" tone="paper" :width="370">
            <div style="padding:16px"><StvBadgeList :tags="['Flutter', 'Firebase', 'Firestore']" /></div>
          </VariantFrame>
          <VariantFrame label="Tone ink · inverse" tone="ink" :width="370">
            <div style="padding:16px"><StvBadgeList :tags="['Vue.js', 'TypeScript', 'PHP']" variant="inverse" label="Top skills" /></div>
          </VariantFrame>
          <VariantFrame label="Wrapping" tone="paper" :width="370">
            <div style="padding:16px"><StvBadgeList :tags="['Vue.js', 'TypeScript', 'PHP', 'Laravel', 'Docker', 'MySQL', 'Flutter', 'Dart']" /></div>
          </VariantFrame>
        </div>
      </DocPage>`,
  }),
}
