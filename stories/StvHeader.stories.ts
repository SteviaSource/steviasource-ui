import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvHeader from '../src/components/StvHeader.vue'
import DocPage from './support/DocPage.vue'

const meta = {
  title: 'Components/StvHeader',
  component: StvHeader,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Opens every page section: ( index ) and title on the left, an optional meta line on the right. Desktop is one row; below 768 px the title moves under index and meta (switch to the "Mobile 390" viewport) and `metaMobile`, when set, replaces `meta`. `id` goes on the heading, so the section can use `aria-labelledby`. Not interactive.',
      },
    },
  },
  argTypes: {
    index: { control: 'text' },
    title: { control: 'text' },
    meta: { control: 'text' },
    metaMobile: { control: 'text' },
    id: { control: 'text' },
    as: { control: 'inline-radio', options: ['h1', 'h2', 'h3', 'h4'] },
  },
  args: { index: '01', title: 'Projects', meta: 'Selected work · 2026', metaMobile: '2026', id: 'projects-title', as: 'h2' },
  render: (args) => ({
    components: { StvHeader, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvHeader v-bind="args" /></DocPage>',
  }),
} satisfies Meta<typeof StvHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const WithoutMeta: Story = { name: 'Without meta', args: { index: 2, title: 'Experience', meta: '', metaMobile: '' } }

/** The mobile variant: index and the short meta above, title below. */
export const Mobile: Story = {
  name: 'Mobile · metaMobile',
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}

/** Both variants of the design: at 1440 the desktop row, at 390 the mobile stack (Projects shows its metaMobile "2026"). */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvHeader, DocPage },
    template: `
      <DocPage>
        <StvHeader index="01" title="Projects" meta="Selected work · 2026" meta-mobile="2026" id="projects-title" />
        <StvHeader index="02" title="Experience" meta="2018 — 2026" />
        <StvHeader index="03" title="About" />
      </DocPage>`,
  }),
}
