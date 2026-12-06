import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref, watch } from 'vue'
import StvNavBar from '../src/components/StvNavBar.vue'
import StvHeader from '../src/components/StvHeader.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'
import { navLinks } from './support/demo'

const meta = {
  title: 'Components/StvNavBar',
  component: StvNavBar,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Sticky top bar on every page: wordmark, numbered section links, EN / DE and Download CV (Button S). Below 1024 px the links fold into **Menu ( + )**, a disclosure button (`aria-expanded`, `aria-controls`) that opens a full-width panel with H3 links, the language switch and a full-width Button L. The panel closes on Escape (focus returns to the toggle), on a click on one of its links (after a language link focus also returns to the toggle) and on hash / history changes; `navigate` and `switch` are emitted for the router and the language. The breakpoint is a container query on the bar\'s own width, which on a page is the viewport; `layout` (auto · desktop · mobile) forces one variant, e.g. in previews narrower than the page. The examples here force it, so the desktop bar keeps its layout and scrolls sideways when the canvas is narrower than 1024 px. For the German site, `menuLabel` (\"Menü\") and `languageLabel` (\"Sprache\", the aria-label of the language switch) translate the two built-in strings; the defaults are English. Router: give the links, languages, `homeTo` and `cvTo` a `to` instead of an `href` and they are routed with vue-router when the app has it; `switch` is emitted before the route changes, with the click.',
      },
    },
  },
  argTypes: {
    wordmark: { control: 'text' },
    homeHref: { control: 'text' },
    locale: { control: 'inline-radio', options: ['EN', 'DE'] },
    cvLabel: { control: 'text' },
    cvHref: { control: 'text' },
    cvIcon: { control: 'inline-radio', options: ['↓', '↗', '→', null] },
    label: { control: 'text' },
    sticky: { control: 'boolean' },
    layout: { control: 'inline-radio', options: ['auto', 'desktop', 'mobile'] },
    open: { control: 'boolean' },
    links: { control: 'object' },
    languages: { control: 'object' },
    menuLabel: { control: 'text' },
    languageLabel: { control: 'text' },
  },
  args: {
    links: navLinks,
    wordmark: 'SteviaSource',
    homeHref: '#top',
    languages: [
      { code: 'EN', label: 'English', href: '#en' },
      { code: 'DE', label: 'Deutsch (coming soon)', href: null },
    ],
    locale: 'EN',
    cvLabel: 'Download CV',
    cvHref: '#cv',
    cvIcon: '↓',
    label: 'Main',
    sticky: true,
    layout: 'desktop',
    open: false,
    menuLabel: 'Menu',
    languageLabel: 'Language',
  },
  render: (args) => ({
    components: { StvNavBar, StvHeader, StvGrid, StvGridCell, DocPage },
    setup: () => {
      const open = ref(args.open)
      watch(() => args.open, (v) => (open.value = v))
      return { args, open }
    },
    template: `
      <div>
        <div :class="{ 'demo-nav-scroll': args.layout === 'desktop' }"><StvNavBar v-bind="args" v-model:open="open" /></div>
        <DocPage>
          <StvHeader id="projects" index="01" title="Projects" meta="Selected work · 2026" />
          <StvGrid :columns="3">
            <StvGridCell v-for="n in 6" :key="n"><p class="text-body-m" style="margin:0; height: 160px">Page content {{ n }}</p></StvGridCell>
          </StvGrid>
        </DocPage>
      </div>`,
  }),
} satisfies Meta<typeof StvNavBar>

export default meta
type Story = StoryObj<typeof meta>

/** Forced desktop bar (scrolls sideways in a narrow canvas); set layout to auto to see the 1024 px switch. */
export const Playground: Story = {}

/** Forced mobile bar; open the menu with the toggle. */
export const Mobile: Story = { args: { layout: 'mobile' } }

/** The open menu on a phone (Mobile 390 viewport, layout auto). Escape or a link closes it. */
export const MenuOpen: Story = {
  name: 'Menu open · mobile',
  args: { open: true, layout: 'auto' },
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** German site: `menuLabel="Menü"`, `languageLabel="Sprache"`, German links and CV label, DE current; the menu is open (forced mobile layout, so it shows at any canvas width). A click on EN emits switch and closes the menu. */
export const GermanLabels: Story = {
  name: 'German labels',
  args: {
    links: [
      { label: 'Projekte', href: '#projects' },
      { label: 'Über mich', href: '#about' },
      { label: 'Erfahrung', href: '#experience' },
      { label: 'Kontakt', href: '#contact' },
    ],
    languages: [
      { code: 'EN', label: 'English', href: '#en' },
      { code: 'DE', label: 'Deutsch', href: '#de' },
    ],
    locale: 'DE',
    label: 'Hauptmenü',
    cvLabel: 'Lebenslauf',
    menuLabel: 'Menü',
    languageLabel: 'Sprache',
    layout: 'mobile',
    open: true,
  },
}

/** The three variants of the design, forced with `layout`: Desktop (scrolls sideways below 1024 px), Mobile closed, Mobile open (390 px frames, not sticky). */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvNavBar, DocPage, VariantFrame },
    setup: () => ({ navLinks, languages: [{ code: 'EN', label: 'English', href: '#en' }, { code: 'DE', label: 'Deutsch (coming soon)', href: null }] }),
    template: `
      <DocPage>
        <VariantFrame label="Breakpoint Desktop · Menu closed" tone="grey">
          <div class="vf-pad demo-nav-scroll"><StvNavBar layout="desktop" :links="navLinks" :languages="languages" cv-href="#cv" home-href="#top" :sticky="false" /></div>
        </VariantFrame>
        <div class="vf-row">
          <VariantFrame label="Breakpoint Mobile · Menu closed" tone="grey" :width="438">
            <div class="vf-pad"><StvNavBar layout="mobile" :links="navLinks" :languages="languages" cv-href="#cv" home-href="#top" :sticky="false" /></div>
          </VariantFrame>
          <VariantFrame label="Breakpoint Mobile · Menu open" tone="grey" :width="438" :min-height="520">
            <div class="vf-pad"><StvNavBar :links="navLinks" :languages="languages" cv-href="#cv" home-href="#top" layout="mobile" :sticky="false" :open="true" /></div>
          </VariantFrame>
        </div>
      </DocPage>`,
  }),
}
