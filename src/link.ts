import { computed, getCurrentInstance } from 'vue'

/**
 * Router support for the library's links, without a dependency on vue-router.
 *
 * Components that render a link take `href` (always a plain link) and `to` (a location in the app). A `to` is
 * routed when the app has vue-router installed (`app.use(router)`), and is a plain `<a href>` otherwise:
 * - "/…" (e.g. "/projects/todoz", "/#projects") is a route, so no page reload;
 * - "#…" is an anchor on the current page, routed too (a native hash jump would go around the router, which then
 *   restores the old scroll position over it);
 * - anything else ("https:", "mailto:", files) stays a plain link.
 * The rendered href is the router's (base path included). A click with a modifier key, a middle click, a link with
 * `target` or `download` and a click already handled stay with the browser. Clicking a link to the page you are on
 * (e.g. "Projects" twice) scrolls to its anchor instead, since the router would ignore it: smoothly, or at once
 * with reduced motion, below a sticky header when the page sets `scroll-padding-top`.
 */

/** The part of a vue-router Router this needs (structural, so vue-router stays optional). */
interface StvRouter {
  currentRoute: { value: { path: string; fullPath: string } }
  resolve(to: string | { path: string; hash: string }): { href: string; fullPath: string; hash: string }
  push(to: string | { path: string; hash: string }): Promise<unknown>
}

type Target = string | { path: string; hash: string }

/** Route for a `to`, or null for a plain link (see above). */
export function stvRouteTarget(to: string, currentPath: string): Target | null {
  if (to.startsWith('#')) return { path: currentPath, hash: to === '#' ? '' : to }
  if (to.startsWith('/') && !to.startsWith('//')) return to
  return null
}

/** True for clicks the browser should handle itself (new tab, modifier keys, already handled). */
export function stvIsPlainClick(e: MouseEvent): boolean {
  return !(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Scroll to the element named by `hash`, or to the top (already on that page). */
function scrollToHash(hash: string) {
  const behavior: ScrollBehavior = reducedMotion() ? 'instant' : 'smooth'
  const el = hash && hash !== '#' ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
  if (el) el.scrollIntoView({ behavior, block: 'start' })
  else window.scrollTo({ top: 0, behavior })
}

/** The app's router, when vue-router is installed. Call in setup. */
function useRouter(): StvRouter | null {
  const router = getCurrentInstance()?.appContext.config.globalProperties.$router as StvRouter | undefined
  return router && typeof router.resolve === 'function' ? router : null
}

/**
 * Links of a component: `href(to, href)` is what the `<a>` renders, `onClick(e, to)` routes a plain click on a routed
 * `to`. Call in setup; works for one link or a list (nav, footer).
 */
export function useStvLinks() {
  const router = useRouter()
  const route = (to: string | null | undefined) => (to && router ? stvRouteTarget(to, router.currentRoute.value.path) : null)
  return {
    href(to?: string | null, href?: string | null): string | undefined {
      const t = route(to)
      // An anchor on this page keeps its "#…" href; a route gets the router's (base path included).
      if (t && router && !to!.startsWith('#')) return router.resolve(t).href
      return to ?? href ?? undefined
    },
    onClick(e: MouseEvent, to?: string | null) {
      const t = route(to)
      if (!t || !router || !stvIsPlainClick(e)) return
      const a = e.currentTarget as HTMLAnchorElement | null
      if (a?.target || a?.hasAttribute('download')) return
      e.preventDefault()
      const r = router.resolve(t)
      if (r.fullPath === router.currentRoute.value.fullPath) scrollToHash(r.hash)
      else void router.push(t)
    },
  }
}

/** One link: `to` and `href` getters of the props (`to` wins). */
export function useStvLink(to: () => string | null | undefined, href: () => string | null | undefined = () => undefined) {
  const links = useStvLinks()
  return {
    href: computed(() => links.href(to(), href())),
    onClick: (e: MouseEvent) => links.onClick(e, to()),
  }
}
