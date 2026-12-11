import gsap from 'gsap'
import { mm, finePointer } from '../lib/motion.js'

export function shopper() {
  const panel = document.querySelector('[data-shopper]')
  const mascot = panel.querySelector('[data-shopper-mascot]')

  gsap.matchMedia().add(mm.motion, () => {
    gsap.from(panel, {
      y: 80, scale: 0.96, autoAlpha: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: panel, start: 'top 85%', once: true },
    })
    gsap.from(mascot, {
      xPercent: 30, rotate: 12, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: panel, start: 'top 70%', once: true },
    })

    if (!finePointer()) return
    // The mascot leans toward the pointer while it "searches"
    const x = gsap.quickTo(mascot, 'x', { duration: 0.8, ease: 'power3.out' })
    const r = gsap.quickTo(mascot, 'rotation', { duration: 0.8, ease: 'power3.out' })
    const move = e => {
      const b = panel.getBoundingClientRect()
      const nx = (e.clientX - b.left) / b.width - 0.5
      x(nx * 16); r(nx * 8)
    }
    const leave = () => { x(0); r(0) }
    panel.addEventListener('pointermove', move)
    panel.addEventListener('pointerleave', leave)
    return () => { panel.removeEventListener('pointermove', move); panel.removeEventListener('pointerleave', leave) }
  })
}
