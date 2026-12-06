import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

const src = (p: string) => fileURLToPath(new URL(`./src/${p}`, import.meta.url))
const require = createRequire(import.meta.url)

/**
 * Library mode inlines every CSS asset as base64, which would put the fonts into styles.css.
 * Instead this plugin ships them as files:
 *   dist/fonts/*.woff2, dist/fonts.css (the @font-face rules of src/styles/fonts.css),
 *   dist/tokens.css (tokens alone), and puts `@import "./fonts.css"` at the top of dist/styles.css.
 */
function libAssets(): Plugin {
  return {
    name: 'steviasource-lib-assets',
    apply: 'build',
    generateBundle() {
      let fontsCss = readFileSync(src('styles/fonts.css'), 'utf8')
      fontsCss = fontsCss.replace(/url\('([^']+\.woff2)'\)/g, (_m, ref: string) => {
        const file = ref.startsWith('../') ? src(ref.slice(3)) : require.resolve(ref)
        const name = basename(file)
        this.emitFile({ type: 'asset', fileName: `fonts/${name}`, source: readFileSync(file) })
        return `url('./fonts/${name}')`
      })
      this.emitFile({ type: 'asset', fileName: 'fonts.css', source: fontsCss })
      this.emitFile({ type: 'asset', fileName: 'tokens.css', source: readFileSync(src('styles/tokens.css'), 'utf8') })
      this.emitFile({ type: 'asset', fileName: 'fonts/HACK-LICENSE.md', source: readFileSync(src('fonts/HACK-LICENSE.md')) })
      this.emitFile({
        type: 'asset',
        fileName: 'fonts/FIRA-SANS-LICENSE.txt',
        source: readFileSync(require.resolve('@fontsource/fira-sans/LICENSE')),
      })
    },
    // The CSS bundle is written by Vite's own plugin after generateBundle, so patch the file on disk.
    writeBundle(options) {
      const file = join(options.dir ?? 'dist', 'styles.css')
      const css = readFileSync(file, 'utf8')
      if (!css.startsWith('@import')) writeFileSync(file, `@import "./fonts.css";\n${css}`)
    },
  }
}

export default defineConfig({
  plugins: [vue(), libAssets()],
  build: {
    lib: {
      entry: src('index.ts'),
      formats: ['es'],
      fileName: 'steviasource-ui',
      cssFileName: 'styles',
    },
    rolldownOptions: {
      // three stays a dependency of the app: its bundler puts it, with src/stl/scene.ts, into the lazy viewer chunk.
      external: ['vue', /^three(\/|$)/],
    },
    sourcemap: true,
  },
})
