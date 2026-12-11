import { animate, hover, press } from 'motion'

// Shared motion tokens (see BRAND.md → Motion)
export const ease = { out: 'expo.out', soft: 'power3.out', back: 'back.out(2)' }
export const dur = { enter: 0.8, ui: 0.25 }
export const stagger = 0.06
export const spring = { type: 'spring', stiffness: 400, damping: 30 }
export const bouncy = { type: 'spring', stiffness: 500, damping: 18 }

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches

export const mm = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
}

/** Press + hover feedback on buttons (Framer Motion, vanilla API). */
export function buttonFeel(root = document) {
  if (reduced()) return
  const targets = root.querySelectorAll('.btn:not([data-magnetic]), .add, .icon-btn, .cart-btn, .menu-btn, .fav, .tab')
  targets.forEach(el => {
    if (el.dataset.feel) return
    el.dataset.feel = '1'
    press(el, () => {
      animate(el, { scale: 0.95 }, { duration: 0.12 })
      return () => animate(el, { scale: 1 }, bouncy)
    })
    if (el.classList.contains('btn') && finePointer()) {
      hover(el, () => {
        animate(el, { y: -2 }, spring)
        return () => animate(el, { y: 0 }, spring)
      })
    }
  })
}

/** Magnetic pull for the single main CTA (desktop only). */
export function magnetic(el, strength = 0.35) {
  if (!el || reduced() || !finePointer()) return
  press(el, () => {
    animate(el, { scale: 0.95 }, { duration: 0.12 })
    return () => animate(el, { scale: 1 }, bouncy)
  })
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect()
    const x = (e.clientX - (r.left + r.width / 2)) * strength
    const y = (e.clientY - (r.top + r.height / 2)) * strength
    animate(el, { x, y }, { type: 'spring', stiffness: 300, damping: 20 })
  })
  el.addEventListener('pointerleave', () => animate(el, { x: 0, y: 0 }, bouncy))
}
