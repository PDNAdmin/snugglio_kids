import './pop.css'
import { gsap, ScrollTrigger, SplitText, animate, start, smooth, products, splitTitles, reduced, fine, fitWidth } from './shared.js'

start('pop')
fitWidth(document.querySelector('.a-word'))
smooth()

const prodColors = ['#13C4A3', '#FFC531', '#A98BFF', '#FF3D8B']
products(document.querySelector('[data-products]'), (p) => `
  <li class="a-prod" data-id="${p.id}">
    <div class="a-prod-media" data-pmedia><img src="${p.icon}" alt="" width="160" height="160" loading="lazy"></div>
    <div class="a-prod-body">
      <span class="a-prod-tag">${p.label}</span>
      <h3 class="a-prod-name">${p.name}</h3>
      <div class="a-prod-row"><span>${p.price}</span><button class="a-add" type="button" data-add aria-label="Add ${p.name} to cart">${p.plus}</button></div>
    </div>
  </li>`)
document.querySelectorAll('[data-pmedia]').forEach((el, i) => { el.style.background = prodColors[i % prodColors.length] })

// Accordion (Framer Motion height)
document.querySelectorAll('.a-acc-item button').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement
    const body = item.querySelector('.a-acc-body')
    const open = !item.classList.contains('is-open')
    document.querySelectorAll('.a-acc-item.is-open').forEach(other => {
      if (other === item) return
      other.classList.remove('is-open'); other.querySelector('button').setAttribute('aria-expanded', 'false')
      const b = other.querySelector('.a-acc-body')
      reduced() ? (b.style.height = '0px') : animate(b, { height: [b.scrollHeight + 'px', '0px'] }, { duration: 0.35, ease: [0.4, 0, 0.2, 1] })
    })
    item.classList.toggle('is-open', open)
    btn.setAttribute('aria-expanded', String(open))
    const to = open ? body.scrollHeight + 'px' : '0px'
    reduced() ? (body.style.height = to) : animate(body, { height: to }, { type: 'spring', stiffness: 260, damping: 30 })
  })
})
document.querySelectorAll('.a-acc-item.is-open .a-acc-body').forEach(b => { b.style.height = 'auto' })

if (reduced()) {
  gsap.set('[data-a-in], [data-card], .a-title > span', { autoAlpha: 1 })
} else {
  splitTitles()
  intro()
  scrollScenes()
}

function arcFor(cards) {
  const mid = (cards.length - 1) / 2
  return cards.map((_, i) => { const k = i - mid; return { k, rotation: k * 7, y: k * k * 18 } })
}

async function intro() {
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))])
  const cards = [...document.querySelectorAll('[data-card]')].filter(c => getComputedStyle(c).display !== 'none')
  const arc = arcFor(cards)
  const lines = [...document.querySelectorAll('.a-title > span')]
  const splits = lines.map(l => SplitText.create(l, { type: 'words,chars' }))

  // Cards are already shown in their arch by CSS; just hand the same pose to GSAP
  gsap.set(cards, { y: i => arc[i].y, rotation: i => arc[i].rotation })

  const tl = gsap.timeline()
  tl.set(lines, { autoAlpha: 1 })
  splits.forEach((s, i) => {
    tl.from(s.chars, {
      yPercent: 120, scaleY: 0.3, scaleX: 1.3, rotate: () => gsap.utils.random(-25, 25), transformOrigin: '50% 100%',
      duration: 0.9, ease: 'elastic.out(1, 0.55)', stagger: 0.025,
    }, i * 0.14)
  })
  tl.fromTo('[data-a-in]', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 }, 0.35)
    .from('.a-doodles .d', { scale: 0, rotate: -90, duration: 0.8, ease: 'back.out(2.5)', stagger: 0.07 }, 0.9)

  // Idle: cards bob out of phase, doodles drift
  tl.add(() => {
    cards.forEach((c, i) => gsap.to(c, { yPercent: -4, duration: 1.6 + i * 0.15, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.2 }))
    gsap.utils.toArray('.a-doodles .d').forEach((d, i) => gsap.to(d, { rotation: i % 2 ? -14 : 14, y: -12, duration: 2.4 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1 }))
  })

  // Hover: the kid pops up out of the card (Motion on the inner image)
  if (fine()) cards.forEach(c => {
    c.addEventListener('pointerenter', () => { const k = c.querySelector('.a-kid'); k && animate(k, { scale: 1.08, y: -14 }, { type: 'spring', stiffness: 380, damping: 16 }) })
    c.addEventListener('pointerleave', () => { const k = c.querySelector('.a-kid'); k && animate(k, { scale: 1, y: 0 }, { type: 'spring', stiffness: 300, damping: 20 }) })
  })

  // Scroll: the arch fans out as you leave the hero
  gsap.to(cards, {
    x: i => arc[i].k * 70, rotation: i => arc[i].rotation * 2.2, y: i => arc[i].y + Math.abs(arc[i].k) * 40, ease: 'none',
    scrollTrigger: { trigger: '.a-hero', start: 'bottom 80%', end: 'bottom 10%', scrub: 0.8 },
  })

  // Pointer parallax for doodles
  if (fine()) {
    const ds = gsap.utils.toArray('.a-doodles .d').map(d => ({ d: parseFloat(d.dataset.depth), x: gsap.quickTo(d, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(d, 'yPercent', { duration: 1, ease: 'power3' }) }))
    addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5
      ds.forEach(o => { o.x(nx * 50 * o.d); o.y(ny * 60 * o.d) })
    })
  }
}

function scrollScenes() {
  // Crossing strips, speed follows scroll
  document.querySelectorAll('[data-track]').forEach(track => {
    const dir = Number(track.dataset.track)
    const loop = gsap.fromTo(track, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, ease: 'none', duration: 22, repeat: -1 })
    ScrollTrigger.create({
      trigger: track, start: 'top bottom', end: 'bottom top',
      onUpdate: self => { gsap.to(loop, { timeScale: 1 + Math.min(4, Math.abs(self.getVelocity()) / 500), duration: 0.2, overwrite: true }); gsap.to(loop, { timeScale: 1, duration: 1, delay: 0.25 }) },
    })
  })
  gsap.from('.a-strip', { scaleX: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.a-strips', start: 'top 90%', once: true } })

  // Category cards flip up in 3D, then tilt toward the pointer
  gsap.from('.a-cat', { rotationX: -75, y: 120, autoAlpha: 0, transformOrigin: '50% 100%', duration: 1.2, ease: 'back.out(1.4)', stagger: 0.12, scrollTrigger: { trigger: '.a-cats', start: 'top 80%', once: true } })
  if (fine()) document.querySelectorAll('[data-tilt]').forEach(card => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' })
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' })
    card.addEventListener('pointermove', e => { const b = card.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - 0.5) * 16); rx(-((e.clientY - b.top) / b.height - 0.5) * 16) })
    card.addEventListener('pointerleave', () => { rx(0); ry(0) })
  })

  // Products pop in
  gsap.from('.a-prod', { y: 80, scale: 0.85, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.6)', stagger: 0.08, scrollTrigger: { trigger: '.a-products', start: 'top 85%', once: true } })

  // Why: arch photo opens up, image settles
  gsap.fromTo('[data-why-photo]', { clipPath: 'inset(100% 0% 0% 0% round 300px 300px 36px 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 300px 300px 36px 36px)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: '[data-why-photo]', start: 'top 85%', once: true } })
  gsap.from('[data-post]', { rotate: 14, y: 120, autoAlpha: 0, duration: 1.2, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.a-reviews', start: 'top 75%', once: true } })
  gsap.from('.a-acc-item', { x: 80, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.a-acc', start: 'top 85%', once: true } })

  // Shopper: card swings in, mascot peeks out
  gsap.from('[data-shopper]', { rotate: -4, y: 120, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.3)', scrollTrigger: { trigger: '[data-shopper]', start: 'top 85%', once: true } })
  gsap.from('[data-peek]', { y: 140, rotate: 30, autoAlpha: 0, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: '[data-shopper]', start: 'top 55%', once: true } })

  // Reviews stars spin in
  gsap.from('.a-stars svg', { scale: 0, rotate: -180, duration: 0.8, ease: 'back.out(2.6)', stagger: 0.09, scrollTrigger: { trigger: '.a-stars', start: 'top 90%', once: true } })

  // Footer wordmark letters jump up
  const word = SplitText.create('.a-word', { type: 'chars', mask: 'chars' })
  gsap.from(word.chars, { yPercent: 110, duration: 1, ease: 'back.out(1.6)', stagger: 0.04, scrollTrigger: { trigger: '.a-word', start: 'top 95%', once: true } })
}
