import type { Preview } from '@storybook/vue3-vite'
import '../src/styles/index.css'
import './preview.css'
import { docsTheme } from './theme'

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true, sort: 'requiredFirst' },
    docs: { theme: docsTheme },
    backgrounds: {
      options: {
        paper: { name: 'Paper', value: '#FFFFFF' },
        ink: { name: 'Ink', value: '#0A0A0A' },
      },
    },
    viewport: {
      options: {
        mobile390: { name: 'Mobile 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        tablet768: { name: 'Breakpoint 768', styles: { width: '768px', height: '1024px' }, type: 'tablet' },
        desktop1440: { name: 'Desktop 1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
      },
    },
    options: {
      storySort: { order: ['Foundations', ['Overview', 'Colour', 'Type', 'Space & layout', 'Shape & states', 'Grid'], 'Components'] },
    },
  },
  initialGlobals: {
    backgrounds: { value: 'paper' },
  },
}
export default preview
