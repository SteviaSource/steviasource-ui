import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvTerminal from '../src/components/StvTerminal.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import { terminalLines } from './support/demo'

const meta = {
  title: 'Components/Project Media/StvTerminal',
  component: StvTerminal,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A macOS-style terminal for the StvCard media slot: title bar with three dots and a centred title (Hack 10 px, grey-300), then the lines in Hack 11.2 / 18. Each line is `{ text, prompt?, muted?, cursor? }`: prompts grey-500, output paper, muted output grey-300, `cursor` a block cursor (hidden from screen readers). Lines do not wrap; it fills its parent\'s width.',
      },
    },
  },
  argTypes: { title: { control: 'text' }, lines: { control: 'object' } },
  args: { title: 'factorio-docker — zsh', lines: terminalLines },
  render: (args) => ({
    components: { StvTerminal, DocPage },
    setup: () => ({ args }),
    template: '<DocPage tone="ink"><div style="max-width:386px"><StvTerminal v-bind="args" /></div></DocPage>',
  }),
} satisfies Meta<typeof StvTerminal>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** The board's window (386 px) and the line kinds: prompt, output, muted output, cursor. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvTerminal, DocPage, VariantFrame },
    setup: () => ({
      terminalLines,
      kinds: [
        { prompt: '$ ', text: 'npm run build' },
        { text: 'vite v8 building for production…' },
        { text: '✓ 42 modules transformed.', muted: true },
        { text: 'dist/steviasource-ui.js  18.2 kB │ gzip: 5.9 kB', muted: true },
        { prompt: '$ ', text: '', cursor: true },
      ],
    }),
    template: `
      <DocPage>
        <div class="vf-row">
          <VariantFrame label="Board · 386 px" tone="ink" :width="450">
            <div style="padding:32px"><StvTerminal title="factorio-docker — zsh" :lines="terminalLines" /></div>
          </VariantFrame>
          <VariantFrame label="Line kinds · long lines are cut" tone="ink" :width="450">
            <div style="padding:32px"><StvTerminal title="steviasource-ui — zsh" :lines="kinds" /></div>
          </VariantFrame>
        </div>
      </DocPage>`,
  }),
}
