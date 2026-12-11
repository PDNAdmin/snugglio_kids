import gsap from 'gsap'
import { mm } from '../lib/motion.js'

export function why() {
  const section = document.querySelector('[data-why]')
  const items = [...section.querySelectorAll('[data-why-item]')]
  const media = gsap.matchMedia()

  // Desktop: short pin, the three points step in one by one
  media.add(mm.desktop, () => {
    gsap.set(items, { autoAlpha: 0.18, y: 50 })
    const tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top top', end: '+=140%', pin: true, scrub: 0.6, anticipatePin: 1 },
    })
    items.forEach((item, i) => {
      const icon = item.querySelector('.why-icon')
      tl.to(item, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }, i * 0.9)
        .from(icon, { scale: 0.4, rotate: -25, duration: 0.8, ease: 'back.out(2.2)' }, i * 0.9 + 0.15)
    })
    tl.to({}, { duration: 0.5 }) // short hold at the end
  })

  // Mobile: simple staggered entrance, no pinning
  media.add(mm.mobile, () => {
    items.forEach(item => {
      gsap.from(item, {
        y: 60, autoAlpha: 0, duration: 0.9, ease: 'expo.out',
        scrollTrigger: { trigger: item, start: 'top 88%', once: true },
      })
    })
  })
}
