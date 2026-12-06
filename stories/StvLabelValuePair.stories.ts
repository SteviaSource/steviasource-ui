import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvLabelValuePair from '../src/components/StvLabelValuePair.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvLabelValuePair',
  component: StvLabelValuePair,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Label and value pairs (`<dt>` / `<dd>`, put the rows in a `<dl>`) in contact cells and facts. Inline has a 96 px label column; stacked puts the label above. With `href` the value is an underlined link (http(s) links open in a new tab); the default slot replaces the value. `newTabLabel` is the screen-reader text after a new-tab link (default \"(opens in a new tab)\"; German \"(öffnet in neuem Tab)\").',
      },
    },
  },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'text' },
    href: { control: 'text' },
    layout: { control: 'inline-radio', options: ['inline', 'stacked'] },
    newTabLabel: { control: 'text' },
  },
  args: { label: 'Mail', value: 'hello@steviasource.dev', href: 'mailto:hello@steviasource.dev', layout: 'inline', newTabLabel: '(opens in a new tab)' },
  render: (args) => ({
    components: { StvLabelValuePair, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><dl style="margin:0; max-width: 376px"><StvLabelValuePair v-bind="args" /></dl></DocPage>',
  }),
} satisfies Meta<typeof StvLabelValuePair>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** The three variants of the board, then a contact cell and a stacked facts row. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvLabelValuePair, StvGrid, StvGridCell, DocPage, VariantFrame },
    template: `
      <DocPage>
        <div class="vf-row">
          <VariantFrame label="Inline · no link"><dl style="margin:0"><StvLabelValuePair label="Label" value="Value" /></dl></VariantFrame>
          <VariantFrame label="Inline · link"><dl style="margin:0"><StvLabelValuePair label="Label" value="Value" href="#value" /></dl></VariantFrame>
          <VariantFrame label="Stacked"><dl style="margin:0"><StvLabelValuePair label="Label" value="Value" layout="stacked" /></dl></VariantFrame>
        </div>
        <StvGrid :columns="3">
          <StvGridCell pad="lg">
            <dl style="margin:0; display:flex; flex-direction:column; gap:12px">
              <StvLabelValuePair label="Mail" value="hello@steviasource.dev" href="mailto:hello@steviasource.dev" />
              <StvLabelValuePair label="LinkedIn" value="in/steviasource" href="https://www.linkedin.com/" />
              <StvLabelValuePair label="GitHub" value="github.com/SteviaSource" href="https://github.com/SteviaSource" />
              <StvLabelValuePair label="City" value="Darmstadt, Germany" />
            </dl>
          </StvGridCell>
          <StvGridCell pad="lg" :span="2">
            <dl style="margin:0; display:flex; flex-wrap:wrap; gap:24px 48px">
              <StvLabelValuePair label="Role" value="Frontend · Flutter" layout="stacked" />
              <StvLabelValuePair label="Year" value="2026" layout="stacked" />
              <StvLabelValuePair label="Code" value="GitHub" href="https://github.com/SteviaSource" layout="stacked" />
              <StvLabelValuePair label="Local time" layout="stacked"><time>14:05 · CET</time></StvLabelValuePair>
            </dl>
          </StvGridCell>
        </StvGrid>
      </DocPage>`,
  }),
}
