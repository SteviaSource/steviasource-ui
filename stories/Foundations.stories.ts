import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DocPage from './support/DocPage.vue'
import FoundationColour from './foundations/FoundationColour.vue'
import FoundationType from './foundations/FoundationType.vue'
import FoundationSpace from './foundations/FoundationSpace.vue'
import FoundationShape from './foundations/FoundationShape.vue'
import FoundationGrid from './foundations/FoundationGrid.vue'
import FoundationMotion from './foundations/FoundationMotion.vue'
import StvHeader from '../src/components/StvHeader.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvGridCell from '../src/components/StvGridCell.vue'
import StvCard from '../src/components/StvCard.vue'
import StvBadge from '../src/components/StvBadge.vue'
import MediaPlaceholder from './support/MediaPlaceholder.vue'
import { vStvReveal } from '../src/reveal'
import './foundations/foundations.css'

const meta = {
  title: 'Foundations',
  parameters: { controls: { disable: true }, actions: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const page = (component: object): Story => ({
  render: () => ({ components: { DocPage, Section: component }, template: '<DocPage><Section /></DocPage>' }),
})

/** All five Foundations sections on one page, like the FigCraft "Foundations" board. */
export const Overview: Story = {
  render: () => ({
    components: { DocPage, FoundationColour, FoundationType, FoundationSpace, FoundationShape, FoundationGrid },
    template: `
      <DocPage>
        <header class="fd-board-head">
          <div class="fd-kicker">
            <span class="fd-wordmark text-heading-cell">SteviaSource · design system</span>
            <span class="text-ui-nav fd-grey">Foundations · V1</span>
          </div>
          <h1 class="text-display-name fd-h">Foundations</h1>
          <p class="text-body-l fd-intro">
            Colour, space, shape and type of SteviaSource, taken from the Final CV (Mono Grid). Every value is a CSS
            custom property or a text-style class with its FigCraft name; Layout values switch between Desktop and
            Mobile below 768 px.
          </p>
        </header>
        <FoundationColour /><FoundationType /><FoundationSpace /><FoundationShape /><FoundationGrid />
      </DocPage>`,
  }),
}
export const Colour = page(FoundationColour)
export const Type = page(FoundationType)
export const SpaceAndLayout: Story = { ...page(FoundationSpace), name: 'Space & layout' }
export const ShapeAndStates: Story = { ...page(FoundationShape), name: 'Shape & states' }
export const Grid = page(FoundationGrid)
/** Motion tokens and the press / hover feedback they drive (added in the animation pass). */
export const Motion = page(FoundationMotion)

/**
 * Scroll reveal (`vStvReveal`): scroll down. Section headers rise in first, then the cells of the sheet below as one
 * short wave; the grid lines never move. Runs once; content already on screen, after an anchor jump, with reduced
 * motion or without JavaScript is never hidden. The cards use `v-stv-reveal.inner="':scope > *'"`, the cells StvGrid's
 * `reveal` (the same with `stvSheetItems`).
 */
export const ScrollReveal: Story = {
  name: 'Scroll reveal',
  render: () => ({
    components: { DocPage, StvHeader, StvGrid, StvGridCell, StvCard, StvBadge, MediaPlaceholder },
    directives: { stvReveal: vStvReveal },
    setup: () => ({
      sections: [
        { index: '01', title: 'Projects', meta: 'Cards' },
        { index: '02', title: 'About', meta: 'Cells' },
        { index: '03', title: 'Experience', meta: 'Cells' },
      ],
    }),
    template: `
      <DocPage>
        <div style="min-height: 110vh; display: flex; flex-direction: column; gap: 16px">
          <h1 class="text-display-section fd-h">Scroll reveal</h1>
          <p class="text-body-l fd-intro">Scroll down. Everything on this first screen is already here and never waits.</p>
        </div>
        <section v-for="s in sections" :key="s.index" style="margin-bottom: 120px">
          <div v-stv-reveal><StvHeader :index="s.index" :title="s.title" :meta="s.meta" /></div>
          <StvGrid v-if="s.meta === 'Cards'" v-stv-reveal.inner="':scope > *'" :columns="3">
            <StvCard v-for="n in 3" :key="n" :index="'0' + n" year="2026" :title="'Project ' + n"
              description="A short description of the project, two lines on desktop." link1-href="#case" link2-href="https://github.com/">
              <template #media><MediaPlaceholder label="Media" /></template>
              <template #tags><StvBadge label="Vue" /><StvBadge label="TypeScript" /></template>
            </StvCard>
          </StvGrid>
          <StvGrid v-else reveal :columns="3">
            <StvGridCell v-for="n in 6" :key="n" pad="lg">
              <p class="text-mono-date fd-grey">0{{ n }}</p>
              <h3 class="text-heading-h3 fd-h">Cell {{ n }}</h3>
              <p class="text-body-m">Content arrives; the cell and its lines are already there.</p>
            </StvGridCell>
          </StvGrid>
        </section>
      </DocPage>`,
  }),
}
