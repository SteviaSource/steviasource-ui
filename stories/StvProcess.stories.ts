import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvProcess from '../src/components/StvProcess.vue'
import StvProcessStep from '../src/components/StvProcessStep.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import StvGrid from '../src/components/StvGrid.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const steps = [
  { title: 'Sources', text: 'Fetches the news of the day from public sources.' },
  { title: 'Filter', text: 'Drops duplicates and sports, keeps the facts.' },
  { title: 'Layout', text: 'Sets the pages in the A4 and the phone layout.' },
  { title: 'PDFs', text: 'Renders both editions as PDF.' },
  { title: 'Telegram', text: 'Sends the album twice a day.' },
]

const meta = {
  title: 'Components/StvProcess',
  component: StvProcessStep,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`StvProcess` is an `<ol>` of `StvProcessStep`: bordered boxes in a row with → between them, one under the other with ↓ between them below 1100 px (the arrows are decoration). A step shows its number (read as "Step 01"), an optional status top right (StvStatus), the title (Heading/Cell), the text (Body/S, grey-700) and an optional tech line (Mono). `status="running"` makes it an ink box, `planned` a bordered paper box with "○ PLANNED". The controls below are those of StvProcessStep; every string is a prop (`stepLabel`, `runningLabel`, `plannedLabel`).',
      },
    },
  },
  argTypes: {
    index: { control: 'text' },
    title: { control: 'text' },
    text: { control: 'text' },
    tech: { control: 'text' },
    status: { control: 'inline-radio', options: [null, 'running', 'planned'] },
    as: { control: 'inline-radio', options: ['h3', 'h4', 'h5'] },
    stepLabel: { control: 'text' },
    runningLabel: { control: 'text' },
    plannedLabel: { control: 'text' },
  },
  args: { index: '01', title: 'Listen', text: 'Speech to text on the tablet, no cloud.', tech: 'whisper.cpp · Android', status: 'running' },
  render: (args) => ({
    components: { StvProcess, StvProcessStep, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvProcess><StvProcessStep v-bind="args" /><StvProcessStep index="02" title="Think" text="A local model answers." status="planned" /></StvProcess></DocPage>',
  }),
} satisfies Meta<typeof StvProcessStep>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Five plain steps in a cell, and steps with a running / planned status and a tech line. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvProcess, StvProcessStep, StvGrid, StvGridCell, DocPage, VariantFrame },
    setup: () => ({ steps }),
    template: `
      <DocPage>
        <VariantFrame label="Plain steps in a cell">
          <StvGrid :columns="1"><StvGridCell pad="lg">
            <StvProcess><StvProcessStep v-for="(s, i) in steps" :key="s.title" :index="i + 1" :title="s.title" :text="s.text" /></StvProcess>
          </StvGridCell></StvGrid>
        </VariantFrame>
        <VariantFrame label="Running and planned, with tech">
          <StvProcess>
            <StvProcessStep index="01" title="Wake word" text="Listens for its name." tech="openWakeWord" status="planned" />
            <StvProcessStep index="02" title="Listen" text="Speech to text on the tablet." tech="whisper.cpp · Android" status="running" />
            <StvProcessStep index="03" title="Brain" text="A local model answers." tech="LM Studio" status="planned" />
            <StvProcessStep index="04" title="Voice" text="Text to speech." tech="Piper · Android" status="running" />
          </StvProcess>
        </VariantFrame>
        <VariantFrame label="German labels">
          <StvProcess>
            <StvProcessStep index="1" title="Zuhören" text="Sprache zu Text." status="running" step-label="Schritt" running-label="Läuft" />
            <StvProcessStep index="2" title="Denken" text="Ein lokales Modell antwortet." status="planned" step-label="Schritt" planned-label="Geplant" />
          </StvProcess>
        </VariantFrame>
      </DocPage>`,
  }),
}

/** Below 1100 px the steps stack, ↓ between them. */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
  parameters: { controls: { disable: true } },
  render: AllStates.render,
}
