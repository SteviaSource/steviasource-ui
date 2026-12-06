import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvStatus from '../src/components/StvStatus.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvStatus',
  component: StvStatus,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '"● RUNNING" or "○ PLANNED" in Mono/Date: whether a part works now or is still to come. Running is in the main colour of its tone (ink on paper, paper on ink), planned in grey-500 on both. The dot is decoration (`aria-hidden`); the label is read. Labels are props (`runningLabel`, `plannedLabel`). Not interactive.',
      },
    },
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['running', 'planned'] },
    tone: { control: 'inline-radio', options: ['paper', 'ink'] },
    runningLabel: { control: 'text' },
    plannedLabel: { control: 'text' },
  },
  args: { status: 'running', tone: 'paper', runningLabel: 'Running', plannedLabel: 'Planned' },
  render: (args) => ({
    components: { StvStatus, DocPage },
    setup: () => ({ args }),
    template: `<DocPage :tone="args.tone"><p><StvStatus v-bind="args" /></p></DocPage>`,
  }),
} satisfies Meta<typeof StvStatus>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Both statuses on paper and on ink, and in German. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvStatus, DocPage, VariantFrame },
    template: `
      <DocPage>
        <VariantFrame label="Paper"><p style="display: flex; gap: 32px; padding: 20px"><StvStatus status="running" /><StvStatus status="planned" /></p></VariantFrame>
        <VariantFrame label="Ink" tone="ink"><p style="display: flex; gap: 32px; padding: 20px"><StvStatus status="running" tone="ink" /><StvStatus status="planned" tone="ink" /></p></VariantFrame>
        <VariantFrame label="German"><p style="display: flex; gap: 32px; padding: 20px"><StvStatus status="running" running-label="Läuft" /><StvStatus status="planned" planned-label="Geplant" /></p></VariantFrame>
      </DocPage>`,
  }),
}

export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
  parameters: { controls: { disable: true } },
  render: AllStates.render,
}
