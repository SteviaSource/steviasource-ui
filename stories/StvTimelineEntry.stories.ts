import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvTimelineEntry from '../src/components/StvTimelineEntry.vue'
import StvBullet from '../src/components/StvBullet.vue'
import StvBadgeList from '../src/components/StvBadgeList.vue'
import StvGrid from '../src/components/StvGrid.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import { bullets } from './support/demo'

const meta = {
  title: 'Components/StvTimelineEntry',
  component: StvTimelineEntry,
  subcomponents: { StvBullet, StvBadgeList },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One job in the timeline, placed straight into a 3-column StvGrid. Row (desktop): a date cell in the first column and a content cell over the other two, on the sheet\'s own columns (`subgrid`, a 1fr / 2fr grid where subgrid is missing), so the sheet line runs between them. Stacked (below 768 px, or `layout="stacked"`): one cell with period and dates on one line. Slots: `bullets` (StvBullet, wrapped in a `<ul>`) and `tags` (StvBadgeList).',
      },
    },
  },
  argTypes: {
    period: { control: 'text' },
    dates: { control: 'text' },
    company: { control: 'text' },
    place: { control: 'text' },
    role: { control: 'text' },
    layout: { control: 'inline-radio', options: ['auto', 'row', 'stacked'] },
    level: { control: 'inline-radio', options: [2, 3, 4, 5] },
  },
  args: {
    period: '2026 — Now',
    dates: 'Feb 2026 — Present',
    company: 'Dynadev GmbH',
    place: 'Darmstadt',
    role: 'Application Developer',
    layout: 'auto',
    level: 3,
  },
  render: (args) => ({
    components: { StvTimelineEntry, StvBullet, StvBadgeList, StvGrid, DocPage },
    setup: () => ({ args, bullets }),
    template: `
      <DocPage>
        <StvGrid :columns="3">
          <StvTimelineEntry v-bind="args">
            <template #bullets><StvBullet v-for="b in bullets.slice(0, 2)" :key="b" :text="b" /></template>
            <template #tags><StvBadgeList :tags="['Vue.js', 'TypeScript', 'PHP', 'Laravel']" /></template>
          </StvTimelineEntry>
        </StvGrid>
      </DocPage>`,
  }),
} satisfies Meta<typeof StvTimelineEntry>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Row and Stacked as on the board, then a timeline of two entries in one sheet. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvTimelineEntry, StvBullet, StvBadgeList, StvGrid, DocPage, VariantFrame },
    setup: () => ({ bullets }),
    template: `
      <DocPage>
        <VariantFrame label="Layout row">
          <StvGrid :columns="3">
            <StvTimelineEntry layout="row" period="2026 — Now" dates="Feb 2026 — Present" company="Dynadev GmbH" place="Darmstadt" role="Application Developer" />
          </StvGrid>
        </VariantFrame>
        <VariantFrame label="Layout stacked (mobile)" :width="359">
          <StvGrid :columns="1">
            <StvTimelineEntry layout="stacked" period="2026 — Now" dates="Feb 2026 — Present" company="Dynadev GmbH" place="Darmstadt" role="Application Developer">
              <template #bullets><StvBullet :text="bullets[0]" /></template>
              <template #tags><StvBadgeList :tags="['Vue.js', 'TypeScript', 'PHP', 'Laravel']" /></template>
            </StvTimelineEntry>
          </StvGrid>
        </VariantFrame>
        <VariantFrame label="Timeline · auto (row here, stacked below 768 px)">
          <StvGrid :columns="3">
            <StvTimelineEntry period="2026 — Now" dates="Feb 2026 — Present" company="Dynadev GmbH" place="Darmstadt" role="Application Developer">
              <template #bullets><StvBullet v-for="b in bullets" :key="b" :text="b" /></template>
              <template #tags><StvBadgeList :tags="['Vue.js', 'TypeScript', 'PHP', 'Laravel']" /></template>
            </StvTimelineEntry>
            <StvTimelineEntry period="2023 — 2026" dates="Sep 2023 — Feb 2026" company="Dynadev GmbH" place="Darmstadt" role="Apprentice, application development">
              <template #bullets><StvBullet :text="bullets[1]" /></template>
              <template #tags><StvBadgeList :tags="['Vue.js', 'Docker']" /></template>
            </StvTimelineEntry>
          </StvGrid>
        </VariantFrame>
      </DocPage>`,
  }),
}
