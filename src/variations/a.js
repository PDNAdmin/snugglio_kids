import './a.css'
import { gsap, ScrollTrigger, SplitText, animate, start, smooth, products, splitTitles, reduced, fine, fitWidth, ticker, squish } from './shared.js'

start('a')
smooth()

products(document.querySelector('[data-products]'), (p) => `
  <li class="a-prod" data-id="${p.id}">
    <div class="a-prod-media"><img src="${p.icon}" alt="" width="160" height="160" loading="lazy">
      <button class="a-add" type="button" data-add aria-label="Add ${p.name} to cart">${p.plus}</button></div>
    <div class="a-prod-body"><small>${p.label}</small><h3>${p.name}</h3><p>${p.price}</p></div>
  </li>`)

// Hero headline: one line on desktop, two lines on phones. Both fill the width.
const mega = document.querySelector('.a-mega')
const lines = [...mega.querySelectorAll('.a-mega-line')]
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
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fitMega, 150) })
squish()
fitWidth(document.querySelector('[data-word]'))

ticker(document.querySelector('[data-ticker]'), { duration: 24 })

if (reduced()) {
  gsap.set('[data-a-in], [data-mega]', { autoAlpha: 1 })
  gsap.set('[data-frame]', { clipPath: 'inset(0% 0% 0% 0% round 0px)' })
} else {
  splitTitles()
  intro()
  scenes()
}

async function intro() {
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))])
  fitMega()
  const splits = lines.map(l => SplitText.create(l, { type: 'chars' }))
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
  tl.fromTo('[data-panel]', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', stagger: 0.12 }, 0)
    .from('[data-panel] img', { scale: 1.6, duration: 1.8, stagger: 0.12 }, 0.1)
    .set(lines, { autoAlpha: 1 }, 0.55)
  splits.forEach((s, i) => tl.from(s.chars, { yPercent: 115, skewY: 14, duration: 1, stagger: 0.03 }, 0.55 + i * 0.18))
  tl.fromTo('[data-a-in]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 }, 1.1)
    .from('.a-stamp', { scale: 0, rotate: -40, duration: 0.9, ease: 'back.out(2.4)' }, 1.3)

  // Leaving the hero: photos drift at different speeds, the two lines split apart
  gsap.utils.toArray('[data-panel] img').forEach((img, i) => {
    gsap.to(img, { yPercent: [12, 22, 6][i], ease: 'none', scrollTrigger: { trigger: '.a-hero', start: 'top top', end: 'bottom top', scrub: true } })
  })
  gsap.to(lines[0], { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '.a-hero-foot', start: 'top 70%', end: 'bottom top', scrub: true } })
  gsap.to(lines[1], { xPercent: 10, ease: 'none', scrollTrigger: { trigger: '.a-hero-foot', start: 'top 70%', end: 'bottom top', scrub: true } })
}

function scenes() {
  // Tiles: rise in, photos move inside their frames
  gsap.from('[data-tile]', { yPercent: 18, clipPath: 'inset(20% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.a-tiles', start: 'top 80%', once: true } })
  gsap.utils.toArray('[data-tile] [data-inner]').forEach(img => {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.closest('[data-tile]'), start: 'top bottom', end: 'bottom top', scrub: true } })
  })
  if (fine()) document.querySelectorAll('[data-tile]').forEach(tile => {
    const copy = tile.querySelector('.a-tile-copy')
    tile.addEventListener('pointerenter', () => animate(copy, { y: -10 }, { type: 'spring', stiffness: 300, damping: 18 }))
    tile.addEventListener('pointerleave', () => animate(copy, { y: 0 }, { type: 'spring', stiffness: 300, damping: 22 }))
  })

  // UK: small photo opens to full screen while the big words cross
  const frame = document.querySelector('[data-frame]')
  const startClip = innerWidth <= 700 ? 'inset(32% 22% 32% 22% round 20px)' : 'inset(30% 38% 30% 38% round 24px)'
  const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-expand]', start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
  tl.fromTo(frame, { clipPath: startClip }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo('[data-frame-img]', { scale: 1.5 }, { scale: 1, ease: 'power2.out', duration: 1 }, 0)
    .fromTo('.a-slide-1', { xPercent: 5 }, { xPercent: -45, ease: 'none', duration: 1 }, 0)
    .fromTo('.a-slide-2', { xPercent: -40 }, { xPercent: 5, ease: 'none', duration: 1 }, 0)
    .from('[data-frame-copy] > *', { y: 60, autoAlpha: 0, stagger: 0.1, duration: 0.3, ease: 'power3.out' }, 0.7)

  // Products pop
  gsap.from('.a-prod', { y: 90, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.a-products', start: 'top 85%', once: true } })

  // Approved: photo slowly zooms, list slides in
  gsap.fromTo('[data-approved-img]', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.a-approved', start: 'top bottom', end: 'bottom bottom', scrub: true } })
  gsap.from('[data-li]', { x: 80, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.a-list', start: 'top 80%', once: true } })

  // Shopper: round photo rolls in
  gsap.from('[data-blob]', { scale: 0, rotate: -120, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.a-shopper', start: 'top 70%', once: true } })
  gsap.to('[data-blob]', { y: -40, ease: 'none', scrollTrigger: { trigger: '.a-shopper', start: 'top bottom', end: 'bottom top', scrub: true } })

  // Footer word: letters slam up
  const word = SplitText.create('[data-word]', { type: 'chars', mask: 'chars' })
  gsap.from(word.chars, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.a-footer', start: 'top 90%', once: true } })
}
