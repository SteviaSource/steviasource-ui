import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvLink from '../src/components/StvLink.vue'
import StateMatrix, { type MatrixRow } from './support/StateMatrix.vue'
import StvButton from '../src/components/StvButton.vue'
import StvNavBar from '../src/components/StvNavBar.vue'
import StvPager from '../src/components/StvPager.vue'
import { useFakeRouter } from './support/fakeRouter'
import { navLinks } from './support/demo'
import DocPage from './support/DocPage.vue'
import { forcedStates } from './support/pseudo'

const meta = {
  title: 'Components/StvLink',
  component: StvLink,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "The CV's markers: ( + ) details, ( ↗ ) external, ( ↓ ) download, ( → ) next. A marker alone sits in cell headers; with a label it is a text link, e.g. CASE STUDY ( + ) on cards. Grey on paper, grey-300 on ink. `to` (instead of `href`) is a location in the app: routed with vue-router when the app has it (no page reload; an anchor on the same page scrolls to it), a plain link otherwise.",
      },
    },
  },
  argTypes: {
    symbol: { control: 'inline-radio', options: ['+', '↗', '↓', '→', '○'] },
    label: { control: 'text' },
    href: { control: 'text' },
    tone: { control: 'inline-radio', options: ['paper', 'ink'] },
  },
  args: { symbol: '+', label: 'Case study', href: '#', tone: 'paper' },
  render: (args) => ({
    components: { StvLink, DocPage },
    setup: () => ({ args }),
    template: '<DocPage :tone="args.tone"><div><StvLink v-bind="args" /></div></DocPage>',
  }),
} satisfies Meta<typeof StvLink>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const MarkerOnly: Story = { name: 'Marker only', args: { label: '', href: undefined, symbol: '↗' } }

const STATES = ['Default', 'Hover', 'Focus'] as const
const ROWS: MatrixRow[] = [
  { label: 'Marker', tone: 'paper', link: false },
  { label: 'Label (link)', tone: 'paper', link: true },
  { label: 'Marker · on ink', tone: 'ink', link: false },
  { label: 'Label (link) · on ink', tone: 'ink', link: true },
]

export const AllStates: Story = {
  name: 'All states',
  parameters: { ...forcedStates, controls: { disable: true } },
  render: () => ({
    components: { StvLink, StateMatrix, DocPage },
    setup: () => ({ STATES, ROWS }),
    template: `
      <DocPage>
        <StateMatrix :cols="[...STATES]" :rows="ROWS" :col-width="250" :row-height="64" :pad="[24, 32]">
          <template #cell="{ row, col }">
            <StvLink
              v-if="row.link" :tone="row.tone" label="Case study" href="#"
              :class="{ 'st-hover': col === 'Hover', 'st-focus': col === 'Focus' }"
            />
            <StvLink v-else-if="col === 'Default'" :tone="row.tone" />
          </template>
        </StateMatrix>
      </DocPage>`,
  }),
}

/**
 * With a router (a stand-in for vue-router here): `to` links get the router's href and a plain click calls
 * `router.push` instead of loading a page; an anchor on the current route scrolls to it; a click with a modifier
 * key, a link with `target` or `download` and a plain `href` stay with the browser. The log shows every push.
 */
export const WithRouter: Story = {
  name: 'With a router',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvLink, StvButton, StvNavBar, StvPager, DocPage },
    setup() {
      const { log, currentRoute } = useFakeRouter('/page')
      return { log, currentRoute, navLinks }
    },
    template: `
      <div>
        <StvNavBar :links="navLinks.map((l) => ({ label: l.label, to: '/' + l.href }))" home-to="/" cv-to="/#cv"
          :languages="[{ code: 'EN', label: 'English', to: '/en/page' }, { code: 'DE', label: 'Deutsch', to: '/page' }]" locale="DE"
          :sticky="false" @switch="(code) => log.push('switch ' + code)" />
        <DocPage>
          <p class="text-mono-date">Route: <span id="router-route">{{ currentRoute.fullPath }}</span></p>
          <p style="display: flex; gap: 32px; flex-wrap: wrap; align-items: center">
            <StvLink id="to-route" to="/projects/todoz" symbol="+">Case study</StvLink>
            <StvLink id="to-anchor" to="#target" symbol="↓">Anchor</StvLink>
            <StvLink id="to-external" to="https://example.com/" symbol="↗" target="_blank" rel="noopener">External</StvLink>
            <StvLink id="plain-href" href="#plain" symbol="+">Plain href</StvLink>
            <StvButton id="btn-route" to="/#contact" icon="→" label="Contact" />
          </p>
          <StvPager id="pager-route" to="/projects/mino" title="Mino" index="05" />
          <pre id="router-log" class="text-mono-date">{{ log.join('\\n') }}</pre>
          <div style="height: 120vh" />
          <h2 id="target" class="text-heading-h3">Target</h2>
          <div style="height: 110vh" />
        </DocPage>
      </div>`,
  }),
}
