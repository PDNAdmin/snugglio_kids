import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { mm } from '../lib/motion.js'

export function marquee() {
  const track = document.querySelector('[data-marquee]')
  if (!track) return
  const media = gsap.matchMedia()
  media.add(mm.motion, () => {
    const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 })
    loop.totalTime(loop.duration() * 500) // room to run backwards
    let dir = 1
    let speed
    const st = ScrollTrigger.create({
      trigger: track, start: 'top bottom', end: 'bottom top',
      onToggle: self => (self.isActive ? loop.resume() : loop.pause()),
      onUpdate: self => {
        dir = self.direction
        const boost = gsap.utils.clamp(0, 5, Math.abs(self.getVelocity()) / 400)
        speed?.kill()
        speed = gsap.timeline()
          .to(loop, { timeScale: dir * (1 + boost), duration: 0.25, ease: 'power2.out' })
          .to(loop, { timeScale: dir, duration: 1.2, ease: 'power2.out' })
      },
    })
    return () => st.kill()
  })
}
