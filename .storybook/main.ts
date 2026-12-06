import type { StorybookConfig } from '@storybook/vue3-vite'

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', 'storybook-addon-pseudo-states'],
  framework: { name: '@storybook/vue3-vite', options: {} },
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // No onboarding "Get started" checklist (sidebar widget and menu entry).
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  // Brand fonts for the manager UI (manager-head.html); the preview loads them through src/styles.
  staticDirs: [
    { from: '../src/fonts', to: '/brand-fonts/hack' },
    { from: '../node_modules/@fontsource/fira-sans/files', to: '/brand-fonts/fira-sans' },
    // Sample STL files for the StvSTLViewer stories.
    { from: '../stories/static', to: '/stl' },
  ],
  async viteFinal(config) {
    // The library build (vite.config.ts) is not wanted inside Storybook.
    if (config.build) {
      delete config.build.lib
      config.build.sourcemap = false
    }
    config.plugins = (config.plugins ?? []).flat().filter(
      (p) => !(p && typeof p === 'object' && 'name' in p && p.name === 'steviasource-lib-assets'),
    )
    return config
  },
}
export default config
