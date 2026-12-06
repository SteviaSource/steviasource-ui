import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvSkipLink from '../src/components/StvSkipLink.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvSkipLink',
  component: StvSkipLink,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The first link of a page, "Skip to content". Hidden above the page until it gets keyboard focus, then an ink label (UI/Link, paper) top left at the gutter; activating it moves focus to the element with id `target` (give it `tabindex="-1"`) without changing the URL, so a router does not see a hash change. Press Tab in the canvas to show it.',
      },
    },
  },
  argTypes: { target: { control: 'text' }, label: { control: 'text' } },
  args: { target: 'sb-main', label: 'Skip to content' },
  render: (args) => ({
    components: { StvSkipLink, DocPage },
    setup: () => ({ args }),
    template: `<div style="position: relative"><StvSkipLink v-bind="args" /><DocPage><main id="sb-main" tabindex="-1"><p class="text-body-m">Press Tab: the skip link appears top left. Enter moves focus here.</p></main></DocPage></div>`,
  }),
} satisfies Meta<typeof StvSkipLink>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Hidden (default) and shown with keyboard focus (forced), in English and German. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true }, pseudo: { focus: ['.st-focus'], focusVisible: ['.st-focus'] } },
  render: () => ({
    components: { StvSkipLink, DocPage, VariantFrame },
    template: `
      <DocPage>
        <VariantFrame label="State default (above the page, not visible)" tone="grey" :min-height="72"><div style="position: relative; height: 72px; overflow: hidden"><StvSkipLink /></div></VariantFrame>
        <VariantFrame label="State focus" tone="grey" :min-height="72"><div style="position: relative; height: 72px"><StvSkipLink class="st-focus" /></div></VariantFrame>
        <VariantFrame label="German, focus" tone="grey" :min-height="72"><div style="position: relative; height: 72px"><StvSkipLink class="st-focus" label="Zum Inhalt springen" /></div></VariantFrame>
      </DocPage>`,
  }),
}

/** Below 768 px: 16 px from the left edge (the mobile gutter). */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
  parameters: { controls: { disable: true } },
  render: AllStates.render,
}
