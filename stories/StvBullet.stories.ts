import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvBullet from '../src/components/StvBullet.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import { bullets } from './support/demo'

const meta = {
  title: 'Components/StvBullet',
  component: StvBullet,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A list item (`<li>`, put it in a `<ul>`) with the CV\'s grey `>` marker and Body/M text; wrapped lines hang under the text. The default slot overrides `text`.',
      },
    },
  },
  argTypes: { text: { control: 'text' } },
  args: { text: 'Builds web apps end to end for a major automotive client.' },
  render: (args) => ({
    components: { StvBullet, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><ul style="margin:0; padding:0; max-width:600px"><StvBullet v-bind="args" /></ul></DocPage>',
  }),
} satisfies Meta<typeof StvBullet>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** One line as on the board, and a list with wrapping lines (680 px, as in an experience entry). */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvBullet, DocPage, VariantFrame },
    setup: () => ({ bullets }),
    template: `
      <DocPage>
        <VariantFrame label="One line"><ul style="margin:0; padding:0"><StvBullet text="Builds web apps end to end for a major automotive client." /></ul></VariantFrame>
        <VariantFrame label="List · wrapped lines hang" :width="680">
          <ul style="margin:0; padding:0; display:flex; flex-direction:column; gap:10px"><StvBullet v-for="b in bullets" :key="b" :text="b" /></ul>
        </VariantFrame>
      </DocPage>`,
  }),
}
