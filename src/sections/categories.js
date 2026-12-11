import gsap from 'gsap'
import { animate, hover } from 'motion'
import { mm, spring, finePointer, reduced } from '../lib/motion.js'

export function categories() {
  const wraps = document.querySelectorAll('[data-reveal-card]')

  // Enter: GSAP on the outer wrapper
  gsap.matchMedia().add(mm.motion, () => {
    gsap.from(wraps, {
      y: 90, rotate: (i) => [-3, 2, -2][i] ?? 0, autoAlpha: 0,
      duration: 1, ease: 'expo.out', stagger: 0.09,
      scrollTrigger: { trigger: '.cat-grid', start: 'top 82%', once: true },
    })
  })

  // Hover: Motion on the inner card (never the same element as GSAP)
  if (reduced() || !finePointer()) return
  document.querySelectorAll('.cat-card').forEach(card => {
    const tilt = parseFloat(card.dataset.tilt || 2)
    const art = card.querySelector('[data-hop]')
    hover(card, () => {
      animate(card, { rotate: tilt, y: -8 }, spring)
      animate(art, { y: [0, -18, 0], rotate: [0, tilt * -2, 0] }, { duration: 0.55, ease: [0.3, 1.4, 0.5, 1] })
      return () => animate(card, { rotate: 0, y: 0 }, spring)
    })
  })
}
