'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Lenis (desktop smooth scrolling) keeps its own position, so it has to be told too.
function toTop() {
  const lenis = (window as any).__lenis
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}

export default function ScrollToTop() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.location.hash) return
    toTop()
    // once more after the new page has laid out (it is often taller than the loading placeholder)
    const id = requestAnimationFrame(toTop)
    return () => cancelAnimationFrame(id)
  }, [pathname])

  // a link to the page you are already on (common in the footer) does not change the path
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement).closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.origin !== window.location.origin || a.hash) return
      if (a.pathname === window.location.pathname && a.search === window.location.search) setTimeout(toTop, 0)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  return null
}
