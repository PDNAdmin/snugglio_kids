// Small shared handle on the Lenis instance (null when reduced motion is on).
export const scroller = {
  lenis: null,
  to(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (!el) return
    const offset = -(document.querySelector('[data-header]')?.offsetHeight ?? 80) - 12
    if (this.lenis) this.lenis.scrollTo(el, { offset, duration: 1.2 })
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'auto' })
  },
  lock() { this.lenis?.stop(); document.documentElement.style.overflow = 'hidden' },
  unlock() { this.lenis?.start(); document.documentElement.style.overflow = '' },
}
