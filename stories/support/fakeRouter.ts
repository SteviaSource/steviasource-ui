import { getCurrentInstance, onBeforeUnmount, ref } from 'vue'

/**
 * A stand-in for vue-router in stories: the part the library's `to` links use (currentRoute, resolve, push), on
 * `app.config.globalProperties.$router` for as long as the calling component is mounted. Every push is logged.
 */
export function useFakeRouter(start = '/page') {
  const props = getCurrentInstance()!.appContext.config.globalProperties as Record<string, unknown>
  const before = props.$router
  const parse = (to: string | { path: string; hash: string }) => {
    if (typeof to !== 'string') return { path: to.path, hash: to.hash }
    const i = to.indexOf('#')
    return i < 0 ? { path: to, hash: '' } : { path: to.slice(0, i) || '/', hash: to.slice(i) }
  }
  const at = (to: string | { path: string; hash: string }) => {
    const { path, hash } = parse(to)
    return { path, hash, fullPath: path + hash, href: path + hash }
  }
  const currentRoute = ref(at(start))
  const log = ref<string[]>([])
  props.$router = {
    currentRoute,
    resolve: at,
    push(to: string | { path: string; hash: string }) {
      currentRoute.value = at(to)
      log.value.push(`push ${currentRoute.value.fullPath}`)
      return Promise.resolve()
    },
  }
  onBeforeUnmount(() => {
    props.$router = before
  })
  return { log, currentRoute }
}
