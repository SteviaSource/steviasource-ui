import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import StvLink from '../src/components/StvLink.vue'
import DocPage from './support/DocPage.vue'
import { forcedStates } from './support/pseudo'

const meta = {
  title: 'Components/StvGridCell',
  component: StvGridCell,
  subcomponents: { StvGrid },
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The base container: every box on the site is a StvGridCell inside a StvGrid. The sheet is an ink box with gap and padding `--size-line`, so the lines are the ink showing through. Paper by default, ink to merge with the lines. Padding `--space-cell` (md), `--space-cell-lg` (lg, hero and contact) or none (media). Hover and focus only when the whole cell is one link (`href`). `to` (instead of `href`) is a location in the app: routed with vue-router when the app has it (no page reload; an anchor on the same page scrolls to it), a plain link otherwise.',
      },
    },
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ['paper', 'ink'] },
    pad: { control: 'inline-radio', options: ['md', 'lg', 'none'] },
    span: { control: { type: 'range', min: 1, max: 3, step: 1 } },
    href: { control: 'text' },
    as: { control: 'text' },
  },
  args: { tone: 'paper', pad: 'md', span: 1, href: undefined, as: 'div' },
  render: (args) => ({
    components: { StvGrid, StvGridCell, StvLink, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <StvGrid :columns="3">
          <StvGridCell v-bind="args">
            <div class="demo-cell">
              <div class="demo-cell__top"><span class="text-mono-date">01</span><StvLink :tone="args.tone" /></div>
              <div class="text-heading-cell">This cell</div>
              <p class="text-body-s demo-cell__text">Change tone, pad, span and href in the controls.</p>
            </div>
          </StvGridCell>
          <StvGridCell><div class="text-heading-cell">Neighbour</div></StvGridCell>
          <StvGridCell><div class="text-heading-cell">Neighbour</div></StvGridCell>
        </StvGrid>
      </DocPage>`,
  }),
} satisfies Meta<typeof StvGridCell>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const LinkCell: Story = { name: 'Link cell', args: { href: '#project' } }

/** StvGrid columns and spans: 3 columns of 434 px in the 1310 container, one column on mobile. */
export const Sheet: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvGrid, StvGridCell, DocPage },
    template: `
      <DocPage>
        <StvGrid :columns="3">
          <StvGridCell v-for="i in 3" :key="i">
            <div class="text-heading-cell">Cell · column {{ i }}</div>
            <div class="text-mono-date demo-note">434 px · padding --space-cell (32 / 20)</div>
          </StvGridCell>
          <StvGridCell :span="2">
            <div class="text-heading-cell">Cell · 2 columns</div>
            <div class="text-mono-date demo-note">870 px = 2 × 434 + 2 · cells span 1, 2 or 3 columns</div>
          </StvGridCell>
          <StvGridCell tone="ink">
            <div class="text-heading-cell">Ink cell</div>
            <div class="text-mono-date demo-note demo-note--ink">merges with the lines, like the CV's skills block</div>
          </StvGridCell>
          <StvGridCell :span="3" pad="lg">
            <div class="text-heading-cell">Cell · 3 columns · pad lg</div>
            <div class="text-mono-date demo-note">--space-cell-lg (40 / 20)</div>
          </StvGridCell>
        </StvGrid>
      </DocPage>`,
  }),
}

const STATES = ['Default', 'Hover', 'Focus'] as const

/** The FigCraft matrix: paper and ink link cells, default / hover / focus, as a sheet. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { ...forcedStates, controls: { disable: true } },
  render: () => ({
    components: { StvGrid, StvGridCell, StvLink, DocPage },
    setup: () => ({ STATES }),
    template: `
      <DocPage>
        <div class="cell-matrix">
          <div class="cell-matrix__head">
            <span v-for="s in STATES" :key="s" class="text-label-caps">{{ s }}</span>
          </div>
          <div class="cell-matrix__body">
            <div class="cell-matrix__labels">
              <span class="text-label-caps">Paper</span>
              <span class="text-label-caps">Ink</span>
            </div>
            <StvGrid :columns="3" class="cell-matrix__sheet">
              <template v-for="tone in ['paper', 'ink']" :key="tone">
                <StvGridCell
                  v-for="s in STATES" :key="tone + s" :tone="tone" href="#"
                  :class="{ 'st-hover': s === 'Hover', 'st-focus': s === 'Focus' }"
                >
                  <div class="demo-cell">
                    <div class="demo-cell__top"><span class="text-mono-date">01</span><StvLink :tone="tone" /></div>
                    <div class="text-heading-cell">Cell</div>
                    <p :class="['text-body-s', 'demo-cell__text', { 'demo-cell__text--ink': tone === 'ink' }]">Content goes in the slot.</p>
                  </div>
                </StvGridCell>
              </template>
            </StvGrid>
          </div>
        </div>
      </DocPage>`,
  }),
}
