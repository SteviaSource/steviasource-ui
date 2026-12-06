import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvIconTile from '../src/components/StvIconTile.vue'
import StvComment from '../src/components/StvComment.vue'
import StvBadgeList from '../src/components/StvBadgeList.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvIconTile',
  component: StvIconTile,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'On ink in the skills cell: a `--size-tile` square (64 px, 56 on mobile) with a 1.5 px paper outline and `--radius-tile`, label in UI/Tile. The short label is hidden from screen readers, which read `title` instead (e.g. "Vue.js" for "Vue"). Renders a `<li>`; put tiles in a `<ul>`.',
      },
    },
  },
  argTypes: {
    label: { control: 'text' },
    title: { control: 'text' },
    as: { control: 'inline-radio', options: ['li', 'div', 'span'] },
  },
  args: { label: 'Vue', title: 'Vue.js', as: 'li' },
  render: (args) => ({
    components: { StvIconTile, DocPage },
    setup: () => ({ args }),
    template: '<DocPage tone="ink"><ul style="margin:0; padding:0; display:flex"><StvIconTile v-bind="args" /></ul></DocPage>',
  }),
} satisfies Meta<typeof StvIconTile>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Tile and group as on the board, then the whole skills cell (tiles, groups, top skills). */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvIconTile, StvComment, StvBadgeList, StvGrid, StvGridCell, DocPage, VariantFrame },
    setup: () => ({
      tiles: [
        { label: 'Vue', title: 'Vue.js' }, { label: 'TS', title: 'TypeScript' }, { label: 'Fl', title: 'Flutter' },
        { label: 'Php', title: 'PHP' }, { label: 'Dk', title: 'Docker' },
      ],
    }),
    template: `
      <DocPage>
        <VariantFrame label="StvIconTile + StvComment">
          <div class="vf-pad-ink" style="display:flex; gap:40px; align-items:center; width:fit-content; max-width:100%; box-sizing:border-box">
            <ul style="margin:0; padding:0; display:flex"><StvIconTile label="Vue" title="Vue.js" /></ul>
            <dl style="margin:0; width:370px; max-width:100%"><StvComment group="Frontend" :items="['Vue.js', 'TypeScript', 'JavaScript']" /></dl>
          </div>
        </VariantFrame>
        <StvGrid :columns="3">
          <StvGridCell tone="ink" pad="lg" style="display:flex; flex-direction:column; gap:24px">
            <h3 class="text-heading-cell" style="margin:0">Skills &amp; tools</h3>
            <ul aria-label="Main tools" style="margin:0; padding:0; display:flex; flex-wrap:wrap; gap:12px">
              <StvIconTile v-for="t in tiles" :key="t.label" :label="t.label" :title="t.title" />
            </ul>
            <dl style="margin:0; display:flex; flex-direction:column; gap:16px">
              <StvComment group="Frontend" :items="['Vue.js', 'TypeScript', 'JavaScript']" />
              <StvComment group="Mobile" :items="['Flutter', 'Dart']" />
              <StvComment group="Backend" :items="['PHP', 'Laravel', 'Docker']" />
            </dl>
            <StvBadgeList :tags="['Vue.js', 'TypeScript', 'PHP']" variant="inverse" label="Top skills" />
          </StvGridCell>
        </StvGrid>
      </DocPage>`,
  }),
}
