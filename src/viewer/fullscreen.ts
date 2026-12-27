import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Fullscreen of a viewer's stage (shared by StvSTLViewer and StvPrintViewer): the browser's own where it exists, else a
 * fixed layer over the page. Esc leaves both, and focus goes back to the Fullscreen button.
 */
export function useViewerFullscreen(stage: Readonly<Ref<HTMLElement | null>>, button: Readonly<Ref<HTMLElement | null>>) {
  const nativeFs = ref(false)
  const pseudoFs = ref(false)
  const isFullscreen = computed(() => nativeFs.value || pseudoFs.value)
  async function enterFullscreen() {
    const el = stage.value
    if (!el || isFullscreen.value) return
    if (document.fullscreenEnabled && el.requestFullscreen) {
      try {
        await el.requestFullscreen()
        return
      } catch {
        /* fall back below */
      }
    }
    pseudoFs.value = true
    document.documentElement.style.overflow = 'hidden'
  }
  async function exitFullscreen() {
    if (pseudoFs.value) {
      pseudoFs.value = false
      document.documentElement.style.overflow = ''
      button.value?.focus()
    } else if (document.fullscreenElement) {
      await document.exitFullscreen()
    }
  }
  const toggleFullscreen = () => (isFullscreen.value ? exitFullscreen() : enterFullscreen())
  function onFullscreenChange() {
    const on = !!stage.value && document.fullscreenElement === stage.value
    const was = nativeFs.value
    nativeFs.value = on
    // After the browser has restored its own focus.
    if (was && !on) setTimeout(() => button.value?.focus())
  }
  /** Esc: browsers leave native fullscreen themselves (the key isn't delivered); this covers the fallback and
   * environments that do deliver it. */
  function onDocKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && isFullscreen.value) exitFullscreen()
  }
  onMounted(() => {
    document.addEventListener('fullscreenchange', onFullscreenChange)
    document.addEventListener('keydown', onDocKey)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', onFullscreenChange)
    document.removeEventListener('keydown', onDocKey)
    if (pseudoFs.value) document.documentElement.style.overflow = ''
    if (document.fullscreenElement && document.fullscreenElement === stage.value) document.exitFullscreen().catch(() => {})
  })
  return { isFullscreen, pseudoFs, enterFullscreen, exitFullscreen, toggleFullscreen }
}
