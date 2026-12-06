<script setup lang="ts">
/** Page frame for stories: the site's gutter and container, like the FigCraft boards. */
withDefaults(defineProps<{ tone?: 'paper' | 'ink' }>(), { tone: 'paper' })
</script>

<template>
  <div :class="['doc-page', `doc-page--${tone}`]">
    <div class="doc-page__container"><slot /></div>
  </div>
</template>

<style>
/* No min-height here: in docs pages the stories render inline and must hug their content.
 * Only an ink page fills the story canvas, so the paper canvas does not show below it. */
.doc-page {
  box-sizing: border-box;
  /* The site gutter, narrowed when the Storybook canvas (with sidebar) is smaller than the page. */
  padding: 48px clamp(16px, 4%, var(--space-gutter)) 64px;
  background: var(--color-paper);
  color: var(--color-ink);
}
.doc-page--ink {
  background: var(--color-ink);
  color: var(--color-paper);
}
.sb-show-main .doc-page--ink {
  min-height: 100vh;
}
.docs-story .doc-page {
  min-height: 0;
  padding: 32px clamp(16px, 4%, 40px);
}
.doc-page__container {
  max-width: var(--size-container);
  margin: 0 auto;
  /* Wide boards size themselves to the canvas (cqw units), fluid up to the 1310 container. */
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: var(--space-head);
}
.doc-page__container > * + .stv-section-header {
  margin-top: calc(var(--space-section) - var(--space-head));
}
</style>
