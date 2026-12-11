import { boot, RM, gsap, ScrollTrigger, animate, config, escapeHtml, productCard, bindProducts } from './common.js'
import { SplitText, Flip, fitWidth, ticker, splitTitles, fine } from './shared.js'

boot({ home: true })

/* ---------- Home shop: tabs over the products ---------- */
const grid = document.querySelector('[data-products]')
grid.innerHTML = config.products.map((p, i) => productCard(p, i)).join('')
bindProducts(grid)

const tabs = [...document.querySelectorAll('[data-tab]')]
const pill = document.querySelector('[data-tab-pill]')
let filter = 'all'
function placePill(animated) {
  const t = tabs.find(t => t.dataset.tab === filter)
  const to = { x: t.offsetLeft, width: t.offsetWidth }
  if (!animated || RM) { pill.style.width = to.width + 'px'; pill.style.transform = `translateX(${to.x}px)`; return }
  animate(pill, { x: to.x, width: to.width }, { type: 'spring', stiffness: 400, damping: 30 })
}
function setFilter(cat) {
  if (cat === filter) return
  filter = cat
  tabs.forEach(t => {
    const on = t.dataset.tab === cat
    t.setAttribute('aria-selected', String(on))
    t.tabIndex = on ? 0 : -1
  })
  document.getElementById('home-products').setAttribute('aria-labelledby', `tab-${cat}`)
  placePill(true)
  const items = [...grid.children]
  const state = RM ? null : Flip.getState(items)
  items.forEach(li => { li.hidden = !(cat === 'all' || li.dataset.cat === cat) })
  if (RM) return ScrollTrigger.refresh()
  Flip.from(state, {
    duration: 0.6, ease: 'power3.inOut', absolute: true, scale: true,
    onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }),
    onLeave: els => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.3 }),
    onComplete: () => ScrollTrigger.refresh(),
  })
}
tabs.forEach(t => t.addEventListener('click', () => setFilter(t.dataset.tab)))
document.querySelector('[data-tabs]').addEventListener('keydown', e => {
  const i = tabs.indexOf(document.activeElement)
  if (i < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]
  next.focus(); setFilter(next.dataset.tab)
})
placePill(false)
document.fonts.ready.then(() => placePill(false))
addEventListener('resize', () => placePill(false))

/* ---------- Reviews: real ones only ---------- */
const reviewList = document.querySelector('[data-reviews]')
if (config.reviews.length) {
  reviewList.innerHTML = config.reviews.map(r => `<li><p>${escapeHtml(r.text)}</p><b>${escapeHtml(r.name)}</b></li>`).join('')
  reviewList.hidden = false
}

/* ---------- Headline sizing ---------- */
const mega = document.querySelector('.x-mega')
const lines = [...mega.querySelectorAll('.x-mega-line')]
function fitMega() {
  const wide = innerWidth >= 900
  const avail = mega.parentElement.clientWidth - parseFloat(getComputedStyle(mega.parentElement).paddingLeft) * 2
  mega.style.display = wide ? 'flex' : 'block'
  mega.style.columnGap = '0px'
  lines.forEach(l => { l.style.fontSize = '100px'; l.style.display = wide ? 'block' : 'inline-block' })
  if (wide) {
    const w = lines.reduce((sum, l) => sum + l.getBoundingClientRect().width, 0) + 24
    const size = Math.floor(100 * avail / w)
    lines.forEach(l => { l.style.fontSize = size + 'px' })
    mega.style.columnGap = (size * 0.24) + 'px'
  } else {
    lines.forEach(l => { l.style.fontSize = Math.floor(100 * avail / l.getBoundingClientRect().width) + 'px'; l.style.display = 'block' })
  }
}
fitMega()
document.fonts.ready.then(() => { fitMega(); ScrollTrigger.refresh() })
// Re-fit and re-measure only when the width changes (phones resize the height while scrolling).
let rt, lastW = innerWidth
addEventListener('resize', () => {
  if (innerWidth === lastW) return
  lastW = innerWidth
  clearTimeout(rt)
  rt = setTimeout(() => { fitMega(); ScrollTrigger.refresh() }, 150)
})
fitWidth(document.querySelector('[data-word]'))
ticker(document.querySelector('[data-ticker]'), { duration: 24 })

/* ---------- Story rail: the star follows you through the chapters ---------- */
const railLinks = [...document.querySelectorAll('[data-rail] [data-ch]')]
const railStar = document.querySelector('[data-rail-star]')
function setChapter(i) {
  railLinks.forEach((l, k) => l.classList.toggle('is-on', k === i))
  const link = railLinks[i]
  const y = link.offsetTop + link.offsetHeight / 2 - railStar.offsetHeight / 2
  if (RM) { gsap.set(railStar, { y }); return }
  gsap.to(railStar, { y, duration: 0.7, ease: 'back.out(2)', overwrite: 'auto' })
  gsap.fromTo(railStar, { rotation: -25, scale: 1.25 }, { rotation: 0, scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.4)' })
}
document.querySelectorAll('[data-chapter]').forEach(sec => {
  const i = Number(sec.dataset.chapter)
  ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', refreshPriority: -1, onToggle: self => self.isActive && setChapter(i) })
})
gsap.fromTo('[data-rail-fill]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: true, refreshPriority: -1 } })
railLinks.forEach(l => { l.dataset.label = l.textContent })
setChapter(0)

if (RM) {
  gsap.set('[data-x-in], [data-mega], [data-msg], [data-hero-star]', { autoAlpha: 1 })
  gsap.set('[data-typing]', { display: 'none' })
  gsap.set('[data-frame]', { clipPath: 'inset(0% 0% 0% 0% round 0px)' })
  gsap.set('[data-route], [data-pin-uk], [data-parcel]', { autoAlpha: 0 })
  approvedSteps()
} else {
  splitTitles()
  intro()
  whatDeal()
  ukStory()
  approvedSteps()
  shopperChat()
  ending()
  extras()
}

/* ---------- 0 · Hero: photos are there from the first frame; the words and the star arrive ---------- */
async function intro() {
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))])
  fitMega()
  const splits = lines.map(l => SplitText.create(l, { type: 'chars' }))
  const star = document.querySelector('[data-hero-star]')
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
  tl.fromTo('.x-note', { autoAlpha: 0, x: -30 }, { autoAlpha: 1, x: 0, duration: 0.8 }, 0)
    .set(lines, { autoAlpha: 1 }, 0.05)
  splits.forEach((s, i) => tl.from(s.chars, { yPercent: 115, skewY: 14, duration: 1, stagger: 0.03 }, 0.1 + i * 0.2))
  tl.fromTo('.x-hero-row', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.6)
    .from('[data-stamp]', { scale: 0, rotate: -40, duration: 0.9, ease: 'back.out(2.4)' }, 0.5)
    // The star drops in from above, squashes on landing, then waves hello
    .set(star, { visibility: 'visible' }, 0.8)
    .from(star, { y: -500, rotation: -90, duration: 0.8, ease: 'power3.in' }, 0.8)
    .to(star, { scaleY: 0.7, scaleX: 1.25, transformOrigin: '50% 100%', duration: 0.12, ease: 'power2.out' }, 1.6)
    .to(star, { scaleY: 1, scaleX: 1, duration: 0.9, ease: 'elastic.out(1.2, 0.35)' }, 1.72)
    .to(star, { rotation: 14, duration: 0.18, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 2)
    .add(() => gsap.to(star, { y: -10, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }))

  // Leaving the hero: photos drift, lines split apart, the star hops off toward the rail
  gsap.utils.toArray('[data-panel] img').forEach((img, i) => {
    gsap.to(img, { yPercent: [12, 22, 6][i], ease: 'none', scrollTrigger: { trigger: '.x-hero', start: 'top top', end: 'bottom top', scrub: true } })
  })
  gsap.to(lines[0], { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '.x-hero-foot', start: 'top 70%', end: 'bottom top', scrub: true } })
  gsap.to(lines[1], { xPercent: 10, ease: 'none', scrollTrigger: { trigger: '.x-hero-foot', start: 'top 70%', end: 'bottom top', scrub: true } })
  gsap.to('[data-hero-star]', { x: 260, rotation: 200, scale: 0.4, autoAlpha: 0, ease: 'power1.in', scrollTrigger: { trigger: '.x-hero', start: 'top -5%', end: 'top -45%', scrub: true } })
}

/* ---------- 1 · What we do: one pile, dealt into three ---------- */
function whatDeal() {
  const tiles = gsap.utils.toArray('[data-tile]')
  const counter = document.querySelector('[data-count]')
  const mm = gsap.matchMedia()
  mm.add('(min-width: 900px)', () => {
    const offset = (el) => el.parentElement.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2)
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.x-what', start: 'top top', end: '+=140%', pin: true, scrub: 0.7, invalidateOnRefresh: true,
        onUpdate: self => { counter.textContent = Math.min(3, Math.floor(self.progress * 3.6)) },
      },
    })
    tl.set(tiles, { x: i => offset(tiles[i]), rotation: i => (i - 1) * -5, y: i => i * 10, scale: 0.82, zIndex: i => 3 - i })
    tiles.forEach((t, i) => {
      tl.to(t, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1, ease: 'power3.inOut' }, i * 0.7)
        .from(t.querySelector('.x-tile-copy'), { y: 60, autoAlpha: 0, duration: 0.6, ease: 'power2.out' }, i * 0.7 + 0.5)
    })
    tl.to({}, { duration: 0.4 })
  })
  mm.add('(max-width: 899px)', () => {
    tiles.forEach(t => gsap.from(t, { yPercent: 18, clipPath: 'inset(20% 0% 0% 0%)', duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 85%', once: true, onEnter: () => { counter.textContent = tiles.indexOf(t) + 1 } } }))
  })
  gsap.utils.toArray('[data-tile] [data-inner]').forEach(img => {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('[data-tile]'), start: 'top bottom', end: 'bottom top', scrub: true } })
  })
}

/* ---------- 2 · From the UK: the parcel travels, lands, and the photo opens ---------- */
function ukStory() {
  const frame = document.querySelector('[data-frame]')
  const startClip = () => innerWidth <= 700 ? 'inset(32% 22% 32% 22% round 20px)' : 'inset(30% 38% 30% 38% round 24px)'
  gsap.set('[data-parcel]', { xPercent: -50, yPercent: -50 })
  const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-expand]', start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
  tl.fromTo(frame, { clipPath: startClip }, { clipPath: startClip, duration: 0.01 }, 0)
    .from('[data-pin-uk]', { scale: 0, duration: 0.08, ease: 'back.out(3)' }, 0)
    .fromTo('[data-route]', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.4, ease: 'none' }, 0.05)
    .to('[data-parcel]', { motionPath: { path: '#route', align: '#route', alignOrigin: [0.5, 0.5], autoRotate: false }, rotation: 20, duration: 0.4, ease: 'none', immediateRender: true }, 0.05)
    .to('[data-parcel]', { scale: 0, rotation: 200, duration: 0.08, ease: 'power2.in' }, 0.45)
    .to('[data-route], [data-pin-uk]', { autoAlpha: 0, duration: 0.08 }, 0.47)
    .to(frame, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 0.45 }, 0.5)
    .fromTo('[data-frame-img]', { scale: 1.5 }, { scale: 1, ease: 'power2.out', duration: 0.45 }, 0.5)
    .fromTo('.x-slide-1', { xPercent: 5 }, { xPercent: -45, ease: 'none', duration: 1 }, 0)
    .fromTo('.x-slide-2', { xPercent: -40 }, { xPercent: 5, ease: 'none', duration: 1 }, 0)
    .from('[data-frame-copy] > *', { y: 60, autoAlpha: 0, stagger: 0.05, duration: 0.15, ease: 'power3.out' }, 0.82)
}

/* ---------- 4 · Doctor approved: each point ticks, the photo changes ---------- */
function approvedSteps() {
  const items = gsap.utils.toArray('[data-li]')
  const pics = gsap.utils.toArray('[data-ap]')
  const label = document.querySelector('[data-ap-label]')
  const names = ['Dermatologists', 'Pediatricians', 'Original']
  let current = -1
  const go = (i) => {
    if (i === current) return
    current = i
    items.forEach((li, k) => li.classList.toggle('is-on', k <= i))
    pics.forEach((p, k) => {
      if (k === 0) return
      const show = k <= i
      RM ? gsap.set(p, { clipPath: show ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)' })
         : gsap.to(p, { clipPath: show ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)', duration: 0.9, ease: 'expo.inOut', overwrite: true })
    })
    label.textContent = names[i]
    if (RM) { gsap.set(items[i].querySelectorAll('[data-ring], [data-tick]'), { drawSVG: '100%' }); return }
    gsap.fromTo(label, { yPercent: 120, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'back.out(2)' })
    gsap.timeline()
      .fromTo(items[i].querySelector('[data-ring]'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: 'power2.inOut' })
      .fromTo(items[i].querySelector('[data-tick]'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.35, ease: 'power2.out' }, '-=0.1')
  }
  gsap.set('[data-ring], [data-tick]', { drawSVG: '0%' })
  items.forEach((li, i) => ScrollTrigger.create({ trigger: li, start: 'top 65%', onEnter: () => go(i), onLeaveBack: () => i > 0 && go(i - 1) }))
  if (!RM) gsap.fromTo('[data-ap="0"]', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.x-approved', start: 'top bottom', end: 'bottom bottom', scrub: true } })
}

/* ---------- 5 · Personal shopper: the chat plays out ---------- */
function shopperChat() {
  const msgs = gsap.utils.toArray('[data-msg]')
  const typing = document.querySelector('[data-typing]')
  const dots = typing.querySelectorAll('i')
  const pop = (el, right) => ({ autoAlpha: 0, scale: 0.5, y: 20, transformOrigin: right ? '100% 100%' : '0% 100%' })
  const tl = gsap.timeline({ paused: true })
  tl.from('[data-chat]', { y: 120, rotation: 10, autoAlpha: 0, duration: 1, ease: 'back.out(1.4)' })
    .fromTo(msgs[0], pop(msgs[0], true), { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(2.2)' }, 0.6)
    .fromTo(msgs[1], pop(msgs[1]), { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(2.2)' }, 1.5)
    .fromTo(typing, { autoAlpha: 0, scale: 0.6, transformOrigin: '0% 100%' }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 2.2)
    .to(dots, { y: -6, duration: 0.3, ease: 'sine.inOut', yoyo: true, repeat: 3, stagger: 0.12 }, 2.3)
    .to(typing, { autoAlpha: 0, scale: 0.6, duration: 0.2 }, 3.6)
    .set(typing, { display: 'none' }, 3.8)
    .fromTo(msgs[2], pop(msgs[2]), { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(2.2)' }, 3.8)
  ScrollTrigger.create({ trigger: '.x-shopper', start: 'top 60%', once: true, onEnter: () => tl.play() })
}

/* ---------- 6 · Ending: happy parents, happy babies ---------- */
function ending() {
  const box = document.querySelector('[data-hearts]')
  const colors = ['var(--pink)', 'var(--sun)', 'var(--green)', 'var(--cream)']
  const hearts = Array.from({ length: 16 }, (_, i) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    s.setAttribute('viewBox', '0 0 100 100')
    s.innerHTML = '<use href="#heart"/>'
    s.style.fill = colors[i % colors.length]
    box.append(s)
    gsap.set(s, { autoAlpha: 0 })
    return s
  })
  const photo = document.querySelector('[data-end-photo]')
  const tl = gsap.timeline({ paused: true })
  tl.from(photo, { scale: 0, rotation: -40, duration: 1, ease: 'elastic.out(1, 0.5)' })
    .from('.x-stars svg', { scale: 0, rotation: -90, duration: 0.6, ease: 'back.out(3)', stagger: 0.08 }, 0.3)
    .add(() => {
      const b = photo.getBoundingClientRect(), s = box.getBoundingClientRect()
      const cx = b.left - s.left + b.width / 2 - 17, cy = b.top - s.top + b.height / 2 - 17
      hearts.forEach(h => {
        const a = Math.random() * Math.PI * 2, d = gsap.utils.random(160, 520)
        gsap.fromTo(h, { x: cx, y: cy, scale: 0, rotation: 0, autoAlpha: 1 }, {
          x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.7 - 80, scale: gsap.utils.random(0.6, 1.5), rotation: gsap.utils.random(-60, 60),
          duration: gsap.utils.random(1.2, 1.8), ease: 'expo.out',
        })
        gsap.to(h, { autoAlpha: 0, duration: 0.6, delay: 1.4 })
      })
    }, 0.4)
  ScrollTrigger.create({ trigger: '.x-reviews', start: 'top 65%', once: true, onEnter: () => tl.play() })
}

/* ---------- Small extras ---------- */
function extras() {
  gsap.from('.x-prod', { y: 90, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '.x-products', start: 'top 85%', once: true } })
  gsap.from('[data-li]', { x: 80, duration: 1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.x-list', start: 'top 85%', once: true } })
  if (fine()) document.querySelectorAll('[data-tile]').forEach(tile => {
    const copy = tile.querySelector('.x-tile-copy em')
    tile.addEventListener('pointerenter', () => animate(copy, { y: -10 }, { type: 'spring', stiffness: 300, damping: 18 }))
    tile.addEventListener('pointerleave', () => animate(copy, { y: 0 }, { type: 'spring', stiffness: 300, damping: 22 }))
  })
  const word = SplitText.create('[data-word]', { type: 'chars', mask: 'chars' })
  gsap.from(word.chars, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.x-footer', start: 'top 90%', once: true } })
}
