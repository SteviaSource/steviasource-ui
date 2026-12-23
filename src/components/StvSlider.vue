<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Tone } from '../types'

/**
 * StvSlider: a value on a line. Label left and value right above a 2 px track with a square thumb.
 * A native range input: the arrow keys, Page Up / Down, Home and End, touch and screen readers work as usual.
 * The part between `origin` and the thumb is drawn thick; `origin` defaults to `min`, set it to 0 for a range that
 * goes both ways (left / right): a tick marks it on the track.
 * `valueText` is the value as shown and read out ("60 %", "Left, 40 %"); without it the plain number.
 */
const props = withDefaults(
  defineProps<{
    /** Visible label, also the accessible name. */
    label?: string
    min?: number
    max?: number
    step?: number
    /** Where the thick part starts; default `min`. */
    origin?: number
    /** The value as text, shown at the right and read by screen readers. */
    valueText?: string
    /** Paper on light cells, ink on ink cells. */
    tone?: Tone
    disabled?: boolean
  }>(),
  { label: 'Value', min: 0, max: 100, step: 1, origin: undefined, valueText: undefined, tone: 'paper', disabled: false },
)

/** The value (v-model). */
const model = defineModel<number>({ default: 0 })

const id = useId()
const share = (v: number) => (props.max > props.min ? Math.min(1, Math.max(0, (v - props.min) / (props.max - props.min))) : 0)
const at = computed(() => share(model.value))
const from = computed(() => share(props.origin ?? props.min))
const style = computed(() => ({
  '--_from': String(Math.min(at.value, from.value)),
  '--_to': String(Math.max(at.value, from.value)),
  '--_origin': String(from.value),
}))
const text = computed(() => props.valueText ?? String(model.value))
const hasOrigin = computed(() => from.value > 0 && from.value < 1)
</script>

<template>
  <div :class="['stv-slider', `stv-slider--${tone}`, { 'is-disabled': disabled, 'has-origin': hasOrigin }]" :style="style">
    <div class="stv-slider__head">
      <label class="stv-slider__label text-label-caps" :for="id">{{ label }}</label>
      <span class="stv-slider__value text-mono-date" aria-hidden="true">{{ text }}</span>
    </div>
    <div class="stv-slider__box">
      <input
        :id="id"
        v-model.number="model"
        class="stv-slider__input"
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        :aria-valuetext="valueText"
      />
    </div>
  </div>
</template>

<style>
.stv-slider {
  --_fg: var(--color-ink);
  --_bg: var(--color-paper);
  --_label: var(--color-grey-500);
  --_line: var(--color-grey-300);
  --_ring: var(--color-state-focus);
  --_thumb: 16px;

  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  color: var(--_fg);
}
.stv-slider--ink {
  --_fg: var(--color-paper);
  --_bg: var(--color-ink);
  --_label: var(--color-grey-300);
  --_line: var(--color-grey-500);
  --_ring: var(--color-state-focus-on-ink);
}
.stv-slider__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.stv-slider__label {
  color: var(--_label);
}
.stv-slider__value {
  white-space: nowrap;
}

/* The track is drawn on the box, below the transparent input: a hairline over the full width, the thick part from
   the origin to the thumb's centre and the origin's tick. The thumb's centre runs from half a thumb to 100 % minus
   half a thumb, so both follow the same formula. */
.stv-slider__box {
  position: relative;
  height: 28px;
}
.stv-slider__box::before,
.stv-slider__box::after {
  content: '';
  pointer-events: none;
}
.stv-slider__box::before {
  position: absolute;
  inset: calc(50% - 1px) 0 auto;
  height: 2px;
  background: var(--_line);
}
.stv-slider.has-origin .stv-slider__box::before {
  height: 10px;
  top: calc(50% - 5px);
  background:
    linear-gradient(var(--_line), var(--_line)) 0 50% / 100% 2px no-repeat,
    linear-gradient(var(--_line), var(--_line)) calc(var(--_thumb) / 2 - 1px + var(--_origin) * (100% - var(--_thumb) + 2px)) 0 / 2px 100% no-repeat;
}
.stv-slider__box::after {
  position: absolute;
  top: calc(50% - 2px);
  left: calc(var(--_thumb) / 2 + var(--_from) * (100% - var(--_thumb)));
  width: calc((var(--_to) - var(--_from)) * (100% - var(--_thumb)));
  height: 4px;
  background: var(--_fg);
}
.stv-slider__input {
  -webkit-appearance: none;
  appearance: none;
  position: relative;
  z-index: 1;
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  margin: 0;
  background: transparent;
  cursor: pointer;
  /* A vertical swipe that starts on the slider still scrolls the page. */
  touch-action: pan-y;
  -webkit-tap-highlight-color: transparent;
}
.stv-slider__input::-webkit-slider-runnable-track {
  height: var(--_thumb);
  background: transparent;
}
.stv-slider__input::-moz-range-track {
  height: var(--_thumb);
  background: transparent;
}
.stv-slider__input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  box-sizing: border-box;
  width: var(--_thumb);
  height: var(--_thumb);
  border: 2px solid var(--_fg);
  border-radius: var(--radius-none);
  background: var(--_fg);
}
.stv-slider__input::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--_thumb);
  height: var(--_thumb);
  border: 2px solid var(--_fg);
  border-radius: var(--radius-none);
  background: var(--_fg);
}
/* Hover inverts the thumb, like the primary button. */
@media (hover: hover) and (pointer: fine) {
  .stv-slider__input:not(:disabled):hover::-webkit-slider-thumb {
    background: var(--_bg);
  }
  .stv-slider__input:not(:disabled):hover::-moz-range-thumb {
    background: var(--_bg);
  }
}
/* Touch: 44 px tall and a larger thumb. */
@media (pointer: coarse) {
  .stv-slider {
    --_thumb: 24px;
  }
  .stv-slider__box {
    height: 44px;
  }
}

/* Focus: 2 px ring 2 px outside, keyboard only. */
.stv-slider__input:focus {
  outline: none;
}
.stv-slider__input:focus-visible {
  outline: var(--border-focus) solid var(--_ring);
  outline-offset: var(--border-focus-offset);
}

.stv-slider.is-disabled {
  --_fg: var(--color-state-disabled-text);
  --_line: var(--color-state-disabled);
}
.stv-slider--ink.is-disabled {
  --_fg: var(--color-state-disabled-text-on-ink);
  --_line: var(--color-state-disabled-on-ink);
}
.stv-slider.is-disabled .stv-slider__input {
  cursor: not-allowed;
}
</style>
