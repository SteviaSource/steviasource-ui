import type { Meta, StoryObj } from '@storybook/vue3-vite'
import StvPageTitle from '../src/components/StvPageTitle.vue'
import DocPage from './support/DocPage.vue'
import VariantFrame from './support/VariantFrame.vue'

const meta = {
  title: 'Components/StvPageTitle',
  component: StvPageTitle,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The header of a project page: the name in Display/Name (136 px at 1440), shrunk to the container width when it is long. It is sized by its number of characters (Hack glyphs are 0.602 em wide), so a long name always fits on one line. Below it the tags (StvBadgeList) on the left and the kind of project (Display/Section) on the right; they wrap under each other when they meet, and below 768 px the kind comes first. `lines` breaks the name into lines: below 768 px only (`linesAt: "mobile"`, the name then takes Display/Section) or on every width (`"always"`, sized by its longest line). `kindOnMobile: false` leaves the kind out below 768 px. Not interactive.',
      },
    },
  },
  argTypes: {
    title: { control: 'text' },
    lines: { control: 'object' },
    linesAt: { control: 'inline-radio', options: ['mobile', 'always'] },
    id: { control: 'text' },
    as: { control: 'inline-radio', options: ['h1', 'h2'] },
    tags: { control: 'object' },
    tagsLabel: { control: 'text' },
    kind: { control: 'text' },
    kindOnMobile: { control: 'boolean' },
  },
  args: { title: 'Todoz', tags: ['Flutter', 'Dart', 'Markdown', 'Material 3'], kind: 'Android app', id: 'detail-title', linesAt: 'mobile', kindOnMobile: true },
  render: (args) => ({
    components: { StvPageTitle, DocPage },
    setup: () => ({ args }),
    template: '<DocPage><StvPageTitle v-bind="args" /></DocPage>',
  }),
} satisfies Meta<typeof StvPageTitle>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

/** A short name, a long one shrunk to fit, lines below 768 px and lines everywhere. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  render: () => ({
    components: { StvPageTitle, DocPage, VariantFrame },
    template: `
      <DocPage>
        <VariantFrame label="Short name"><StvPageTitle title="Mino" :tags="['Python', 'Flutter', 'OpenCV']" kind="Robot face" /></VariantFrame>
        <VariantFrame label="Long name, shrunk by its characters"><StvPageTitle title="Helmet Visor Clip" :tags="['3D printing', 'SolidCraft', 'STL']" kind="3D print" /></VariantFrame>
        <VariantFrame label="Lines below 768 px, no kind on mobile"><StvPageTitle :lines="['SteviaSource', 'UI']" :tags="['Vue 3.5', 'TypeScript', 'Storybook']" kind="Design system" :kind-on-mobile="false" /></VariantFrame>
        <VariantFrame label="Lines on every width"><StvPageTitle :lines="['Der', 'Zeitungsjunge']" lines-at="always" :tags="['Python', 'Electron']" kind="Newspaper" :kind-on-mobile="false" /></VariantFrame>
        <VariantFrame label="Name only"><StvPageTitle title="Todoz" /></VariantFrame>
      </DocPage>`,
  }),
}

/** Below 768 px: tags under the kind; a name in lines takes Display/Section. */
export const Mobile: Story = {
  name: 'Mobile · lines',
  args: { title: undefined, lines: ['SteviaSource', 'UI'], kind: 'Design system', kindOnMobile: false },
  globals: { viewport: { value: 'mobile390', isRotated: false } },
}
