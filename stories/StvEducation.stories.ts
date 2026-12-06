import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvEducation from '../src/components/StvEducation.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvEducation',
  component: StvEducation,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Education and internships: a `<li>` (put items in a `<ul>`) with a 2 px rule on the left, title (Body/Strong), dates (Mono/Date) and detail (Body/S). Inline puts the dates right of the title and becomes Stacked below 768 px; Stacked puts the dates above the title.',
      },
    },
  },
  argTypes: {
    title: { control: 'text' },
    dates: { control: 'text' },
    detail: { control: 'text' },
    layout: { control: 'inline-radio', options: ['inline', 'stacked'] },
    as: { control: 'inline-radio', options: ['h3', 'h4', 'h5', 'p'] },
  },
  args: {
    title: 'IT Specialist for Application Development',
    dates: 'Sep 2023 — Feb 2026',
    detail: 'Apprenticeship · Dynadev · grade 84/100',
    layout: 'inline',
    as: 'h4',
  },
  render: (args) => ({
    components: { StvEducation, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><ul style="margin:0; padding:0; max-width:790px"><StvEducation v-bind="args" /></ul></DocPage>',
  }),
} satisfies Meta<typeof StvEducation>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Inline (790 px) and Stacked (315 px) as on the board, then both lists in the experience sheet. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvEducation, StvGrid, StvGridCell, DocPage, VariantFrame },
    template: `
      <DocPage>
        <div class="vf-row">
          <VariantFrame label="Layout inline" :width="790" style="flex-basis: 600px">
            <ul style="margin:0; padding:0"><StvEducation title="IT Specialist for Application Development" dates="Sep 2023 — Feb 2026" detail="Apprenticeship · Dynadev · grade 84/100" /></ul>
          </VariantFrame>
          <VariantFrame label="Layout stacked" :width="315">
            <ul style="margin:0; padding:0"><StvEducation layout="stacked" title="IT Specialist for Application Development" dates="Sep 2023 — Feb 2026" detail="Apprenticeship · Dynadev · grade 84/100" /></ul>
          </VariantFrame>
        </div>
        <StvGrid :columns="3">
          <StvGridCell pad="lg" :span="2">
            <h3 class="text-heading-cell" style="margin:0 0 20px">Education</h3>
            <ul style="margin:0; padding:0; display:flex; flex-direction:column; gap:20px">
              <StvEducation title="IT Specialist for Application Development" dates="Sep 2023 — Feb 2026" detail="Apprenticeship · Dynadev · grade 84/100" />
              <StvEducation title="Higher education entrance qualification" dates="2020 — 2023" detail="Information technology · Darmstadt" />
            </ul>
          </StvGridCell>
          <StvGridCell pad="lg">
            <h3 class="text-heading-cell" style="margin:0 0 20px">Internships</h3>
            <ul style="margin:0; padding:0; display:flex; flex-direction:column; gap:20px">
              <StvEducation layout="stacked" title="Web developer intern" dates="2022 · 6 weeks" detail="Agency in Frankfurt · Vue and WordPress" />
            </ul>
          </StvGridCell>
        </StvGrid>
      </DocPage>`,
  }),
}
