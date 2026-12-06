import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvSection from '../src/components/StvSection.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import StvCard from '../src/components/StvCard.vue'
import StvBadgeList from '../src/components/StvBadgeList.vue'
import StvCtaCell from '../src/components/StvCtaCell.vue'
import MediaPlaceholder from './support/MediaPlaceholder.vue'

const meta = {
  title: 'Components/StvSection',
  component: StvSection,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One section of a page: a `<section>` in the page container (`.stv-container`) with --space-section above it, a StvHeader (index, title, meta) and, --space-head below it, a StvGrid holding the default slot. The section is labelled by its heading (`headingId`, default "<id>-title"). With `reveal` (on by default) the header and the sheet\'s items rise into view once as they scroll in (vStvReveal with `stvSheetItems`; nothing is hidden with reduced motion, for a hash jump or above the fold). `columns` and `tabletColumns` go to the StvGrid, `gridClass` gives it a class for a layout of its own; `grid: false` puts the slot straight under the header.',
      },
    },
  },
  argTypes: {
    id: { control: 'text' },
    index: { control: 'text' },
    title: { control: 'text' },
    meta: { control: 'text' },
    metaMobile: { control: 'text' },
    headingId: { control: 'text' },
    as: { control: 'inline-radio', options: ['h1', 'h2', 'h3', 'h4'] },
    grid: { control: 'boolean' },
    columns: { control: { type: 'number', min: 1, max: 4 } },
    tabletColumns: { control: { type: 'number', min: 1, max: 4 } },
    reveal: { control: 'boolean' },
  },
  args: { id: 'about', index: '02', title: 'About', meta: 'Darmstadt · since 2018', metaMobile: 'Darmstadt', columns: 3, reveal: true, grid: true },
  render: (args) => ({
    components: { StvSection, StvGridCell },
    setup: () => ({ args }),
    template: `
      <StvSection v-bind="args">
        <StvGridCell pad="lg" :span="2"><p class="text-body-l stv-color-body">Developer in Darmstadt. Builds web apps end to end with Vue.js, TypeScript and Laravel.</p></StvGridCell>
        <StvGridCell><h3 class="text-heading-cell">Languages</h3></StvGridCell>
        <StvGridCell><h3 class="text-heading-cell">AI</h3></StvGridCell>
        <StvGridCell><h3 class="text-heading-cell">Interests</h3></StvGridCell>
        <StvGridCell tone="ink"><h3 class="text-heading-cell">Skills</h3></StvGridCell>
      </StvSection>`,
  }),
} satisfies Meta<typeof StvSection>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Two sections as on the site: the projects (3 columns, 2 from 768 to 1099 px, a StvCtaCell after the cards) and contact. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvSection, StvGridCell, StvCard, StvBadgeList, StvCtaCell, MediaPlaceholder },
    setup: () => ({ cards: ['01', '02', '03', '04', '05'] }),
    template: `
      <div style="padding-bottom: 64px">
        <StvSection id="projects" index="01" title="Projects" meta="Selected work · 2026" meta-mobile="2026" :tablet-columns="2">
          <StvCard v-for="i in cards" :key="i" :index="i" year="2026" :title="'Project ' + i" description="A short description of the project in one or two sentences." link1-href="#">
            <template #media><MediaPlaceholder /></template>
            <template #tags><StvBadgeList :tags="['Vue', 'TypeScript']" /></template>
          </StvCard>
          <StvCtaCell index="06" :title-lines="['More on', 'GitHub']" text="Everything else, from tools to experiments." button-label="GitHub profile" href="https://github.com/SteviaSource" new-tab />
        </StvSection>
        <StvSection id="contact" index="04" title="Contact" meta="Replies within a day" :reveal="false">
          <StvGridCell tone="ink" pad="lg" :span="2"><p class="text-label-caps stv-color-grey-300">Write to me</p></StvGridCell>
          <StvGridCell pad="lg"><h3 class="text-heading-cell">CV</h3></StvGridCell>
        </StvSection>
      </div>`,
  }),
}

/** Below 768 px: index and short meta above the title, one column, 16 px gutters. */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}
