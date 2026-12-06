import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvAnimatedHeading from '../src/components/StvAnimatedHeading.vue'
import DocPage from './support/DocPage.vue'

const meta = {
  title: 'Components/StvAnimatedHeading',
  component: StvAnimatedHeading,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A heading whose word changes every few seconds, for a greeting: HALLO, → HELLO, → HI, → GUDE, → MOIN, (Heading/H3, like the hero\'s greeting). Decorative motion that a visitor sees once per visit, so it may delight; it never carries information.\n\n' +
          '**Motion.** The new word rises letter by letter into a clipped line box (`transform` + `opacity`, `--duration-word` 300 ms, `--ease-out`, letter delays 0, 30, 54, 72, 86, 100 ms, then 100), while the old word slides up and fades at once, the same way. A change takes at most 400 ms; each word stays `interval` (2800 ms).\n\n' +
          '**No layout shift.** Every word sits in the same grid cell, so the heading always has the size of the widest word and the text below never moves.\n\n' +
          '**Accessibility.** Screen readers read `label` (default: the first word + `suffix`) once; the changing words are `aria-hidden`, and nothing is live, so nothing is announced on a change.\n\n' +
          '**When it moves.** The first change comes `interval` ms after the page has loaded (after the scroll reveal). It pauses while the heading is off-screen and while the tab is hidden, and holds the word a full `interval` when it comes back. Under `prefers-reduced-motion`, with `paused` and with one word, only the first word shows.',
      },
    },
  },
  argTypes: {
    words: { control: 'object' },
    suffix: { control: 'text' },
    as: { control: 'inline-radio', options: ['h1', 'h2', 'h3', 'h4'] },
    interval: { control: { type: 'number', min: 600, step: 100 } },
    label: { control: 'text' },
    paused: { control: 'boolean' },
  },
  args: { words: ['Hallo', 'Hello', 'Hi', 'Gude', 'Moin'], suffix: ',', as: 'h2', interval: 2800, paused: false },
  render: (args) => ({
    components: { StvAnimatedHeading, DocPage },
    setup: () => ({ args }),
    template: `
      <DocPage>
        <div class="ah-demo">
          <StvAnimatedHeading v-bind="args" class="ah-demo__heading" />
          <p class="ah-demo__text text-body-l stv-color-body">The text below the greeting stays where it is while the word changes.</p>
        </div>
      </DocPage>`,
  }),
} satisfies Meta<typeof StvAnimatedHeading>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** English page: the same words, starting with its own greeting. */
export const English: Story = {
  name: 'English start',
  args: { words: ['Hello', 'Hallo', 'Hi', 'Gude', 'Moin'] },
}

/**
 * What prefers-reduced-motion shows: the first word, still. Here with `paused`; the real media query does the same
 * (try it with the OS setting or the browser's rendering emulation).
 */
export const ReducedMotion: Story = {
  name: 'Reduced motion',
  args: { paused: true },
}

/** Phone (Mobile 390): Heading/H3 at its mobile size (22 px). */
export const Mobile: Story = {
  name: 'Mobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}
