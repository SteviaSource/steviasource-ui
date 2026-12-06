import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvPhoneFrame from '../src/components/StvPhoneFrame.vue'
import StvTerminal from '../src/components/StvTerminal.vue'
import StvCard from '../src/components/StvCard.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvBadge from '../src/components/StvBadge.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import { phones, terminalLines } from './support/demo'
import './support/media-demo.css'

const meta = {
  title: 'Components/Project Media/StvPhoneFrame',
  component: StvPhoneFrame,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A phone screenshot for the StvCard media slot and the StvCarousel: `--radius-phone` (22 px, 19 on mobile), a 1.5 px line-on-ink outline, on ink. It fills its parent\'s width and keeps the screenshot ratio (`width` / `height`, 824 × 1830 by default); `alt` describes the screen. The Mino diagram and the Flutter Mino scene stay in the website.',
      },
    },
  },
  argTypes: {
    src: { control: 'text' },
    alt: { control: 'text' },
    width: { control: 'number' },
    height: { control: 'number' },
    loading: { control: 'inline-radio', options: ['lazy', 'eager'] },
  },
  args: { src: phones.start, alt: 'Placeholder app screen with a header card and a list of three rows', width: 824, height: 1830, loading: 'lazy' },
  render: (args) => ({
    components: { StvPhoneFrame, DocPage },
    setup: () => ({ args }),
    template: '<DocPage tone="ink"><div style="width:150px"><StvPhoneFrame v-bind="args" /></div></DocPage>',
  }),
} satisfies Meta<typeof StvPhoneFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** The media parts as on the board (150 px phone, terminal), then both in project cards. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvPhoneFrame, StvTerminal, StvCard, StvGrid, StvBadge, DocPage, VariantFrame },
    setup: () => ({ phones, terminalLines }),
    template: `
      <DocPage>
        <VariantFrame label="Media parts · StvPhoneFrame · StvTerminal">
          <div class="vf-pad-ink media-parts">
            <div style="width:150px; flex:none"><StvPhoneFrame :src="phones.start" alt="Placeholder list screen" /></div>
            <div style="width:386px; max-width:100%"><StvTerminal title="factorio-docker — zsh" :lines="terminalLines" /></div>
          </div>
        </VariantFrame>
        <StvGrid :columns="3">
          <StvCard index="01" year="2026" title="Sample App" description="Demo project with two placeholder screens." link1-href="#sample-app">
            <template #media>
              <div class="media-phones">
                <div class="media-phones__phone"><StvPhoneFrame :src="phones.start" alt="Placeholder list screen" /></div>
                <div class="media-phones__phone media-phones__phone--low"><StvPhoneFrame :src="phones.second" alt="Placeholder grid screen" /></div>
              </div>
            </template>
            <template #tags><StvBadge label="Flutter" /><StvBadge label="Firebase" /></template>
          </StvCard>
          <StvCard index="02" year="2025" title="Factorio Docker" description="Dedicated server image with backups and mod sync." link2-href="https://github.com/SteviaSource">
            <template #media><div class="media-term"><StvTerminal title="factorio-docker — zsh" :lines="terminalLines" /></div></template>
            <template #tags><StvBadge label="Docker" /><StvBadge label="Bash" /></template>
          </StvCard>
          <StvCard index="03" year="2025" title="Todoz" description="Task app with offline sync." link1-href="#todoz">
            <template #media>
              <div class="media-phones"><div class="media-phones__phone"><StvPhoneFrame :src="phones.tasks" alt="Todoz task list" /></div></div>
            </template>
            <template #tags><StvBadge label="Vue" /></template>
          </StvCard>
        </StvGrid>
      </DocPage>`,
  }),
}
