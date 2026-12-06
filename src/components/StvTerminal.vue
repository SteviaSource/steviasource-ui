<script setup lang="ts">
import type { TerminalLine } from '../types'

/**
 * StvTerminal (FigCraft "Terminal Window"): a macOS-style terminal for the StvCard media slot.
 * Title bar with three dots and a centred title, then the lines in Hack: prompts in grey-500, output in
 * paper, muted output in grey-300, an optional block cursor. Lines do not wrap; long ones are cut off.
 * It fills the width of its parent.
 */
defineProps<{
  title: string
  lines: readonly TerminalLine[]
}>()
</script>

<template>
  <figure class="stv-term">
    <figcaption class="stv-term__bar">
      <span class="stv-term__dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="stv-term__title">{{ title }}</span>
    </figcaption>
    <pre class="stv-term__out"><template v-for="(l, i) in lines" :key="i"><span v-if="l.prompt" class="stv-term__prompt">{{ l.prompt }}</span><span v-if="l.cursor" class="stv-term__cursor" aria-hidden="true">{{ l.text || '█' }}</span><span v-else :class="{ 'stv-term__muted': l.muted }">{{ l.text }}</span>{{ i < lines.length - 1 ? '\n' : '' }}</template></pre>
  </figure>
</template>

<style>
.stv-term {
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  overflow: hidden;
  border: var(--border-tag) solid var(--color-line-on-ink);
  border-radius: var(--radius-tile);
  background: var(--color-ink);
  font-family: var(--font-mono);
}
.stv-term__bar {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 14px;
  padding: 9px 12px;
  border-bottom: var(--border-hairline) solid var(--color-line-on-ink);
  color: var(--color-grey-300);
  font-size: 10px;
  line-height: 14px;
}
.stv-term__dots {
  display: flex;
  gap: 6px;
}
.stv-term__dots i {
  box-sizing: border-box;
  width: 7px;
  height: 7px;
  border: 1.2px solid var(--color-line-on-ink);
  border-radius: 50%;
}
.stv-term__title {
  position: absolute;
  inset: 0 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  white-space: nowrap;
}
.stv-term__out {
  margin: 0;
  padding: 12px 14px 14px;
  overflow: hidden;
  color: var(--color-paper);
  font: inherit;
  font-size: 11.2px;
  line-height: 18px;
  white-space: pre;
}
.stv-term__prompt {
  color: var(--color-grey-500);
}
.stv-term__muted {
  color: var(--color-grey-300);
}
</style>
