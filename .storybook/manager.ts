import { addons } from 'storybook/manager-api'
import { brandTheme } from './theme'

addons.setConfig({
  theme: brandTheme,
  panelPosition: 'bottom',
  layoutCustomisations: {
    // The Foundations boards, the "All states" matrices and the StvCard row have no controls:
    // show them without the addon panel, so they get the full canvas height instead of being cut in half.
    showPanel(state, defaultValue) {
      const id = state.storyId ?? ''
      if (state.viewMode === 'story' && (id.startsWith('foundations--') || id.endsWith('--all-states') || id === 'components-stvcard--row')) return false
      return defaultValue
    },
  },
})
