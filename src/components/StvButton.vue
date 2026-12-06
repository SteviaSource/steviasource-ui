<script setup lang="ts">
import { computed } from 'vue'
import type { ButtonIcon, ButtonSize, ButtonVariant, Tone } from '../types'
import { useStvLink } from '../link'

/**
 * Button (FigCraft "Button", 48 variants).
 * One primary action per cell; secondary next to it; text for quiet links.
 * The arrow says where it goes: → on the page, ↗ external, ↓ download.
 */
const props = withDefaults(
  defineProps<{
    /** Style: primary (filled), secondary (outlined), text (underlined link look). */
    variant?: ButtonVariant
    /** Paper on light cells, ink on ink cells. */
    tone?: Tone
    /** L = 52 px, S = 38 px tall. */
    size?: ButtonSize
    /** Disabled look, no hover. On a link the href is dropped. */
    disabled?: boolean
    /** Label text; the default slot overrides it. */
    label?: string
    /** Trailing arrow; null hides it. */
    icon?: ButtonIcon | null
    /** Renders a link (`<a>`) instead of a `<button>`. */
    href?: string
    /** Location in the app ("/#contact", "#process"): a link routed with vue-router (plain href without it); wins over `href`. */
    to?: string
    /** Button type when rendered as a `<button>`. */
    type?: 'button' | 'submit' | 'reset'
  }>(),
  {
    variant: 'primary',
    tone: 'paper',
    size: 'l',
    disabled: false,
    label: 'Button',
    icon: '↗',
    href: undefined,
    to: undefined,
    type: 'button',
  },
)

const isLink = computed(() => props.href !== undefined || props.to !== undefined)
const { href: linkHref, onClick } = useStvLink(() => props.to, () => props.href)
const classes = computed(() => [
  'stv-button',
  `stv-button--${props.variant}`,
  `stv-button--${props.tone}`,
  `stv-button--${props.size}`,
  { 'is-disabled': props.disabled },
])
</script>

<template>
  <a
    v-if="isLink"
    :class="classes"
    :href="disabled ? undefined : linkHref"
    :aria-disabled="disabled || undefined"
    :role="disabled ? 'link' : undefined"
    :tabindex="disabled ? -1 : undefined"
    @click="onClick"
  >
    <span class="stv-button__label"><slot>{{ label }}</slot></span>
    <span v-if="icon" class="stv-button__icon" aria-hidden="true">{{ icon }}</span>
  </a>
  <button v-else :class="classes" :type="type" :disabled="disabled">
    <span class="stv-button__label"><slot>{{ label }}</slot></span>
    <span v-if="icon" class="stv-button__icon" aria-hidden="true">{{ icon }}</span>
  </button>
</template>

<style>
.stv-button {
  /* Per tone: --_fg main colour, --_bg the tone's own background, --_ring focus ring. */
  --_fg: var(--color-ink);
  --_bg: var(--color-paper);
  --_ring: var(--color-state-focus);
  --_line-off: var(--color-state-disabled);
  --_text-off: var(--color-state-disabled-text);

  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 0;
  border: var(--size-line) solid transparent;
  border-radius: var(--radius-none);
  font-family: var(--font-mono);
  font-weight: 700;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.stv-button--ink {
  --_fg: var(--color-paper);
  --_bg: var(--color-ink);
  --_ring: var(--color-state-focus-on-ink);
  --_line-off: var(--color-state-disabled-on-ink);
  --_text-off: var(--color-state-disabled-text-on-ink);
}

/* Size: L 52 px (padding 18 / 24, UI/Button), S 38 px (12 / 16, UI/Button S).
   The border sits inside the padding so outlined and filled buttons are the same size. */
.stv-button--l {
  min-height: 52px;
  padding: calc(18px - var(--size-line)) calc(24px - var(--size-line));
  font-size: 14px;
  line-height: 16px;
  letter-spacing: 0.06em;
}
.stv-button--s {
  gap: 10px;
  min-height: 38px;
  padding: calc(12px - var(--size-line)) calc(16px - var(--size-line));
  font-size: 12px;
  line-height: 14px;
  letter-spacing: 0.06em;
}
.stv-button--text {
  padding-left: 0;
  padding-right: 0;
}

/* Primary: filled with the main colour; hover inverts to an outline. */
.stv-button--primary {
  background: var(--_fg);
  color: var(--_bg);
}
@media (hover: hover) and (pointer: fine) {
  .stv-button--primary:hover {
    background: var(--_bg);
    border-color: var(--_fg);
    color: var(--_fg);
  }
}

/* Secondary: outlined; hover fills. */
.stv-button--secondary {
  background: var(--_bg);
  border-color: var(--_fg);
  color: var(--_fg);
}
@media (hover: hover) and (pointer: fine) {
  .stv-button--secondary:hover {
    background: var(--_fg);
    color: var(--_bg);
  }
}

/* Text: underlined label (2 px, 6 px offset); hover drops the underline and moves the arrow 4 px. */
.stv-button--text {
  background: transparent;
  color: var(--_fg);
}
.stv-button--text .stv-button__label {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}
@media (hover: hover) and (pointer: fine) {
  .stv-button--text:hover .stv-button__label {
    text-decoration: none;
  }
}
.stv-button__icon {
  display: inline-block;
}
/* The 4 px nudge is hover motion: pointer devices only (a tap on touch would leave it stuck). */
@media (hover: hover) and (pointer: fine) {
  .stv-button--text:hover .stv-button__icon {
    transform: translateX(4px);
  }
}

/* Motion (tokens in tokens.css). Press: primary and secondary shrink to --scale-press while held, so the
   button answers the click before the page does. Colour changes on hover stay instant (brutalist inversion).
   Reduced motion: no transforms animate and nothing scales; the hover nudge still applies, without a slide. */
@media (prefers-reduced-motion: no-preference) {
  .stv-button__icon {
    transition: transform var(--duration-hover) var(--ease-out);
  }
  .stv-button--primary,
  .stv-button--secondary {
    transition: transform var(--duration-press) var(--ease-out);
  }
  .stv-button--primary:not(.is-disabled):active,
  .stv-button--secondary:not(.is-disabled):active {
    transform: scale(var(--scale-press));
  }
}

/* Focus: 2 px ring 2 px outside, keyboard only. */
.stv-button:focus {
  outline: none;
}
.stv-button:focus-visible {
  outline: var(--border-focus) solid var(--_ring);
  outline-offset: var(--border-focus-offset);
}

/* Disabled: tone background, disabled outline (none for text), disabled label; no hover. */
.stv-button.is-disabled,
.stv-button.is-disabled:hover {
  background: var(--_bg);
  border-color: var(--_line-off);
  color: var(--_text-off);
  cursor: not-allowed;
}
.stv-button--text.is-disabled,
.stv-button--text.is-disabled:hover {
  background: transparent;
  border-color: transparent;
}
.stv-button--text.is-disabled .stv-button__label {
  text-decoration: none;
}
.stv-button.is-disabled .stv-button__icon {
  transform: none;
}
</style>
