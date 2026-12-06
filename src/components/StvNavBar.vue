<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import StvButton from './StvButton.vue'
import type { ButtonIcon, NavLanguage, NavLayout, NavLink } from '../types'
import { useStvLinks } from '../link'

/**
 * Nav (FigCraft "Nav"): the top bar of every page. Wordmark, numbered section links, EN / DE switch and
 * Download CV (Button S). When the bar is narrower than 1024 px the links fold into "Menu ( + )": a
 * disclosure button (`aria-expanded`, `aria-controls`) that opens a full-width panel with H3 links,
 * the language switch and a full-width Button L. The panel closes on Escape (focus goes back to the toggle),
 * on a click on one of its links (section, CV or language; after a language link focus goes back to the toggle)
 * and when the URL hash or history changes.
 * `menuLabel` and `languageLabel` translate the toggle text and the language switch's aria-label.
 * The breakpoint is a container query on the bar's own width (full width on a page = the viewport);
 * `layout` desktop / mobile forces one variant (boards, docs, narrow previews).
 * Router: give links, languages, home and CV a `to` (`homeTo`, `cvTo`) instead of an href and they are routed with
 * vue-router when the app has it (plain links otherwise); `switch` is emitted before the route changes.
 */
const props = withDefaults(
  defineProps<{
    links: readonly NavLink[]
    /** Text next to the square. */
    wordmark?: string
    homeHref?: string
    /** Location in the app for the wordmark, routed with vue-router; wins over `homeHref`. */
    homeTo?: string
    languages?: readonly NavLanguage[]
    /** Code of the current language; defaults to the first one. */
    locale?: string
    cvLabel?: string
    /** Target of Download CV; no button without it. */
    cvHref?: string | null
    /** Location in the app for Download CV (e.g. "/#cv"), routed with vue-router; wins over `cvHref`. */
    cvTo?: string | null
    cvIcon?: ButtonIcon | null
    /** aria-label of the `<nav>`. */
    label?: string
    /** Sticks to the top of the page while scrolling. */
    sticky?: boolean
    /** auto: desktop bar, mobile below 1024 px of its own width (container query); desktop / mobile force one. */
    layout?: NavLayout
    /** Text of the menu toggle below 1024 px ("Menu ( + )"), e.g. "Menü". */
    menuLabel?: string
    /** aria-label of the language switch, e.g. "Sprache". */
    languageLabel?: string
  }>(),
  {
    wordmark: 'SteviaSource',
    homeHref: '/',
    homeTo: undefined,
    languages: () => [
      { code: 'EN', label: 'English', href: '#' },
      { code: 'DE', label: 'Deutsch', href: null },
    ],
    locale: undefined,
    cvLabel: 'Download CV',
    cvHref: null,
    cvTo: null,
    cvIcon: '↓',
    label: 'Main',
    sticky: true,
    layout: 'auto',
    menuLabel: 'Menu',
    languageLabel: 'Language',
  },
)

const emit = defineEmits<{
  /** A link of the bar or the menu was clicked (also closes the menu). */
  navigate: [href: string]
  /** Another language was chosen (also closes the menu); emitted before a `to` is routed. */
  switch: [code: string, event: MouseEvent]
}>()

/** Menu panel open (mobile); v-model:open. */
const open = defineModel<boolean>('open', { default: false })

const links = useStvLinks()
const panelId = `stv-nav-menu-${useId()}`
const toggle = ref<HTMLButtonElement | null>(null)

const items = computed(() =>
  props.links.map((l, i) => ({ ...l, target: l.to ?? l.href ?? '', num: l.num ?? String(i + 1).padStart(2, '0') })),
)
const current = computed(() => props.locale ?? props.languages[0]?.code)
const cvTarget = computed(() => props.cvTo || props.cvHref)

function close() {
  open.value = false
}
/** A link of the bar or the menu: emits navigate, routes a `to`, closes the menu. */
function follow(e: MouseEvent, href: string | null | undefined, to?: string | null) {
  if (href) emit('navigate', href)
  links.onClick(e, to)
  close()
}
/** Language link: emits switch (another language only); in the open panel it also closes the menu and
 * moves focus back to the toggle, since the clicked link is hidden with the panel. */
function switchTo(e: MouseEvent, l: NavLanguage, inPanel = false) {
  const code = l.code
  if (code !== current.value) emit('switch', code, e)
  links.onClick(e, l.to)
  if (!inPanel || !open.value) return
  close()
  toggle.value?.focus()
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !open.value) return
  close()
  toggle.value?.focus()
}
watch(open, (isOpen) => {
  if (typeof document === 'undefined') return
  if (isOpen) document.addEventListener('keydown', onKey)
  else document.removeEventListener('keydown', onKey)
})
onMounted(() => {
  if (open.value) document.addEventListener('keydown', onKey)
  window.addEventListener('hashchange', close)
  window.addEventListener('popstate', close)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('hashchange', close)
  window.removeEventListener('popstate', close)
})
</script>

<template>
  <header :class="['stv-nav', `stv-nav--${layout}`, { 'stv-nav--sticky': sticky, 'is-open': open }]">
    <nav class="stv-nav__nav" :aria-label="label">
      <div class="stv-nav__bar">
        <a :href="links.href(homeTo, homeHref)" class="stv-nav__wordmark stv-nav__focus text-heading-cell" @click="follow($event, homeTo ?? homeHref, homeTo)">
          <span class="stv-nav__mark" aria-hidden="true" />{{ wordmark }}
        </a>

        <ul class="stv-nav__links">
          <li v-for="item in items" :key="item.target">
            <a :href="links.href(item.to, item.href)" class="stv-nav__link stv-nav__focus text-ui-nav" @click="follow($event, item.target, item.to)">
              <span class="stv-nav__num">{{ item.num }}</span> {{ item.label }}
            </a>
          </li>
        </ul>

        <div class="stv-nav__right">
          <ul v-if="languages.length" class="stv-nav__lang" :aria-label="languageLabel">
            <li v-for="(l, i) in languages" :key="l.code">
              <span v-if="i > 0" class="stv-nav__slash text-ui-nav" aria-hidden="true">/</span>
              <a
                v-if="l.to || l.href"
                :href="links.href(l.to, l.href)"
                :class="['stv-nav__focus', l.code === current ? 'stv-nav__lang-current text-ui-link' : 'stv-nav__lang-other text-ui-nav']"
                :aria-current="l.code === current ? 'true' : undefined"
                :lang="l.code.toLowerCase()"
                :hreflang="l.code.toLowerCase()"
                :title="l.label"
                @click="switchTo($event, l)"
              >{{ l.code }}<span class="stv-visually-hidden"> ({{ l.label }})</span></a>
              <span
                v-else
                :class="l.code === current ? 'stv-nav__lang-current text-ui-link' : 'stv-nav__lang-off text-ui-nav'"
                :lang="l.code.toLowerCase()"
                :title="l.label"
              >{{ l.code }}<span class="stv-visually-hidden"> ({{ l.label }})</span></span>
            </li>
          </ul>
          <StvButton v-if="cvTarget" :href="cvHref ?? undefined" :to="cvTo ?? undefined" :label="cvLabel" :icon="cvIcon" size="s" />
        </div>

        <button
          ref="toggle"
          type="button"
          class="stv-nav__toggle stv-nav__focus text-ui-link"
          :aria-expanded="open ? 'true' : 'false'"
          :aria-controls="panelId"
          @click="open = !open"
        >
          {{ menuLabel }} <span class="stv-nav__toggle-icon" aria-hidden="true">{{ open ? '( − )' : '( + )' }}</span>
        </button>
      </div>

      <div v-show="open" :id="panelId" class="stv-nav__panel">
        <div class="stv-nav__panel-inner">
          <ul class="stv-nav__menu">
            <li v-for="item in items" :key="item.target">
              <a :href="links.href(item.to, item.href)" class="stv-nav__menu-link stv-nav__focus" @click="follow($event, item.target, item.to)">
                <span class="stv-nav__num text-mono-date">{{ item.num }}</span>
                <span class="text-heading-h3">{{ item.label }}</span>
              </a>
            </li>
          </ul>
          <div class="stv-nav__menu-foot">
            <ul v-if="languages.length" class="stv-nav__lang" :aria-label="languageLabel">
              <li v-for="(l, i) in languages" :key="l.code">
                <span v-if="i > 0" class="stv-nav__slash text-ui-nav" aria-hidden="true">/</span>
                <a
                  v-if="l.to || l.href"
                  :href="links.href(l.to, l.href)"
                  :class="['stv-nav__focus', l.code === current ? 'stv-nav__lang-current text-ui-link' : 'stv-nav__lang-other text-ui-nav']"
                  :aria-current="l.code === current ? 'true' : undefined"
                  :lang="l.code.toLowerCase()"
                  :hreflang="l.code.toLowerCase()"
                  :title="l.label"
                  @click="switchTo($event, l, true)"
                >{{ l.code }}<span class="stv-visually-hidden"> ({{ l.label }})</span></a>
                <span
                  v-else
                  :class="l.code === current ? 'stv-nav__lang-current text-ui-link' : 'stv-nav__lang-off text-ui-nav'"
                  :lang="l.code.toLowerCase()"
                  :title="l.label"
                >{{ l.code }}<span class="stv-visually-hidden"> ({{ l.label }})</span></span>
              </li>
            </ul>
            <StvButton
              v-if="cvTarget"
              :href="cvHref ?? undefined"
              :to="cvTo ?? undefined"
              :label="cvLabel"
              :icon="cvIcon"
              size="l"
              class="stv-nav__menu-cta"
              @click="follow($event, cvTarget)"
            />
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<style>
.stv-nav {
  --_gutter: var(--space-gutter);
  position: relative;
  z-index: 50;
  container: stv-nav / inline-size;
  background: var(--color-paper);
  color: var(--color-ink);
}
.stv-nav--sticky {
  position: sticky;
  top: 0;
}
.stv-nav ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.stv-nav a:not(.stv-button) {
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}

/* Bar: 88 px, wordmark · links · language + CV, in the page container. */
.stv-nav__bar {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 88px;
  max-width: calc(var(--size-container) + 2 * var(--_gutter));
  margin: 0 auto;
  padding: 0 var(--_gutter);
}
.stv-nav__wordmark {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
}
.stv-nav__mark {
  width: 12px;
  height: 12px;
  background: var(--color-ink);
}
.stv-nav__links {
  display: flex;
  gap: 36px;
}
.stv-nav__link {
  white-space: nowrap;
}
.stv-nav__num {
  color: var(--color-grey-500);
}
@media (hover: hover) and (pointer: fine) {
  .stv-nav__link:hover,
  .stv-nav__lang-other:hover {
    text-decoration: underline;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 4px;
  }
}
.stv-nav__right {
  display: flex;
  align-items: center;
  gap: 28px;
}
.stv-nav__lang {
  display: flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
}
.stv-nav__lang li {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.stv-nav__slash,
.stv-nav__lang-other,
.stv-nav__lang-off {
  color: var(--color-grey-500);
}
@media (hover: hover) and (pointer: fine) {
  .stv-nav__lang-other:hover {
    color: var(--color-ink);
  }
}

/* Focus: 2 px ink ring 2 px outside, keyboard only. */
.stv-nav__focus:focus {
  outline: none;
}
.stv-nav__focus:focus-visible {
  outline: var(--border-focus) solid var(--color-state-focus);
  outline-offset: var(--border-focus-offset);
}

.stv-nav__toggle {
  display: none;
  margin: 0;
  padding: 12px 0;
  border: 0;
  background: none;
  color: var(--color-ink);
  cursor: pointer;
  white-space: pre;
  -webkit-tap-highlight-color: transparent;
}
.stv-nav__toggle-icon {
  color: var(--color-grey-500);
}
.stv-nav__panel {
  display: none;
}

@container stv-nav (max-width: 1199.98px) {
  .stv-nav__links {
    gap: 24px;
  }
  .stv-nav__right {
    gap: 20px;
  }
}

/* Mobile: 64 px bar with Menu ( + ); the panel opens below it, over the page.
   layout auto: below 1024 px of the bar's own width (container query); layout mobile: always. */
@container stv-nav (max-width: 1023.98px) {
  .stv-nav--auto .stv-nav__bar {
    height: 64px;
  }
  .stv-nav--auto .stv-nav__links,
  .stv-nav--auto .stv-nav__right {
    display: none;
  }
  .stv-nav--auto .stv-nav__toggle {
    display: inline-block;
  }
  .stv-nav--auto .stv-nav__panel {
    display: block;
    position: absolute;
    inset: 100% 0 auto;
    border-top: var(--size-line) solid var(--color-ink);
    border-bottom: var(--size-line) solid var(--color-ink);
    background: var(--color-paper);
  }
  .stv-nav--auto .stv-nav__panel-inner {
    box-sizing: border-box;
    max-width: calc(var(--size-container) + 2 * var(--_gutter));
    margin: 0 auto;
    padding: 0 var(--_gutter) 24px;
  }
  .stv-nav--auto .stv-nav__menu-link {
    display: flex;
    align-items: baseline;
    gap: 14px;
    padding: 18px 0;
    border-bottom: var(--border-hairline) solid var(--color-grey-200);
  }
  @media (hover: hover) and (pointer: fine) {
    .stv-nav--auto .stv-nav__menu-link:hover .text-heading-h3 {
      text-decoration: underline;
      text-decoration-thickness: 2px;
      text-underline-offset: 5px;
    }
  }
  .stv-nav--auto .stv-nav__menu-foot {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-top: 24px;
  }
  .stv-nav--auto .stv-nav__menu-cta.stv-button {
    display: flex;
    width: 100%;
  }
}
.stv-nav--mobile .stv-nav__bar {
  height: 64px;
}
.stv-nav--mobile .stv-nav__links,
.stv-nav--mobile .stv-nav__right {
  display: none;
}
.stv-nav--mobile .stv-nav__toggle {
  display: inline-block;
}
.stv-nav--mobile .stv-nav__panel {
  display: block;
  position: absolute;
  inset: 100% 0 auto;
  border-top: var(--size-line) solid var(--color-ink);
  border-bottom: var(--size-line) solid var(--color-ink);
  background: var(--color-paper);
}
.stv-nav--mobile .stv-nav__panel-inner {
  box-sizing: border-box;
  max-width: calc(var(--size-container) + 2 * var(--_gutter));
  margin: 0 auto;
  padding: 0 var(--_gutter) 24px;
}
.stv-nav--mobile .stv-nav__menu-link {
  display: flex;
  align-items: baseline;
  gap: 14px;
  padding: 18px 0;
  border-bottom: var(--border-hairline) solid var(--color-grey-200);
}
@media (hover: hover) and (pointer: fine) {
  .stv-nav--mobile .stv-nav__menu-link:hover .text-heading-h3 {
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 5px;
  }
}
.stv-nav--mobile .stv-nav__menu-foot {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 24px;
}
.stv-nav--mobile .stv-nav__menu-cta.stv-button {
  display: flex;
  width: 100%;
}
@container stv-nav (max-width: 767.98px) {
  .stv-nav__nav {
    --_gutter: 16px;
  }
}

/* Motion: the menu panel unrolls out of the bar when v-show turns it on: clip-path inset from the bottom edge
   to none, --duration-panel, --ease-out, via @starting-style (no JS, no wrapper). It stays opaque, so the page
   never shows through the links while it opens. It closes instantly: Escape, a link click or a hash change is a
   decision already made, and nothing waits on an exit (focus returns to the toggle at once). The links are
   focusable and clickable from the first frame. Reduced motion: a plain fade instead of the reveal. */
@media (prefers-reduced-motion: no-preference) {
  .stv-nav__panel {
    /* inset(0) instead of none: none does not interpolate. Clips nothing (no content or ring reaches the edge). */
    clip-path: inset(0);
    transition: clip-path var(--duration-panel) var(--ease-out);
  }
  @starting-style {
    .stv-nav__panel {
      clip-path: inset(0 0 100% 0);
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .stv-nav__panel {
    transition: opacity var(--duration-panel) var(--ease-out);
  }
  @starting-style {
    .stv-nav__panel {
      opacity: 0;
    }
  }
}
</style>
