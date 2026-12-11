import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import { animate } from 'motion'
import { config } from '../config.js'
import { cart, readStorage, writeStorage } from '../lib/cart.js'
import { formatPrice } from '../lib/whatsapp.js'
import { mm, spring, reduced, buttonFeel } from '../lib/motion.js'
import { categoryMeta, escapeHtml, plusIcon, tickIcon, heartIcon } from '../lib/svg.js'

const FAV_KEY = 'snuglio-favs'

function media(p) {
  const meta = categoryMeta[p.category] ?? categoryMeta.skincare
  return p.image
    ? `<img class="photo" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" width="400" height="400" loading="lazy">`
    : `<img class="ph" src="${meta.icon}" alt="" width="200" height="200" loading="lazy">`
}

function card(p, favs) {
  const meta = categoryMeta[p.category] ?? categoryMeta.skincare
  const fav = favs.includes(p.id)
  return `
  <li class="product" data-id="${escapeHtml(p.id)}" data-cat="${escapeHtml(p.category)}">
    <div class="product-media is-${escapeHtml(p.category)}" data-media>
      ${media(p)}
      <button class="fav" type="button" aria-pressed="${fav}" aria-label="Save ${escapeHtml(p.name)}" data-fav>${heartIcon}</button>
    </div>
    <div class="product-body">
      <span class="tag is-${escapeHtml(p.category)}">${meta.label}</span>
      <h3 class="product-name">${escapeHtml(p.name)}</h3>
      <div class="product-row">
        <span class="price">${formatPrice(p.price)}</span>
        <button class="add" type="button" aria-label="Add ${escapeHtml(p.name)} to cart" data-add>${plusIcon}</button>
      </div>
    </div>
  </li>`
}

export function shop() {
  const grid = document.querySelector('[data-products]')
  const tabs = document.querySelector('[data-tabs]')
  const pill = tabs.querySelector('[data-tab-pill]')
  let favs = readStorage(FAV_KEY, [])
  if (!Array.isArray(favs)) favs = []

  grid.innerHTML = config.products.map(p => card(p, favs)).join('')
  buttonFeel(grid)
  buttonFeel(tabs)

  // ---- Tabs ----
  let current = 'all'
  const movePill = (instant = false) => {
    const active = tabs.querySelector(`[data-filter="${current}"]`)
    const x = active.offsetLeft
    const width = active.offsetWidth
    animate(pill, { x, width }, instant || reduced() ? { duration: 0 } : spring)
  }
  requestAnimationFrame(() => movePill(true))
  document.fonts?.ready.then(() => movePill(true))
  addEventListener('resize', () => movePill(true))

  function setFilter(cat) {
    if (!['all', 'skincare', 'kidswear'].includes(cat) || cat === current) return
    current = cat
    tabs.querySelectorAll('[data-filter]').forEach(t => t.setAttribute('aria-selected', String(t.dataset.filter === cat)))
    movePill()
    const items = [...grid.children]
    const state = reduced() ? null : Flip.getState(items)
    items.forEach(li => { li.hidden = !(cat === 'all' || li.dataset.cat === cat) })
    if (!state) return
    Flip.from(state, {
      duration: 0.65, ease: 'power3.inOut', absolute: true, scale: true, nested: true,
      onEnter: els => gsap.fromTo(els, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)', delay: 0.15 }),
      onLeave: els => gsap.to(els, { autoAlpha: 0, scale: 0.85, duration: 0.35, ease: 'power2.in' }),
    })
  }
  tabs.addEventListener('click', e => { const t = e.target.closest('[data-filter]'); if (t) setFilter(t.dataset.filter) })
  tabs.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    const list = [...tabs.querySelectorAll('[data-filter]')]
    const i = list.findIndex(t => t.dataset.filter === current)
    const next = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length]
    next.focus(); setFilter(next.dataset.filter)
  })
  document.addEventListener('shop:filter', e => setFilter(e.detail))

  // ---- Add to cart / favourite ----
  grid.addEventListener('click', e => {
    const li = e.target.closest('.product')
    if (!li) return
    const add = e.target.closest('[data-add]')
    const fav = e.target.closest('[data-fav]')
    if (add) {
      cart.add(li.dataset.id)
      flyToCart(li)
      add.innerHTML = tickIcon
      add.setAttribute('aria-label', 'Added to cart')
      clearTimeout(add._t)
      add._t = setTimeout(() => { add.innerHTML = plusIcon; add.setAttribute('aria-label', `Add ${li.querySelector('.product-name').textContent} to cart`) }, 1200)
    }
    if (fav) {
      const on = fav.getAttribute('aria-pressed') !== 'true'
      fav.setAttribute('aria-pressed', String(on))
      favs = on ? [...new Set([...favs, li.dataset.id])] : favs.filter(id => id !== li.dataset.id)
      writeStorage(FAV_KEY, favs)
      if (!reduced() && on) animate(fav.querySelector('svg'), { scale: [1, 1.45, 1] }, { type: 'spring', stiffness: 500, damping: 14 })
    }
  })

  // ---- Entrance ----
  gsap.matchMedia().add(mm.motion, () => {
    gsap.from(grid.children, {
      y: 60, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: grid, start: 'top 85%', once: true },
    })
  })
}

/** A copy of the product tile arcs into the cart button (Framer Motion keyframes). */
function flyToCart(li) {
  if (reduced()) return
  const from = li.querySelector('[data-media]').getBoundingClientRect()
  const target = document.querySelector('[data-cart-open]').getBoundingClientRect()
  const size = 64
  const fly = document.createElement('div')
  fly.className = 'fly'
  fly.style.background = getComputedStyle(li.querySelector('[data-media]')).backgroundColor
  fly.innerHTML = li.querySelector('[data-media] img').outerHTML
  const sx = from.left + from.width / 2 - size / 2
  const sy = from.top + from.height / 2 - size / 2
  fly.style.left = `${sx}px`; fly.style.top = `${sy}px`
  document.body.append(fly)
  const dx = target.left + target.width / 2 - size / 2 - sx
  const dy = target.top + target.height / 2 - size / 2 - sy
  const lift = Math.min(0, dy) - 140
  animate(fly, {
    x: [0, dx * 0.35, dx],
    y: [0, lift, dy],
    scale: [0.6, 1.1, 0.35],
    rotate: [0, -20, 10],
  }, { duration: 0.8, ease: [0.45, 0, 0.2, 1] })
  setTimeout(() => {
    fly.remove()
    document.dispatchEvent(new CustomEvent('cart:landed'))
  }, 800)
}
