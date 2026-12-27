# Animation audit · SteviaSource UI

Two passes: **pass 1** (sections 1–7: tokens, press, nudges, nav panel) and **pass 2** (section 8: whole-card links,
scroll reveal, hover gating, website). Where pass 2 changed a pass-1 decision, the row says so.

Motion pass over the whole library (19 components, Storybook stories), following Emil Kowalski's skills
`find-animation-opportunities`, `improve-animations`, `review-animations`, `remove-animations`, `animate`,
`choreograph`, `emil-design-eng` and `animation-performance`.

**Ground rules for this pass**

- The visual design stays exactly as it is (it mirrors the CV). Every component at rest is pixel-identical to the
  base branch: 63 stories × 1440 / 390 px = 126 screenshots compared, 0 differing pixels.
- The product is a crisp, brutalist personal site and design system: ink / paper, square cells, mono type. That
  personality earns *less* motion, not more. Most candidates were rejected (see "Left still").
- CSS only. No animation library was added (no new dependency); all motion is CSS transitions plus one
  `@starting-style` entrance.
- Only `transform` and `clip-path` animate (composite / sanctioned properties). Nothing animates layout.
- Every transform sits inside `@media (prefers-reduced-motion: no-preference)`; hover motion sits inside
  `@media (hover: hover) and (pointer: fine)`.

## 1. Recon (before)

| Where | What it did | Problems found |
| --- | --- | --- |
| `StvButton.vue` text variant, arrow | `translateX(4px)` on hover, `transition: transform 0.12s ease-out`, reduced-motion gated | Built-in `ease-out` is too weak; hard-coded value, no token; hover motion not gated to fine pointers (a tap on touch left the arrow stuck 4 px over) |
| `StvPager.vue`, arrow | `translateX(6px)` on hover, `transition: transform 0.15s ease-out`, reduced-motion gated | Same three problems; 150 ms vs 120 ms for the same gesture (no shared timing) |
| Everything else | No motion. All hover / selected / focus changes are instant colour swaps | — |

There were no motion tokens, no `transition: all`, no keyframes, no `scale(0)`, no `ease-in`, no infinite loops,
no JS animation. Nothing to remove (see section 4).

## 2. Motion tokens (new, `src/styles/tokens.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Everything that enters or responds |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | On-screen movement (reserved; nothing uses it yet) |
| `--duration-press` | `160ms` | Press feedback |
| `--duration-hover` | `150ms` | Hover nudges (arrows) |
| `--duration-panel` | `200ms` | Nav menu panel reveal |
| `--scale-press` | `0.97` | Pressed size |

They are not FigCraft variables (the design file has no motion collection); the comment in `tokens.css` says so.
They ship in `dist/tokens.css` and `dist/styles.css` like the other tokens, and are documented in the new
Storybook story **Foundations → Motion** (token table, rules, a live press / hover demo).

## 3. Changed and added

| # | Location | Before | After | Purpose · frequency |
| --- | --- | --- | --- | --- |
| 1 | `StvButton.vue` primary + secondary | No press state | `:active` → `transform: scale(var(--scale-press))` (0.97), `transition: transform var(--duration-press) var(--ease-out)` (160 ms). Not on disabled buttons. Reduced motion: no scale | Feedback · tens/day. The interface answers the click before the page does |
| 2 | `StvBadge.vue` interactive (filter toggle) | No press state | Same press: 0.97, 160 ms, `--ease-out`. The selected fill still switches instantly. Plain (non-interactive) tags never move | Feedback · tens/day |
| 3 | `StvButton.vue` text variant, arrow | `0.12s ease-out`, ungated hover | `transition: transform var(--duration-hover) var(--ease-out)` (150 ms, strong curve); the 4 px nudge only under `(hover: hover) and (pointer: fine)` | State indication (the link goes somewhere) · tens/day, kept tiny |
| 4 | `StvPager.vue`, arrow | `0.15s ease-out`, ungated hover | Same tokens as #3; 6 px nudge only on fine pointers | State indication · occasional |
| 5 | `StvNavBar.vue` mobile menu panel (< 1024 px) | Appeared instantly (`v-show`) | Unrolls out of the bar: `@starting-style { clip-path: inset(0 0 100% 0) }` → `clip-path: inset(0)`, `transition: clip-path var(--duration-panel) var(--ease-out)` (200 ms). Closes **instantly**. Reduced motion: opacity 0 → 1, 200 ms, no reveal | Spatial consistency (the menu comes out of the bar it belongs to) + preventing a jarring change · occasional |

Notes on #5, the only entrance in the library:

- **Why clip-path and not a fade / slide.** A first version faded in with an 8 px drop. Played at 5× it showed
  page text through the half-transparent links (a double exposure on a sheet that is meant to be opaque paper). The
  clip-path reveal keeps the panel opaque the whole time and its leading edge travels out of the bar's bottom
  line, which is the "origin" for a full-width disclosure. `clip-path` is the sanctioned exception to
  transform / opacity; the panel is small (≈ 15 nodes), so the paint cost is negligible.
- **`inset(0)` at rest, not `none`.** `none` does not interpolate with `inset()`, so the transition would snap.
  `inset(0)` clips nothing here: no content and no focus ring reaches the panel's edge (pixel comparison above
  includes the open-menu stories).
- **No JS, no `<Transition>` wrapper.** `v-show` flips `display`, and `@starting-style` gives the first frame.
  Browsers without `@starting-style` just show the panel instantly, as before.
- **Instant exit, deliberately asymmetric.** Closing happens on Escape, a link click, a language switch or a hash
  change: the user has already decided, and the focus has to land on the toggle immediately (the keyboard check
  tests that `display` is `none` right after Escape). An exit animation would also have to keep the panel
  in the DOM and focusable for 200 ms.
- **One entrance per container.** The panel carries its links; they are not staggered (high-frequency, keyboard
  reachable menu: `choreograph` hard rule 2). Links are focusable and clickable from the first frame.
- **Not keyboard-gated.** The toggle can be opened with Enter, but it is primarily a tap target on phones, used a
  few times per visit. The reveal is 200 ms and never blocks input, so keyboard users are not slowed down.

Timeline of the one choreographed moment (menu open):

| Element | Role | Starts | Duration | Motion | Relationship |
| --- | --- | --- | --- | --- | --- |
| Panel (links, language switch, CV button) | Lead | 0 ms | 200 ms | clip-path reveal from the bar | — |
| Toggle text `( + )` → `( − )` | Static | — | — | instant | Text swap, no motion |
| Page behind | Static | — | — | — | Covered by the panel |

## 4. Removed

Nothing. The `remove-animations` gate found no motion that fails it: the two existing animations (arrow nudges)
have a purpose (state indication), are tiny, hover-only and were already reduced-motion gated. They were *fixed*
(easing, tokens, hover gating), not removed. No keyframes, utilities or dependencies were orphaned.

## 5. Left still on purpose

| Candidate | Decision | Why (gate) |
| --- | --- | --- |
| Hover colour changes: primary ↔ secondary inversion, cell / tag hover wash, underline on links, marker colour | Instant | Tens/day hover; the hard ink ↔ paper inversion is part of the CV's brutalist look, and a 150 ms crossfade on a full button fill reads as lag. Colour transitions are also paint, not composite |
| Focus rings (`:focus-visible`) | Instant | Keyboard-initiated: never animate |
| Nav menu close, Escape | Instant | Decision already made; focus must move at once (see #5) |
| Toggle label `Menu ( + )` / `( − )` | Instant | Text swap; motion adds nothing |
| Interactive tag selected / unselected | Instant fill swap (press scale only) | State change is already legible; a toggle hit many times while filtering |
| Popovers / tooltips | None exist | The library has no popover, dropdown or tooltip (only native `title` on the language codes, which the browser owns). Nothing to give a trigger origin. If one is added, it should scale from `scale(0.95)` + opacity with `transform-origin` at the trigger, 125–200 ms, `--ease-out` |
| StvCard hover (lift, zoom on media) | None (pass 2 added the flat wash + press of a whole-card link, no lift or zoom) | Decoration on the main content cards; `remove-animations` lists hover lift on cards as a classic over-animation |
| StvCard disabled / censored | None | Static states; the redaction bars must not draw attention. Censored cards have no interactive elements, so there is nothing to give feedback for (keyboard and censored checks still pass) |
| StvPager block | No press scale | Full-width block (up to 1310 px): even 0.985 would shrink it by 20 px and read as the layout moving. The arrow nudge confirms the target. (Pass 2 gave StvGridCell link cells the card press instead: column-sized, like the cards) |
| Text button, Marker links, footer / contact links, nav links | No press scale | Inline text links; scaling text in a line looks like a glitch |
| Page / section entrances, staggered project grid, scroll reveals | None in pass 1; **added in pass 2 at the owner's request** (see below) | Pass 1 rejected them as holding content back. Pass 2 keeps that risk small: below the fold only, short, once |
| Smooth scrolling for anchor links / "Top" | None | Core navigation, keyboard-reachable; the website can opt in, the library does not force it |
| StvCarousel (scroll-snap, arrow keys) | Native | Keyboard-driven scrolling stays native; scroll-snap already gives physicality |
| StvTerminal cursor | Static block | A blinking cursor is an infinite loop on a persistent element |
| StvIconTile, StvBadgeList, StvBullet, Education / Experience entries, StvHeader, StvPhoneFrame, StvLabelValuePair, StvFooter | None | Static content |

## 6. Accessibility and performance

- `prefers-reduced-motion: reduce`: nothing scales or slides. The press scale is off, the arrow nudges jump
  instead of sliding (the hover state itself is part of the design), and the nav panel fades in (opacity, 200 ms)
  instead of the reveal: gentler, not zero.
- Touch: the arrow nudges are gated to `(hover: hover) and (pointer: fine)`, so a tap no longer leaves an arrow
  stuck out. The press scale works on touch (`:active`), which is the point of it.
- Animated properties: `transform` (press, nudges), `clip-path` (nav panel), `opacity` (reduced-motion panel).
  No `transition: all`, no layout properties, no `will-change` (not needed: small elements, no hand-off jitter
  seen), no CSS variable driving child transforms per frame (the tokens are constants).
- Keyframes: none. Everything is a transition, so a press released early or a hover left mid-way retargets from
  where it is.

## 7. Verification

| Check | Result |
| --- | --- |
| `npm run build` (type check, library, types) | pass |
| `npm run build-storybook` | pass |
| `npm run check:censored` | all ok |
| `npm run check:keyboard` | 2 failures, **both pre-existing** on the base branch (same environment): "nav de: language link reachable with Tab" and a follow-up. In the German-labels story the EN link points to `#en`; after it is clicked, Enter on the toggle does not reopen the menu, so Tab never reaches the language link. Not caused by this pass and left alone; worth a look separately |
| `npm run screenshots:v2` | 34 stories, no overflow |
| Pixel comparison, base vs this branch, every story at 1440 and 390 | 126 / 126 identical |
| `npm run check:motion` (new) | all ok: tokens, 160 ms `--ease-out` press transition, 0.97 while held and 1 after release (button, tag), disabled never scales, 4 px nudge on hover, panel starts clipped and settles at `inset(0)`, Escape closes instantly, reduced motion (panel fades only, no press scale), touch (no nudge) |

Frames in `docs/screenshots/motion/`: `press-held.png` (primary button held at 0.97 next to the others),
`nav-open-5x-{0,100,250,1000}ms.png` (the menu reveal slowed 5×). The check also records `nav-open.webm` when
Playwright's ffmpeg is installed (`npx playwright install ffmpeg`).

**Feel-check on a real device** (cannot be judged from code): the 0.97 press on the full-width "Download CV"
button in the mobile menu (≈ 11 px narrower while held), and whether the 200 ms reveal feels instant enough on a
phone after a few uses. If it ever feels slow, drop `--duration-panel` to 150 ms; do not add an exit.

## 8. Pass 2 · whole-card links, scroll reveal, refinements

Owner's request: "the cards should open when clicking on them, not just the link … scrolling through the site
should be animated … refine the Storybook and website as much as possible." Skills applied: `emil-design-eng`,
`animate`, `choreograph`, `find-animation-opportunities`, `review-animations`, `animation-performance`,
`fix-layout-shift`, `mobile-native`. Branches: library `SteviaSource/animations-2` (from `main`), website
`SteviaSource/ui-animations`.

### 8.1 Whole-card link (library: `utilities.css`, `StvCard.vue`)

| | Value |
| --- | --- |
| Pattern | Stretched link: `.stv-card-link` on the card (`position: relative`), `.stv-card-link__target` on its one real `<a>`, whose `::after` covers the card (`inset: 0; z-index: 1`). No click handler, no `role`, no extra tab stop |
| Target | StvCard: the first link (case study), the second if there is no first. Disabled and censored cards: no class, no overlay, nothing clickable (the censored card has no `<a>` at all) |
| Other links | Every other `a[href]`, `button`, `input`, `select`, `textarea`, `summary` in the card: `position: relative; z-index: 2`, so the "Code / Live demo" link works on its own |
| Hover | `.stv-card-link:has(.stv-card-link__target:hover)` → the cell's own hover wash (`--_wash`: grey-100 on paper, body on ink), instant like every colour change; fine pointers only. Because the overlay *is* the link, hovering anywhere also shows the link's own hover (marker underline, button inversion). Hovering the second link does **not** wash the card |
| Focus | The link keeps its own focus ring (unchanged; check:keyboard tab stops unchanged). `:has(:focus-visible)` washes the card too, so the keyboard user sees the whole target |
| Press | `.stv-card-link:has(.stv-card-link__target:active)` → `scale(var(--scale-press-card))` = **0.985**, `transition: transform var(--duration-press) var(--ease-out)` (160 ms). Less than a button's 0.97 because the card is 434 px wide (0.985 ≈ 6 px each side; the ink grid line thickens for a moment, which reads as pressed into the sheet). Reduced motion: no scale |
| Guard | The target itself never transforms (`.stv-card-link .stv-card-link__target.stv-card-link__target { transform: none }`): a scaled button would become the overlay's containing block mid-press and the release would land outside the link |
| Trade-off | Text inside a linked card can't be selected with the mouse (the overlay covers it). Accepted: the text is short and repeated on the case-study page |
| Also | `StvGridCell` link cells (`href`) get the same press (0.985, 160 ms). On the website the "Mehr auf GitHub" cell is a card link to its button |

### 8.2 Scroll reveal (library: `src/reveal.ts` → `vStvReveal`, styles in `utilities.css`)

| | Value |
| --- | --- |
| Motion | `opacity: 0; transform: translateY(var(--reveal-distance))` (16 px) → settled, `var(--duration-reveal)` (**420 ms**) `var(--ease-out)`. Composite-only; no layout property, so no layout shift (measured: CLS 0.0000 at 390, 0.0013 at 1440, which is a font swap, see 8.4) |
| Trigger | One shared `IntersectionObserver` (`rootMargin: 0 0 -6% 0`), each item unobserved after it shows: runs **once** |
| Choreography | Items entering in the same frame form one group, ordered by document position: section header (lead) first, then the cells of the first row as one wave. Delays shrink: 0, 70, 125, 170, 210, 245, 275, 300 ms, capped at 300 (non-uniform, `choreograph` hard rule 3). Rows scrolled to later start their own group at 0 |
| Cells | The sheets draw their grid lines with an ink background, so a hidden cell would show an ink hole. `v-stv-reveal.inner` fades the cell's **children** instead: lines and empty paper cells are there from the start, only the content rises in (one entrance per container: the sheet never moves) |
| Never hidden | Only JavaScript sets `data-stv-reveal`, and only when all hold at mount: `IntersectionObserver` exists, `prefers-reduced-motion` is not `reduce`, the URL has no hash (an anchor jump shows its target at once), the item starts **below the fold**. Focus moving into a hidden item shows it immediately. `@media print` shows everything. After the transition the attributes are removed, so no transition or transform lingers on the content (the buttons' own press transitions come back) |
| Why not CSS scroll-driven animations | `animation-timeline: view()` scrubs with the scroll position: it replays backwards when scrolling up and is not "once". IntersectionObserver is supported everywhere and the fallback is simply "no animation" |
| Tension | `remove-animations` warns that reveals on every section hold content back from fast scrollers. Mitigations: short (420 ms + ≤ 300 ms stagger), 16 px, starts as the item enters, never above the fold, never for anchor jumps, once per page view |

Storybook: **Foundations → Scroll reveal** (a long page with a card sheet and two cell sheets) and the Motion
foundation (tokens table now lists `--scale-press-card`, `--duration-reveal`, `--reveal-distance`).

### 8.3 Hover gating (library, every component)

Pass 1 gated only the hover *motion*. `mobile-native` and `review-animations` gate every hover: a tap on a phone
leaves `:hover` stuck (a filter tag stayed grey, a primary button stayed inverted). All `:hover` rules in StvButton,
StvBadge, StvLink, StvGridCell, StvLabelValuePair, StvPager, StvFooter and StvNavBar now sit in
`@media (hover: hover) and (pointer: fine)`; touch gets the `:active` press instead. Mixed rules that also style the
resting state (`.is-disabled, .is-disabled:hover`, `.is-selected, .is-selected:hover`) stay as they were. Desktop
rendering is unchanged: 124 of 124 component screenshots (62 stories × 1440 / 390) are pixel-identical to the
pass-1 baseline; only the Motion docs page differs (more rows).

### 8.4 Website (`SteviaSource/ui-animations`)

| # | Where | Change | Skill / gate |
| --- | --- | --- | --- |
| 1 | `ProjectsSection.vue` | Cards open on a click anywhere (library); the censored card stays inert; "Mehr auf GitHub" cell is a card link to its button | Owner request; `emil-design-eng` press |
| 2 | Hero, Projects, About, Experience, Contact sheets, case-study sheet | `v-stv-reveal` on each StvHeader, `v-stv-reveal.inner="sheetItems"` on each StvGrid (`src/reveal.ts` lists the cells, including the subgrid rows of StvTimelineEntry and the story / features rows, the bands and the StvPager block) | `choreograph`, `animate` |
| 3 | `App.vue` | **Layout shift fixed**: on a case study the footer was drawn under the nav before the lazy route chunk arrived, then pushed down by the page: CLS **0.28** (1440) / **0.35** (390) on Slow 4G with the cache off. The footer now renders once the first route has resolved (`v-if="route.matched.length"`): CLS **0.0000** on both widths | `fix-layout-shift` (cause, not symptom: nothing faded or delayed beyond the route itself) |
| 4 | `main.css` | `a:hover` underline gated to fine pointers; `-webkit-tap-highlight-color: transparent` on `html`; `touch-action: manipulation` on `a, button, summary`; `user-select: none` on buttons and filter tags (content text stays selectable) | `mobile-native` §1, 2, 5, 8 |
| 5 | `index.html`, `site.webmanifest` | `theme-color` `#0A0A0A` → `#FFFFFF`: the phone's status bar now matches the white nav at the top of the page instead of a black band above it | `mobile-native` §10 |
| 6 | `ProjectDetailView.vue` | Back link "← Zurück": the arrow nudges 4 px left on hover (`--duration-hover`, `--ease-out`, fine pointers, reduced motion: jump) — the same pattern as the library's text-button arrow | `find-animation-opportunities` (state indication, occasional) |

Website motion reviewed and **kept**: `html { scroll-behavior: smooth }` + `scrollToHash` (anchor navigation,
reduced motion: instant); Mino's talking mouth (`MinoFace.vue`, 1.8 s loop, only with motion allowed — explanation on
a case-study page); Mino's gaze (`minoGaze.ts`, one rAF loop, paused off screen, off with reduced motion — decorative
pointer tracking on a marketing page, which `emil-design-eng` allows). **Rejected**: route/page transitions
(navigation, would delay every page), reveal of the hero (above the fold), hover zoom on card media (decoration),
press scale on StvPager (full width).

Remaining, not fixed: CLS 0.0013 (1440) / 0.0016 (390) on the home page when the Hack / Fira Sans web fonts swap in
(the hero name moves 13 px). The fix is a metric-matched fallback `@font-face` (`size-adjust`, `ascent-override`) in
the library's `fonts.css`; small enough to leave for a separate change. Real-device checks still open: the card
press on a phone, and whether the reveal feels quick enough when flicking through the page.

### 8.5 Verification (pass 2)

| Check | Result |
| --- | --- |
| UI `npm run build`, `npm run build-storybook` | pass |
| UI `check:censored`, `screenshots:v2` | all ok · 34 stories, no overflow |
| UI `check:keyboard` | the same 2 pre-existing failures as pass 1 (German-labels story), nothing new; card row still 2 tab stops, none in the censored card |
| UI `check:motion` | all ok (29 checks), new: one target per linked card, no overlay on disabled / censored, second-link hover doesn't wash, body hover washes + underlines the target, press 0.985, body click follows the first link, censored click goes nowhere, link-cell press, reveal hides only below the fold, everything shown and cleaned after a scroll, nothing hidden with reduced motion or a hash |
| UI pixel comparison at rest | 124 / 124 component screenshots identical |
| Website `npm run build` | pass (i18n check, type check, Vite build) |
| Website browser check (1440 desktop, 390 touch) | nothing above the fold hidden, everything revealed and cleaned after a full scroll, CLS < 0.002 over load + scroll, card press 0.985, card click / tap opens `/projects/todoz`, censored card has no link, nothing hidden with reduced motion or `/#experience` |

Frames: library `docs/screenshots/motion/card-hover.png`, `card-press.png`, `reveal-5x-{40,350,900,2600}ms.png`
(the reveal slowed 5×); website `docs/screenshots/motion/site-card-hover.png`, `site-card-press.png`,
`site-reveal-5x-{40,350,900,2600}ms.png`.

## 9. STL viewer (StvSTLViewer, StvSTLCard)

Gesture and 3D motion of the new viewer, following the gestures and animation-performance skills.

| Element | Motion | Why |
| --- | --- | --- |
| Drag orbit, pinch, wheel | Tracks the pointer 1:1 (OrbitControls); on release a short coast (damping 0.12) | Direct manipulation: no easing while the finger is down; the coast is the release velocity running out, not a keyframe |
| Arrow keys, + / − | 200 ms (`--duration-panel`) ease-out tween to the new angle or zoom; a key pressed mid-tween retargets from where the camera is | A 15° jump reads as a glitch; the tween is interruptible |
| Reset view (button, 0, R) | 420 ms (`--duration-reveal`) ease-out back to the start view, the short way round | A longer move than a key step, same curve family |
| Auto-rotate | 1.6 (about 37 s per turn), off by default, stops on the first interaction | Calm, never competes with the page; reduced motion switches it off |
| Progress bar | `transform: scaleX()` with a 150 ms linear transition | Composite-only; linear because it shows bytes, not a feeling |
| Toolbar states, hint ↔ readout, tooltips | Instant (tooltip waits 400 ms on hover, none on focus) | Colour and state changes stay instant, as in the rest of the library; the toolbar is joined cells, so no press scale |

Performance: the scene renders only while something moves (drag, coast, tween, auto-rotate, resize) and the loop stops
by itself; off-screen viewers do not render; pixel ratio capped at 2; three.js is a lazy chunk.
Reduced motion: no auto-rotate, no coast, key steps and reset jump instantly, no progress transition.
Touch inline: `touch-action: pan-y`, a swipe turns the model around its vertical axis only and a vertical swipe scrolls
the page; fullscreen allows free orbit (`touch-action: none`). Checked by `npm run check:stl`.

## 10. Animated greeting (StvAnimatedHeading)

Gate: decorative, rare tier (the hero greeting, seen once per visit), purpose **delight**; it carries no information,
so screen readers get one stable `label` and the words are aria-hidden (no live region).

| Ingredient | Value | Why |
| --- | --- | --- |
| Tool | CSS transitions switched by `data-state` (in / out / wait), timers in the component | Predetermined motion, compositor-only; no library |
| Properties | `transform: translateY()` and `opacity`, inside a static `clip-path: inset(0 -0.5em)` line box | Composite-only; the clip makes the word come out of and leave through the line |
| In | Each letter from `translateY(100%)`, opacity 0 → 1, `--duration-word` 300 ms, `--ease-out` | Strong ease-out on an entrance |
| Stagger | Letter delays 0, 30, 54, 72, 86, 100 ms (shrinking gaps, capped at 100), only while a word comes in | A wave, not a metronome; the change stays ≤ 400 ms. Leaving and resetting letters have no transition at all: an inherited delay once held the old word visible for up to 100 ms after its box jumped back (fixed) |
| Out | The whole word at once to `translateY(-100%)` + fade, same duration and curve | Exits are simpler and leave the way the new word travels |
| Hold | `interval` 2800 ms; the first change `interval` after `load` (after the scroll reveal) | Readable, calm |
| Layout | Every word in one grid cell: the box is the widest word | No layout shift (checked every frame, CLS 0) |

Pauses off-screen (IntersectionObserver) and in a hidden tab, and holds a full interval when it comes back. Reduced
motion and `paused`: only the first word, still. Checked by `npm run check:motion`; frames in
`docs/screenshots/motion/heading-5x-*.png`.

## 11. Print viewer (StvPrintViewer)

A printed piece handled like an object, so movement is physics and direct manipulation, not keyframes.

| Element | Motion | Why |
| --- | --- | --- |
| Every axis (angle, tilt, lean, place) | One critically damped spring, about 0.5 s, no overshoot; a new target takes over the current speed | Every movement can be interrupted; paper does not bounce |
| Drag | 1:1, 0.45° per pixel; tilt 0.25° per pixel, giving way softly beyond 28° up and 22° down | Direct manipulation; a soft stop instead of a wall |
| Release | A throw keeps its speed and settles on the nearest side at −24° / 5°; none after holding still | The piece always ends readable |
| Turn over | Half a turn, always the same way round | Front and back stay one object |
| Mouse | Leans the active piece by up to 7° | Shows that it can be picked up |
| Auto-rotate | 26° per second, off by default, stops at the first touch, paused off-screen | Calm; reduced motion switches it off |
| Light | A shade and a soft spot on the paper and a contact shadow follow the angle | Depth without a 3D library |

Performance: transform and opacity only; frames run only while a spring moves. Reduced motion: no leaning, no
auto-rotate, no spring. Touch inline: `touch-action: pan-y`, a vertical swipe scrolls the page and never counts as a tap.
Checked by `npm run check:print`.
