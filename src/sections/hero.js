import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { mm, finePointer, magnetic } from '../lib/motion.js'
import { asset } from '../lib/svg.js'

/** Swap the hero <img> for the inline layered SVG so its parts can move. */
async function inlineMascot(holder) {
  const img = holder.querySelector('img')
  try {
    const res = await Promise.race([
      fetch(asset('mascot-hero.svg')),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 1500)),
    ])
    const text = await res.text()
    if (!text.includes('<svg')) throw new Error('not svg')
    const wrap = document.createElement('div')
    wrap.innerHTML = text.trim()
    const svg = wrap.querySelector('svg')
    svg.setAttribute('role', 'img')
    svg.setAttribute('aria-label', img.alt)
    svg.removeAttribute('aria-hidden')
    img.replaceWith(svg)
    return svg
  } catch {
    return img
  }
}

const waitFonts = () => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise(r => setTimeout(r, 1200))])

export async function hero() {
  const section = document.querySelector('.hero')
  const holder = section.querySelector('[data-hero-mascot]')
  const [svg] = await Promise.all([inlineMascot(holder), waitFonts()])
  const parts = svg.tagName === 'svg'
    ? { arm: svg.querySelector('#arm-wave'), eyes: svg.querySelector('#eyes'), pupils: svg.querySelector('#pupils') }
    : {}

  magnetic(section.querySelector('[data-magnetic]'))

  const media = gsap.matchMedia()

  media.add(mm.reduced, () => {
    gsap.set(section.querySelectorAll('[data-hero-pop], [data-hero-copy], .ln-i, [data-hero-mascot]'), { autoAlpha: 1 })
  })

  media.add(mm.motion, () => {
    const lines = section.querySelectorAll('.ln-i')
    const pops = section.querySelectorAll('[data-hero-pop]')
    const copy = section.querySelectorAll('[data-hero-copy]')
    const marker = section.querySelector('[data-marker]')

    // ---- Entrance: one big moment ----
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.set([holder, ...lines, ...copy, ...pops], { autoAlpha: 1 })
      .from(lines, { yPercent: 115, rotate: 3, duration: 1.05, stagger: 0.08 }, 0)
      .from(marker, { scaleX: 0, duration: 0.7, ease: 'power3.inOut' }, 0.55)
      // mascot: drop → squash → stretch → settle
      .from(svg, { y: '-70vh', duration: 0.55, ease: 'power2.in', transformOrigin: '50% 100%' }, 0.15)
      .to(svg, { scaleX: 1.14, scaleY: 0.84, duration: 0.11, ease: 'power1.out', transformOrigin: '50% 100%' })
      .to(svg, { scaleX: 0.95, scaleY: 1.07, duration: 0.16, ease: 'power1.out' })
      .to(svg, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' })
      .from(copy, { y: 28, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.7)
      .from(pops, { scale: 0, rotate: -40, duration: 0.6, ease: 'back.out(2.4)', stagger: 0.07 }, 0.95)

    // ---- Idle (paused when hero is off screen) ----
    const idle = []
    idle.push(gsap.to(holder, { y: -6, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }))

    let wave
    if (parts.arm) {
      wave = gsap.timeline({ paused: true })
        .to(parts.arm, { rotation: -22, svgOrigin: '44 55', duration: 0.18, ease: 'power2.out' })
        .to(parts.arm, { rotation: 14, svgOrigin: '44 55', duration: 0.22, ease: 'sine.inOut', yoyo: true, repeat: 3 })
        .to(parts.arm, { rotation: 0, svgOrigin: '44 55', duration: 0.5, ease: 'elastic.out(1, .5)' })
      tl.add(() => wave.restart(), '>-0.2')
      holder.addEventListener('pointerenter', () => { if (!wave.isActive()) wave.restart() })
    }

    let blinkCall
    if (parts.eyes) {
      const blink = () => {
        gsap.timeline()
          .to(parts.eyes, { scaleY: 0.1, transformOrigin: '50% 55%', duration: 0.07, ease: 'power1.in' })
          .to(parts.eyes, { scaleY: 1, duration: 0.12, ease: 'power1.out' })
        blinkCall = gsap.delayedCall(gsap.utils.random(2.8, 5), blink)
      }
      blinkCall = gsap.delayedCall(2.4, blink)
    }

    // Badge: slow spin, nudged by scroll speed
    const badge = section.querySelector('.badge-ring')
    const spin = gsap.to(badge, { rotation: 360, duration: 26, ease: 'none', repeat: -1, transformOrigin: '50% 50%' })
    idle.push(spin)

    const st = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom top',
      onToggle: self => {
        idle.forEach(t => (self.isActive ? t.play() : t.pause()))
        blinkCall && (self.isActive ? blinkCall.resume() : blinkCall.pause())
      },
      onUpdate: self => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300)
        gsap.to(spin, { timeScale: 1 + Math.abs(v), duration: 0.2, overwrite: true })
        gsap.to(spin, { timeScale: 1, duration: 1.2, delay: 0.2, overwrite: false })
      },
    })
    idle.forEach(t => t.play())

    // Pointer: stars drift, pupils follow (desktop only)
    let onMove
    if (finePointer()) {
      const stars = [...section.querySelectorAll('.hero-star')].map(el => ({
        depth: parseFloat(el.dataset.depth || 1),
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
      }))
      const px = parts.pupils && gsap.quickTo(parts.pupils, 'x', { duration: 0.4, ease: 'power3.out' })
      const py = parts.pupils && gsap.quickTo(parts.pupils, 'y', { duration: 0.4, ease: 'power3.out' })
      onMove = e => {
        const nx = e.clientX / innerWidth - 0.5
        const ny = e.clientY / innerHeight - 0.5
        stars.forEach(s => { s.x(nx * 24 * s.depth); s.y(ny * 24 * s.depth) })
        if (px) { px(nx * 2.4); py(ny * 2.4) }
      }
      window.addEventListener('pointermove', onMove, { passive: true })
    }

    return () => {
      st.kill()
      blinkCall?.kill()
      if (onMove) window.removeEventListener('pointermove', onMove)
    }
  })
}
