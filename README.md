<h1 align="center">■ SteviaSource UI</h1>

<p align="center">
  <b>The Vue 3 component library and Storybook behind the SteviaSource website.</b><br>
  Monospace, black on paper, built on a strict grid. Designed in FigCraft, built 1:1 in code.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5-42b883?style=flat-square&amp;logo=vuedotjs&amp;logoColor=white" alt="Vue 3.5">
  <img src="https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&amp;logo=typescript&amp;logoColor=white" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/Vite-8-646cff?style=flat-square&amp;logo=vite&amp;logoColor=white" alt="Vite 8">
  <img src="https://img.shields.io/badge/Storybook-11-ff4785?style=flat-square&amp;logo=storybook&amp;logoColor=white" alt="Storybook 11">
  <img src="https://img.shields.io/badge/status-prototype-0a0a0a?style=flat-square" alt="Status: prototype">
</p>

<p align="center">
  <img src="docs/readme/project-cards.png" alt="Three StvCards in a grid: normal, disabled with a Coming soon badge, and censored with redaction bars" width="820">
</p>

## Highlights

- **36 components** for a portfolio site, from `StvButton` to `StvCard`, `StvNavBar`, `StvCarousel`, the 3D `StvSTLViewer` and `StvPrintViewer` and page building blocks such as `StvSection`, `StvPageTitle` and `StvMediaBand`.
- **Design tokens as CSS variables** with the same names as the FigCraft variables (`--color-ink`, `--space-cell`, `--type-h3` …), plus 21 text-style classes.
- **Responsive by default.** Layout tokens switch at 768 px and display sizes scale fluidly. Nav and footer use container queries.
- **Accessible.** Visible focus rings on keyboard use only, real links and buttons, ARIA where it is needed, and support for reduced motion. Playwright scripts check all of this.
- **Motion that stays out of the way.** Short press and hover feedback, whole-card links, a nav panel reveal, a once-only scroll reveal (`vStvReveal`) and a greeting that changes its word (`StvAnimatedHeading`), all from shared motion tokens and off with reduced motion.
- **3D models.** `StvSTLViewer` shows an STL file on an ink stage with a toolbar and a caption row; `StvSTLCard` is the compact card; `StvSTLMedia` is a model turning slowly as a card's media (a picture: no controls, poster until it is drawn and under reduced motion). three.js loads lazily, only when a viewer comes into view.
- **Printed pieces.** `StvPrintViewer` shows a two-sided voucher or business card as an object to drag, turn over and swap, on the same stage. CSS 3D only, and the front shows without JavaScript.
- **Censored state.** A `StvCard` can show a project that isn't public yet, and its content never reaches the DOM.
- **Translatable.** Every built-in string is a prop with an English default.
- **Router-aware links.** A `to` prop on the link components is routed with vue-router when the app has it (no page reload) and is a plain link otherwise; vue-router stays optional.

## Components

| Group | Components |
| --- | --- |
| **Basics** | `StvButton` · `StvSlider` · `StvBadge` · `StvLink` · `StvBullet` · `StvBadgeList` · `StvStatus` · `StvDivider` · `StvAnimatedHeading` |
| **Layout** | `StvGrid` · `StvGridCell` · `StvHeader` · `StvSection` · `StvCtaCell` |
| **Page** | `StvNavBar` · `StvFooter` · `StvPager` · `StvSkipLink` · `StvBreadcrumb` · `StvPageTitle` |
| **Projects** | `StvCard` · `StvPhoneFrame` · `StvCarousel` · `StvTerminal` · `StvSTLViewer` · `StvSTLCard` · `StvSTLMedia` · `StvPrintViewer` · `StvMediaBand` · `StvProcess` · `StvProcessStep` |
| **CV** | `StvTimelineEntry` · `StvEducation` · `StvIconTile` · `StvComment` · `StvLabelValuePair` |

Each one has stories in Storybook: a playground, every state, a mobile view and docs with all props.

<table>
<tr>
<td width="50%"><img src="docs/readme/nav.png" alt="StvNavBar: desktop bar, mobile closed and mobile menu open"></td>
<td width="50%"><img src="docs/readme/buttons.png" alt="StvButton: primary, secondary and text variants in default, hover, focus and disabled, on paper and on ink"></td>
</tr>
<tr>
<td align="center"><sub><code>StvNavBar</code>: desktop and mobile menu</sub></td>
<td align="center"><sub><code>StvButton</code>: every variant and state, on paper and on ink</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/readme/stl-viewer.png" alt="StvSTLViewer: a 3D clip on an ink stage with a ground grid, toolbar bottom right and a caption row with file, bounding box and triangles"></td>
</tr>
<tr>
<td colspan="2" align="center"><sub><code>StvSTLViewer</code>: an STL file in 3D, with toolbar and caption row</sub></td>
</tr>
</table>

## Quick start

```sh
npm install
npm run storybook          # http://localhost:6006
npm run build              # type check + library build into dist/
```

Requires Node 22.18+ or 24.12+.

## Use it in an app

Build the library once, then add it to your project as a local dependency:

```sh
npm install "steviasource-ui@file:../steviasource-ui"
```

```ts
// main.ts
import 'steviasource-ui/styles.css' // fonts + tokens + text styles + components
```

```vue
<script setup lang="ts">
import { StvGrid, StvCard, StvBadge, StvHeader } from 'steviasource-ui'
</script>

<template>
  <StvHeader index="01" title="Projects" meta="Selected work · 2026" />
  <StvGrid :columns="3">
    <StvCard
      index="01" year="2026" title="Todoz"
      description="Tasks and shopping lists as Markdown in an Obsidian vault."
      link1-href="/projects/todoz" link2-href="https://github.com/SteviaSource/Todoz"
    >
      <template #tags><StvBadge label="Flutter" /><StvBadge label="Dart" /></template>
    </StvCard>
    <StvCard index="02" year="2026" title="Secret" description="…" censored />
  </StvGrid>
</template>
```

3D model (STL): three.js is a dependency of the library but is only loaded, as its own chunk, when a viewer comes near the viewport.

```vue
<StvSTLViewer src="/models/clip_v2.stl" v-model:mode="mode" :labels="{ reset: 'Ansicht zurücksetzen' }" locale="de-DE" />
<StvSTLCard src="/models/clip_v2.stl" title="Clip v2" viewer-href="/projects/clip#model" />
```

Turning model as card media: the still render is the poster (shown until the first frame, without WebGL and under reduced motion); the canvas lets clicks through to the card's link and is paused off-screen and in hidden tabs.

```vue
<StvCard index="06" title="Clip" link1="Case study" link1-to="/projects/clip">
  <template #media>
    <StvSTLMedia src="/models/clip_v2.stl" :poster="render960" :poster-width="960" :poster-height="576" alt="3D model of the clip" />
  </template>
</StvCard>
```

Printed piece: both sides as images in the piece's proportions, sizes in mm (pieces are shown to the same scale). Made for one or two pieces; one has no tabs. `frontAlt` / `backAlt` describe the sides, `facts` replaces the caption cells.

```vue
<StvPrintViewer
  v-model:active="active" v-model:side="side"
  :items="[
    { name: 'Voucher', front: '/print/voucher-front.png', back: '/print/voucher-back.png', width: 148, height: 105 },
    { name: 'Card', front: '/print/card-front.png', back: '/print/card-back.png', width: 85, height: 55 },
  ]"
/>
```

Scroll reveal: register the exported `vStvReveal` directive and use `v-stv-reveal` on an element, or `v-stv-reveal="':scope > *'"` to stagger its children. `<StvGrid reveal>` reveals a sheet's items (`stvSheetItems`: its cells, the cells of subgrid rows, media bands and carousels), and `StvSection` does it for its header and sheet.

Page building blocks:

```vue
<!-- A home section: container, header, sheet and reveal in one. tablet-columns: 768–1099 px. -->
<StvSection id="projects" index="01" title="Projects" meta="Selected work · 2026" :tablet-columns="2">
  <StvCard v-for="p in projects" :key="p.slug" v-bind="p" :link1-to="`/projects/${p.slug}`" />
  <!-- Last item: fills the rest of the last row, or a band when the cards fill theirs (the grid computes it). -->
  <StvCtaCell index="07" :title-lines="['More on', 'GitHub']" text="…" button-label="GitHub profile" href="https://github.com/SteviaSource" new-tab />
</StvSection>

<!-- A project page -->
<StvBreadcrumb to="/#projects" back-label="Back" position-label="Project" index="2" total="6" />
<StvPageTitle id="detail-title" title="Todoz" :tags="['Flutter', 'Dart']" kind="Android app" />
<StvGrid reveal>
  <StvMediaBand title="Pages" layout="pages" :images="pages" heading-id="band-title" />
  <StvGridCell :span="3"><StvProcess><StvProcessStep index="1" title="Listen" status="running" /></StvProcess></StvGridCell>
</StvGrid>
```

Router: `to` on `StvLink`, `StvButton`, `StvGridCell`, `StvPager`, `StvBreadcrumb`, `StvCtaCell`, `StvCard` (`link1To`), `StvFooter` (links, `topTo`) and `StvNavBar` (links, languages, `homeTo`, `cvTo`). `"/…"` is a route, `"#…"` an anchor on the current page (a click on a link to the page you are on scrolls to its anchor), anything else a plain link; modifier clicks, `target` and `download` stay with the browser. `StvNavBar` emits `switch(code, event)` before it routes a language. `useStvLink` / `useStvLinks` give your own links the same behaviour.

Animated heading: `StvAnimatedHeading` changes its word every `interval` ms (2800), for a greeting. Each new word rises letter by letter into its line (`--duration-word`, `--ease-out`, up to 100 ms stagger) while the old one slides up; every word sits in the same grid cell, so nothing shifts. Screen readers read `label` once (default: the first word + `suffix`); the words are aria-hidden. It starts after the page has loaded, pauses off-screen and in a hidden tab, and shows the first word still under reduced motion or with `paused`.

```vue
<StvAnimatedHeading :words="['Hallo', 'Hello', 'Hi', 'Gude', 'Moin']" suffix="," as="h2" />
```

Helpers in `styles.css`: `.stv-container` (page container with gutters), `.stv-color-ink | body | grey-700 | grey-500 | grey-300 | paper`, `.stv-visually-hidden`, `.stv-card-link`.

`steviasource-ui/tokens.css` and `steviasource-ui/fonts.css` are also exported on their own.

## Foundations

<img src="docs/readme/storybook.png" alt="Storybook showing the Foundations page with the colour palette" width="100%">

- **Colour:** ink `#0A0A0A` on paper and five greys. State colours are aliases of these.
- **Type:** Hack (mono) for headings and UI, Fira Sans for body text. Both are self-hosted woff2 (MIT/Bitstream Vera and SIL OFL 1.1).
- **Layout:** desktop and mobile values that switch at 768 px, and a 3-column grid with 2 px rules (1.5 px on mobile).
- **Motion:** tokens `--ease-out`, `--ease-in-out`, `--duration-press` 160ms, `--duration-hover` 150ms, `--duration-panel` 200ms, `--duration-reveal` 420ms, `--duration-word` 300ms, `--scale-press` 0.97, `--scale-press-card` 0.985. Opacity and transform only; colour changes stay instant. Stories Foundations → Motion and Scroll reveal; reasoning in `ANIMATION_AUDIT.md`.
- **Whole-card links:** `.stv-card-link` on a card and `.stv-card-link__target` on its one link make the whole card clickable, with one tab stop.
- **Classes:** components are prefixed `stv-` and not scoped, so a site can adjust them.

## Checks

Run these against a running Storybook. They use Playwright; set `CHROMIUM_PATH` to use a Chromium you already have.

| Script | Checks |
| --- | --- |
| `npm run check:keyboard` | Tab order, focus rings on Tab only, nav menu with Enter and Escape, scroll strip arrows |
| `npm run check:censored` | Censored cards leak no title, text, links or media into the DOM or the accessibility tree |
| `npm run check:motion` | Press scale, hover nudges, nav reveal, whole-card link, scroll reveal, reduced motion and touch; StvSTLMedia fade-in, turning, paused off-screen and in a hidden tab; StvAnimatedHeading word changes, no layout shift (every frame, CLS), stable accessible text, paused off-screen and in a hidden tab, still under reduced motion |
| `npm run check:stl` | STL viewer: lazy three.js, loaded / loading / error / no-WebGL states, keyboard and focus, reduced motion, touch (vertical swipe scrolls the page, horizontal orbits, pinch zooms); StvSTLMedia lazy loading, no layout shift, not interactive, poster on error / no WebGL / reduced motion; writes screenshots next to the FigCraft exports |
| `npm run check:print` | Print viewer: keyboard and focus, tooltips, drag, throw and click, tabs, auto-rotate, no frames while idle, fullscreen, v-model, reduced motion, touch (vertical swipe scrolls the page, horizontal turns) |
| `npm run check:router` | `to` links with a router (push, anchors, modifier clicks, nav `switch` before the route), StvCtaCell fill span and band, breadcrumb nudge and focus, skip link, media band ratio columns, process arrows |
| `npm run screenshots:v2` | "All states" of the V2 and building-block components at 1440 and 390 px, with an overflow check |
| `npm run screenshots` | Every story at 1440 and 390 px |
