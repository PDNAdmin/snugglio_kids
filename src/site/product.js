import { boot, RM, gsap, ScrollTrigger, animate, cart, lineKey, scroller, config, escapeHtml, formatPrice, categoryMeta, favs, writeStorage, productCard, bindProducts, flyToCart, toast } from './common.js'
import './product.css'
import { SplitText, fine } from './shared.js'
import { whatsapp } from '../lib/whatsapp.js'
import { asset } from '../lib/svg.js'

boot()

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const CATS = { skincare: 'Baby skincare', kidswear: 'Kids wears' }
const tile = { skincare: 'var(--tile-mint)', kidswear: 'var(--tile-pink)' }

const id = new URLSearchParams(location.search).get('id')
const product = config.products.find(p => p.id === id)

if (!product) {
  $('[data-pd]').hidden = true
  $('[data-pd-missing]').hidden = false
  document.title = 'Product not found | Snuglio Kiddies'
  if (!RM) gsap.from('[data-pd-missing] > *', { y: 30, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.07 })
} else {
  render(product)
}

function render(p) {
  const meta = categoryMeta[p.category] ?? categoryMeta.skincare
  const cat = CATS[p.category] ?? meta.label
  const shopCat = `./shop.html?cat=${encodeURIComponent(p.category)}`
  document.title = `${p.name} | Snuglio Kiddies`

  /* ---------- Text ---------- */
  $('[data-pd-cat-link]').textContent = cat
  $('[data-pd-cat-link]').href = shopCat
  $('[data-pd-crumb]').textContent = p.name
  $('[data-pd-cat]').textContent = cat
  $('[data-pd-name]').textContent = p.name
  $('[data-pd-price]').textContent = formatPrice(p.price)
  if (p.description) {
    $('[data-pd-desc]').textContent = p.description
    $('[data-pd-about]').hidden = false
  }

  // Only the facts we know about the shop.
  const points = [
    p.category === 'skincare' && ['icon-approved.svg', 'Approved by dermatologists and pediatricians'],
    ['icon-uk-parcel.svg', 'Original, sourced from the UK'],
    p.category === 'kidswear' && ['icon-dress.svg', 'Stylish clothes for kids'],
    ['icon-chat.svg', 'Order on WhatsApp, no account needed'],
  ].filter(Boolean)
  $('[data-pd-points]').innerHTML = points.map(([icon, text]) =>
    `<li><img src="${asset(icon)}" alt="" width="40" height="40">${text}</li>`).join('')

  /* ---------- Photos ---------- */
  const media = $('[data-pd-media]')
  media.style.background = tile[p.category] ?? meta.bg
  const shots = [p.image, ...(p.images ?? [])].filter(Boolean)
  const inner = $('[data-pd-tilt]')
  const show = src => src
    ? `<img class="x-cover p-photo" src="${escapeHtml(src)}" alt="${escapeHtml(p.name)}">`
    : `<img class="p-icon" src="${meta.icon}" alt="" width="320" height="320">`
  inner.innerHTML = show(shots[0])
  if (shots.length > 1) {
    const thumbs = $('[data-pd-thumbs]')
    thumbs.hidden = false
    thumbs.innerHTML = shots.map((src, i) => `<li><button type="button" aria-label="Photo ${i + 1} of ${shots.length}" aria-pressed="${i === 0}" data-shot="${i}"><img src="${escapeHtml(src)}" alt=""></button></li>`).join('')
    thumbs.addEventListener('click', e => {
      const b = e.target.closest('[data-shot]')
      if (!b || b.getAttribute('aria-pressed') === 'true') return
      $$('[data-shot]', thumbs).forEach(t => t.setAttribute('aria-pressed', String(t === b)))
      inner.innerHTML = show(shots[+b.dataset.shot])
      if (!RM) animate(inner.firstElementChild, { opacity: [0, 1], scale: [1.06, 1] }, { duration: 0.45, ease: [0.2, 0.8, 0.2, 1] })
    })
  }

  // Gentle tilt toward the pointer on desktop.
  if (!RM && fine()) {
    const rx = gsap.quickTo(inner, 'rotationX', { duration: 0.6, ease: 'power3.out' })
    const ry = gsap.quickTo(inner, 'rotationY', { duration: 0.6, ease: 'power3.out' })
    gsap.set(media, { perspective: 900 })
    media.addEventListener('pointermove', e => {
      const r = media.getBoundingClientRect()
      ry(((e.clientX - r.left) / r.width - 0.5) * 10)
      rx(-((e.clientY - r.top) / r.height - 0.5) * 10)
    })
    media.addEventListener('pointerleave', () => { rx(0); ry(0) })
  }

  /* ---------- Favourite ---------- */
  const fav = $('[data-pd-fav]')
  const setFav = on => {
    fav.classList.toggle('is-on', on)
    fav.setAttribute('aria-pressed', String(on))
    fav.setAttribute('aria-label', on ? `Remove ${p.name} from saved` : `Save ${p.name}`)
  }
  setFav(favs.has(p.id))
  fav.addEventListener('click', () => {
    const on = !favs.has(p.id)
    on ? favs.add(p.id) : favs.delete(p.id)
    writeStorage('snuglio-favs', [...favs])
    setFav(on)
    toast(on ? 'Saved' : 'Removed from saved')
    if (on && !RM) animate(fav.querySelector('svg'), { scale: [1, 1.5, 1] }, { type: 'spring', stiffness: 500, damping: 12 })
  })

  /* ---------- Quantity, add, buy now ---------- */
  let qty = 1
  const qtyEl = $('[data-pd-qty]')
  const setQty = n => {
    qty = Math.min(99, Math.max(1, n))
    qtyEl.textContent = qty
    $('[data-pd-dec]').disabled = qty === 1
    if (!RM) animate(qtyEl, { scale: [0.7, 1] }, { type: 'spring', stiffness: 600, damping: 18 })
  }
  qtyEl.textContent = 1
  $('[data-pd-dec]').disabled = true
  $('[data-pd-dec]').addEventListener('click', () => setQty(qty - 1))
  $('[data-pd-inc]').addEventListener('click', () => setQty(qty + 1))

  /* ---------- Size ---------- */
  const sizes = p.sizes ?? []
  let size = sizes.length ? null : ''
  const sizeBox = $('[data-pd-size]')
  const sizeOpts = $('[data-pd-sizes]')
  const sizeMsg = $('[data-pd-size-msg]')
  if (sizes.length) {
    sizeBox.hidden = false
    sizeBox.setAttribute('data-pd-in', '')
    sizeOpts.innerHTML = sizes.map((z, i) => `<button type="button" role="radio" aria-checked="false" tabindex="${i ? -1 : 0}" data-z="${escapeHtml(z)}">${escapeHtml(z)}</button>`).join('')
    const opts = $$('[data-z]', sizeOpts)
    const pick = (b, focus) => {
      size = b.dataset.z
      opts.forEach(o => { const on = o === b; o.setAttribute('aria-checked', String(on)); o.tabIndex = on ? 0 : -1 })
      if (focus) b.focus()
      sizeBox.classList.remove('is-error')
      sizeMsg.textContent = ''
      $('[data-pd-bar-price]').textContent = `Size ${size} · ${formatPrice(p.price)}`
      if (!RM) animate(b, { scale: [0.88, 1] }, { type: 'spring', stiffness: 600, damping: 16 })
      syncNote()
    }
    sizeOpts.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (b) pick(b) })
    sizeOpts.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (!step) return
      e.preventDefault()
      const i = opts.indexOf(document.activeElement)
      pick(opts[(i + step + opts.length) % opts.length], true)
    })
  }
  // Returns true (and points at the sizes) when a size is still needed.
  function needSize() {
    if (size !== null) return false
    sizeBox.classList.add('is-error')
    sizeMsg.textContent = 'Please pick a size'
    const r = sizeBox.getBoundingClientRect()
    if (r.top < 80 || r.bottom > innerHeight) scroller.to(sizeBox)
    if (!RM) animate(sizeOpts, { x: [0, -10, 9, -6, 4, 0] }, { duration: 0.45 })
    sizeOpts.querySelector('[data-z]').focus({ preventScroll: true })
    return true
  }

  const inCart = () => cart.quantity(p.id, size ?? '')
  const label = $('[data-pd-add-label]')
  const addBtn = $('[data-pd-add]')
  let resetT
  function add(from) {
    if (needSize()) return
    cart.add(lineKey(p.id, size), qty)
    toast((qty === 1 ? 'Added to cart' : `${qty} added to cart`) + (size ? `, size ${size}` : ''))
    flyToCart(inner.querySelector('img'))
    clearTimeout(resetT)
    label.textContent = 'Added'
    addBtn.classList.add('is-added')
    if (!RM) animate(from, { scale: [0.94, 1] }, { type: 'spring', stiffness: 500, damping: 15 })
    resetT = setTimeout(() => { label.textContent = 'Add to cart'; addBtn.classList.remove('is-added') }, 1600)
    setQty(1)
  }
  addBtn.addEventListener('click', () => add(addBtn))
  $('[data-pd-bar-add]').addEventListener('click', e => add(e.currentTarget))

  // Buy now: make sure it's in the cart, then go straight to checkout.
  $('[data-pd-now]').addEventListener('click', e => {
    if (needSize()) return e.preventDefault()
    cart.set(lineKey(p.id, size), Math.max(inCart(), qty))
  })

  const note = $('[data-pd-incart]')
  function syncNote() {
    const mine = cart.lines.filter(l => l.id === p.id)
    const n = mine.reduce((t, l) => t + l.quantity, 0)
    const was = !note.hidden
    note.hidden = n === 0
    $('[data-pd-incart-text]').textContent = sizes.length
      ? `In your cart: ${mine.map(l => `${l.quantity} × ${l.size}`).join(', ')}`
      : `${n} in your cart`
    if (n && !was && !RM) animate(note, { opacity: [0, 1], y: [8, 0] }, { duration: 0.3 })
  }
  cart.subscribe(syncNote)
  syncNote()

  $('[data-pd-ask]').href = whatsapp(`Hi ${config.storeName}, I have a question about ${p.name} (${cat}).`)
  $('[data-pd-ask]').target = '_blank'
  $('[data-pd-ask]').rel = 'noopener'

  /* ---------- Sticky add bar ---------- */
  const bar = $('[data-pd-bar]')
  $('[data-pd-bar-thumb]').style.background = tile[p.category] ?? meta.bg
  $('[data-pd-bar-thumb]').innerHTML = shots[0] ? `<img class="x-cover" src="${escapeHtml(shots[0])}" alt="">` : `<img src="${meta.icon}" alt="">`
  $('[data-pd-bar-name]').textContent = p.name
  $('[data-pd-bar-price]').textContent = formatPrice(p.price)
  let barOn = false
  const setBar = on => {
    if (on === barOn) return
    barOn = on
    bar.hidden = false
    bar.setAttribute('aria-hidden', String(!on))
    bar.classList.toggle('is-on', on)
    document.body.classList.toggle('p-bar-on', on)
    if (RM) { bar.hidden = !on; return }
    animate(bar, { y: on ? ['120%', '0%'] : '120%' }, on ? { type: 'spring', stiffness: 380, damping: 32 } : { duration: 0.25 })
      .then(() => { if (!barOn) bar.hidden = true })
  }
  // Show once the buy buttons have scrolled above the screen.
  ScrollTrigger.create({
    trigger: '[data-pd-now]', start: 'bottom top+=64', endTrigger: '.p-footer', end: 'top bottom',
    onToggle: self => setBar(self.isActive),
  })

  /* ---------- More products ---------- */
  const others = config.products.filter(o => o.id !== p.id)
  const same = others.filter(o => o.category === p.category)
  const more = [...same, ...others.filter(o => o.category !== p.category)].slice(0, 4)
  const grid = $('[data-pd-grid]')
  grid.innerHTML = more.map((o, i) => productCard(o, i)).join('')
  bindProducts(grid)
  if (more.length && more.every(o => o.category === p.category)) {
    $('[data-pd-more-title]').textContent = `More ${cat.toLowerCase()}`
    $('[data-pd-more-link]').href = shopCat
  }
  if (!more.length) $('.p-more').hidden = true

  intro()
}

/* ---------- Motion ---------- */
function intro() {
  if (RM) return
  const split = SplitText.create('[data-pd-name]', { type: 'words,chars', mask: 'words' })
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('[data-pd-tilt] > img', { scale: 0.86, rotate: -6, duration: 1.1, ease: 'elastic.out(1, 0.6)' }, 0)
    .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.018 }, 0.05)
    .from('[data-pd-in]', { y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.05 }, 0.15)
    .from('.p-points li', { x: -16, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, 0.45)

  gsap.from('.p-more-head > *', { y: 40, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.p-more', start: 'top 80%' } })
  ScrollTrigger.batch('[data-pd-grid] .x-prod', {
    start: 'top 92%', once: true,
    onEnter: els => gsap.from(els, { y: 60, rotate: 2, duration: 0.9, ease: 'expo.out', stagger: 0.07 }),
  })
}
