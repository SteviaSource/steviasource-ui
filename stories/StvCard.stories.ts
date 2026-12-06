import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvCard from '../src/components/StvCard.vue'
import StvGrid from '../src/components/StvGrid.vue'
import StvBadge from '../src/components/StvBadge.vue'
import DocPage from './support/DocPage.vue'
import MediaPlaceholder from './support/MediaPlaceholder.vue'

const meta = {
  title: 'Components/StvCard',
  component: StvCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One project tile in a StvGrid: a StvGridCell (pad none) with media on ink (260 px, 220 on mobile), index and year, title, description, tags and the links pinned to the bottom, so the cards of a row line up. `disabled` marks a project that is not ready yet: no links, no hover, nothing focusable (`aria-disabled` on the article), dimmed media, disabled colours and the `disabledText` ("Coming soon") in place of the links and as a pill on the media. `censored` marks a project that can\'t be shown yet and implies `disabled`: the media is solid ink with the same "Coming soon" badge (the media slot is not rendered), index, year, title and description become square ink redaction bars, the tags stay readable and the links row shows "Coming soon ( ○ )". The real title, description, index, year, media and link targets are not rendered at all, so they are neither in the DOM nor in the accessibility tree; the article gets `censoredLabel` as its aria-label (default \"Project in progress, coming soon\"; German \"Projekt in Arbeit, demnächst verfügbar\"), the redaction bars are aria-hidden and the tags are read as usual. With links, the whole card opens the first link (the case study; the second if there is no first): a stretched-link overlay (`.stv-card-link`), so a click, middle click or long press anywhere on the card follows the real `<a>`, the link stays the only tab stop with its own focus ring, and the second link works on its own above the overlay. Hover (fine pointers) and keyboard focus wash the card, a press scales it to `--scale-press-card` (0.985, not with reduced motion). Disabled and censored cards never get the overlay. The second link opens in a new tab; `newTabLabel` is its screen-reader text (default \"(opens in a new tab)\"; German \"(öffnet in neuem Tab)\"). `link1To` (instead of `link1Href`) routes the case-study link with vue-router when the app has it.',
      },
    },
  },
  argTypes: {
    index: { control: 'text' },
    year: { control: 'text' },
    title: { control: 'text' },
    description: { control: 'text' },
    link1: { control: 'text' },
    link1Href: { control: 'text' },
    link2: { control: 'text' },
    link2Href: { control: 'text' },
    disabled: { control: 'boolean' },
    disabledText: { control: 'text' },
    censored: { control: 'boolean' },
    censoredLabel: { control: 'text' },
    newTabLabel: { control: 'text' },
  },
  args: {
    index: '01',
    year: '2026',
    title: 'Todoz',
    description: 'Flutter app for to-do and shopping lists: tasks by list, a shopping list grouped by aisle and a catalogue of saved items.',
    link1: 'Case study',
    link1Href: '#case-study',
    link2: 'Code',
    link2Href: 'https://github.com/',
    disabled: false,
    disabledText: 'Coming soon',
    censored: false,
    censoredLabel: 'Project in progress, coming soon',
    newTabLabel: '(opens in a new tab)',
  },
  render: (args) => ({
    components: { StvCard, StvGrid, StvBadge, DocPage, MediaPlaceholder },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <StvGrid :columns="1" class="demo-one-column">
          <StvCard v-bind="args">
            <template #media><MediaPlaceholder label="App screens" /></template>
            <template #tags><StvBadge label="Flutter" /><StvBadge label="Dart" /></template>
          </StvCard>
        </StvGrid>
      </DocPage>`,
  }),
} satisfies Meta<typeof StvCard>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** Not ready yet: "Coming soon" in place of the links and on the media; nothing to click or tab to. */
export const Disabled: Story = {
  args: { index: '03', title: 'Mino Agent', description: 'An agent that turns design files into app screens.', disabled: true },
}

/** A long disabledText wraps inside the card (pill and links row). */
export const DisabledLongText: Story = {
  name: 'Disabled · long text',
  args: {
    index: '04',
    title: 'Factorio Docker',
    description: 'Dedicated server image with backups and mod sync.',
    disabled: true,
    disabledText: 'Case study and code follow after the client review in spring',
  },
}

/** Can't be shown yet: redaction bars instead of the content, only the tags stay. Title, description, media and links are not rendered. */
export const Censored: Story = {
  args: {
    index: '05',
    title: 'Secret Client App',
    description: 'Confidential project for a client, details under NDA until the launch.',
    link1Href: '#secret-case-study',
    link2Href: 'https://github.com/secret-client-app',
    censored: true,
  },
}

/** Censored on a phone (Mobile 390 viewport): 220 px media, 20 px cell padding. */
export const CensoredMobile: Story = {
  ...Censored,
  name: 'Censored · mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** Normal, disabled and censored in one sheet row: they stretch to the tallest, links and the "Coming soon" rows line up at the bottom. */
export const Row: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvCard, StvGrid, StvBadge, DocPage, MediaPlaceholder },
    template: `
      <DocPage>
        <StvGrid :columns="3">
          <StvCard
            index="01" year="2026" title="Todoz"
            description="Flutter app for to-do and shopping lists: tasks by list, a shopping list grouped by aisle, a catalogue of saved items and sync between devices, from the design file to the release."
            link1-href="#todoz" link2-href="https://github.com/"
          >
            <template #media><MediaPlaceholder label="App screens" /></template>
            <template #tags><StvBadge label="Flutter" /><StvBadge label="Dart" /><StvBadge label="FigCraft" /></template>
          </StvCard>
          <StvCard
            index="03" year="2026" title="Mino Agent"
            description="An agent that turns design files into app screens."
            disabled
          >
            <template #media><MediaPlaceholder label="Diagram" /></template>
            <template #tags><StvBadge label="Python" /><StvBadge label="LLM" /></template>
          </StvCard>
          <StvCard
            index="05" year="2026" title="Secret Client App"
            description="Confidential project for a client, details under NDA until the launch."
            link1-href="#secret-case-study"
            censored
          >
            <template #media><MediaPlaceholder label="Secret screens" /></template>
            <template #tags><StvBadge label="Flutter" /><StvBadge label="Firebase" /><StvBadge label="Firestore" /></template>
          </StvCard>
        </StvGrid>
      </DocPage>`,
  }),
}
