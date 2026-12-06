<script setup lang="ts">
import { computed } from 'vue'
import type { FooterLink } from '../types'
import { useStvLinks } from '../link'

/**
 * Footer (FigCraft "Footer"): the CV's MORE / GITHUB.COM/STEVIASOURCE line in Display/Footer, a 2 px rule
 * (--size-line), then the small print: copyright, Impressum, Datenschutz and "Back to top ↑".
 * Below 768 px (a container query on the footer's own width) the big line takes three lines, right-aligned
 * link, and the small print stacks with "Top ↑".
 */
const props = withDefaults(
  defineProps<{
    more?: string
    githubLabel?: string
    githubHref?: string
    copyright?: string
    /** Legal links (Impressum, Datenschutz). */
    legal?: readonly FooterLink[]
    topLabel?: string
    /** Label of the top link on mobile. */
    topShort?: string
    topHref?: string
    /** Location in the app for the top link (e.g. "#top"), routed with vue-router; wins over `topHref`. */
    topTo?: string
    /** Screen-reader text after the GitHub link, e.g. "(öffnet in neuem Tab)". */
    newTabLabel?: string
  }>(),
  {
    more: 'More',
    githubLabel: 'github.com/SteviaSource',
    githubHref: 'https://github.com/SteviaSource',
    copyright: '© 2026 Henrik Hoppe · Darmstadt',
    legal: () => [
      { label: 'Impressum', href: '#impressum' },
      { label: 'Datenschutz', href: '#datenschutz' },
    ],
    topLabel: 'Back to top',
    topShort: 'Top',
    topHref: '#top',
    topTo: undefined,
    newTabLabel: '(opens in a new tab)',
  },
)

const links = useStvLinks()

/* "github.com/SteviaSource" → ["github.com/", "SteviaSource"]: two lines on mobile. */
const ghParts = computed(() => {
  const i = props.githubLabel.indexOf('/')
  return i < 0 ? [props.githubLabel] : [props.githubLabel.slice(0, i + 1), props.githubLabel.slice(i + 1)]
})
</script>

<template>
  <footer class="stv-footer">
    <div class="stv-footer__inner">
      <p class="stv-footer__big text-display-footer">
        <span class="stv-footer__more">{{ more }}</span>
        <a :href="githubHref" class="stv-footer__gh stv-footer__link" target="_blank" rel="noopener noreferrer">
          <template v-for="(part, i) in ghParts" :key="i"><wbr v-if="i > 0" /><span class="stv-footer__gh-part">{{ part }}</span></template>
          <span class="stv-visually-hidden"> {{ newTabLabel }}</span>
        </a>
      </p>
      <hr class="stv-footer__rule" />
      <div class="stv-footer__small">
        <p class="stv-footer__copy text-ui-nav">{{ copyright }}</p>
        <ul class="stv-footer__legal">
          <li v-for="l in legal" :key="l.label">
            <a :href="links.href(l.to, l.href)" class="stv-footer__link text-ui-nav" @click="links.onClick($event, l.to)">{{ l.label }}</a>
          </li>
          <li>
            <a :href="links.href(topTo, topHref)" class="stv-footer__link text-ui-nav" @click="links.onClick($event, topTo)">
              <span class="stv-footer__top-long">{{ topLabel }}</span><span class="stv-footer__top-short">{{ topShort }}</span><span aria-hidden="true"> ↑</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<style>
.stv-footer {
  --_gutter: var(--space-gutter);
  container: stv-footer / inline-size;
  background: var(--color-paper);
  color: var(--color-ink);
}
.stv-footer__inner {
  box-sizing: border-box;
  max-width: calc(var(--size-container) + 2 * var(--_gutter));
  margin: 0 auto;
  padding: 24px var(--_gutter) 0;
}
.stv-footer__big {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  column-gap: 32px;
  margin: 0;
  padding-bottom: 64px;
}
.stv-footer__gh {
  margin-left: auto;
  text-align: right;
}
.stv-footer__link {
  color: inherit;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
}
@media (hover: hover) and (pointer: fine) {
  .stv-footer__link:hover {
    text-decoration: underline;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 4px;
  }
}
@media (hover: hover) and (pointer: fine) {
  .stv-footer__gh:hover {
    text-decoration-thickness: 3px;
    text-underline-offset: 8px;
  }
}
.stv-footer__link:focus {
  outline: none;
}
.stv-footer__link:focus-visible {
  outline: var(--border-focus) solid var(--color-state-focus);
  outline-offset: var(--border-focus-offset);
}
.stv-footer__rule {
  height: var(--size-line);
  margin: 0;
  border: 0;
  background: var(--color-ink);
}
.stv-footer__small {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 14px 24px;
  padding: 24px 0 48px;
}
.stv-footer__copy {
  margin: 0;
  color: var(--color-grey-500);
}
.stv-footer__legal {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.stv-footer__top-short {
  display: none;
}

/* Mobile: MORE, then the link right-aligned on two lines; small print stacked, legal links first. */
@container stv-footer (max-width: 767.98px) {
  .stv-footer__inner {
    --_gutter: 16px;
    padding-top: 20px;
  }
  .stv-footer__big {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    padding-bottom: 46px;
    /* Never wider than the column: STEVIASOURCE fits down to 320 px. */
    font-size: min(var(--type-footer), 12.4cqw);
    line-height: 1.05;
  }
  .stv-footer__gh {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }
  .stv-footer__gh wbr {
    display: none;
  }
  .stv-footer__small {
    flex-direction: column-reverse;
    align-items: flex-start;
    padding: 20px 0 32px;
  }
  .stv-footer__legal {
    gap: 8px 24px;
  }
  .stv-footer__top-long {
    display: none;
  }
  .stv-footer__top-short {
    display: inline;
  }
}
</style>
