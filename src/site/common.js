// Shared by every page of the real site: home, shop, checkout.
import './site.css'
import { gsap, ScrollTrigger, animate, photos, links, smooth, reduced, squish, toast } from './shared.js'
import { config } from '../config.js'
import { cart, lineKey, readStorage, writeStorage } from '../lib/cart.js'
import { stagger } from 'motion'
import { formatPrice } from '../lib/whatsapp.js'
import { categoryMeta, escapeHtml, plusIcon, tickIcon, heartIcon } from '../lib/svg.js'
import { scroller } from '../lib/scroll.js'
import { drawer } from './drawer.js'

export const RM = reduced()
export { gsap, ScrollTrigger, animate, toast, cart, lineKey, config, escapeHtml, formatPrice, categoryMeta, scroller, readStorage, writeStorage }

const prodBg = ['var(--tile-mint)', 'var(--tile-sun)', 'var(--tile-pink)', 'var(--tile-sage)']
const favKey = 'snuglio-favs'
export const favs = new Set(readStorage(favKey, []))

export const productUrl = id => `./product.html?id=${encodeURIComponent(id)}`

/** One product card. `name` may already contain safe <mark> highlight HTML. */
export function productCard(p, i, nameHtml) {
  const meta = categoryMeta[p.category] ?? categoryMeta.skincare
  const name = escapeHtml(p.name)
  const media = p.image
    ? `<img src="${escapeHtml(p.image)}" alt="${name}" class="x-cover" loading="lazy">`
    : `<img src="${meta.icon}" alt="" width="160" height="160" loading="lazy" class="x-prod-icon">`
  const fav = favs.has(p.id)
  const sizes = p.sizes?.length ? `
      <div class="x-sizes" data-sizes data-lenis-prevent hidden>
        <p>Pick a size</p>
        <div>${p.sizes.map(z => `<button type="button" data-size="${escapeHtml(z)}">${escapeHtml(z)}</button>`).join('')}</div>
      </div>` : ''
  return `
  <li class="x-prod" data-id="${escapeHtml(p.id)}" data-cat="${escapeHtml(p.category)}">
    <div class="x-prod-media" style="background:${prodBg[i % prodBg.length]}">${media}
      <button class="x-fav${fav ? ' is-on' : ''}" type="button" data-fav aria-pressed="${fav}" aria-label="Save ${name}">${heartIcon}</button>
      <button class="x-add" type="button" data-add aria-label="Add ${name} to cart"${p.sizes?.length ? ' aria-expanded="false"' : ''}>${plusIcon}</button>${sizes}
    </div>
    <div class="x-prod-body"><small>${meta.label}</small><h3><a class="x-prod-link" href="${productUrl(p.id)}" data-name>${nameHtml ?? name}</a></h3><p>${formatPrice(p.price)}</p></div>
  </li>`
}

/** Add-to-cart (with a size picker for sized products), favourites and the fly-to-cart arc. */
export function bindProducts(grid, { onFav } = {}) {
  let openPanel = null
  const closeSizes = (focusBack = false) => {
    if (!openPanel) return
    const panel = openPanel, btn = panel.parentElement.querySelector('[data-add]')
    openPanel = null
    btn.setAttribute('aria-expanded', 'false')
    btn.classList.remove('is-open')
    if (focusBack) btn.focus()
    if (RM) { panel.hidden = true; return }
    animate(panel, { opacity: 0, y: 12 }, { duration: 0.18 }).then(() => { if (openPanel !== panel) panel.hidden = true })
  }
  const added = (li, btn) => {
    btn.innerHTML = tickIcon
    setTimeout(() => { btn.innerHTML = plusIcon }, 1200)
    flyToCart(li.querySelector('.x-prod-media img'))
  }
  grid.addEventListener('click', e => {
    const li = e.target.closest('[data-id]')
    if (!li) return
    const add = e.target.closest('[data-add]')
    const size = e.target.closest('[data-size]')
    const fav = e.target.closest('[data-fav]')
    if (add) {
      const panel = li.querySelector('[data-sizes]')
      if (panel) {
        if (openPanel === panel) return closeSizes()
        closeSizes()
        openPanel = panel
        panel.hidden = false
        add.setAttribute('aria-expanded', 'true')
        add.classList.add('is-open')
        panel.querySelector('button').focus({ preventScroll: true })
        if (!RM) {
          animate(panel, { opacity: [0, 1], y: [16, 0] }, { type: 'spring', stiffness: 500, damping: 32 })
          animate(panel.querySelectorAll('button'), { opacity: [0, 1], scale: [0.7, 1] }, { delay: stagger(0.03), type: 'spring', stiffness: 600, damping: 22 })
        }
        return
      }
      cart.add(li.dataset.id)
      toast('Added to cart')
      added(li, add)
    }
    if (size) {
      const z = size.dataset.size
      cart.add(lineKey(li.dataset.id, z))
      toast(`Added, size ${z}`)
      closeSizes()
      added(li, li.querySelector('[data-add]'))
    }
    if (fav) {
      const on = !favs.has(li.dataset.id)
      on ? favs.add(li.dataset.id) : favs.delete(li.dataset.id)
      writeStorage(favKey, [...favs])
      fav.classList.toggle('is-on', on)
      fav.setAttribute('aria-pressed', String(on))
      if (on && !RM) animate(fav.querySelector('svg'), { scale: [1, 1.5, 1] }, { type: 'spring', stiffness: 500, damping: 12 })
      onFav?.()
    }
  })
  document.addEventListener('click', e => { if (openPanel && !e.target.closest('.x-prod-media')) closeSizes() })
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && openPanel) closeSizes(true) })
  squish('[data-add], [data-fav], [data-size]')
}

export function flyToCart(src) {
  const header = document.querySelector('[data-header]')
  const target = document.querySelector('[data-cart-target]')
  header?.classList.remove('is-hidden'); document.body.classList.remove('hdr-hidden')
  if (RM || !src || !target) { document.dispatchEvent(new Event('cart:landed')); return }
  const a = src.getBoundingClientRect(), b = target.getBoundingClientRect()
  const ghost = src.cloneNode()
  ghost.className = 'x-ghost'
  ghost.removeAttribute('loading')
  document.body.append(ghost)
  const sx = a.left + a.width / 2 - 32, sy = a.top + a.height / 2 - 32
  const ex = b.left + b.width / 2 - 32, ey = b.top + b.height / 2 - 32
  gsap.set(ghost, { x: sx, y: sy })
  gsap.timeline({ onComplete: () => { ghost.remove(); document.dispatchEvent(new Event('cart:landed')) } })
    .to(ghost, { motionPath: { path: [{ x: sx, y: sy }, { x: (sx + ex) / 2, y: Math.min(sy, ey) - 220 }, { x: ex, y: ey }], curviness: 1.4 }, duration: 0.9, ease: 'power2.inOut' })
    .to(ghost, { rotation: 360, duration: 0.9, ease: 'power1.inOut' }, 0)
    .to(ghost, { scale: 0.25, duration: 0.25, ease: 'power2.in' }, 0.7)
}

/* ---------- Mobile menu (markup injected so every page shares it) ---------- */
function menu(home) {
  const shopper = home ? '#shopper' : './index.html#shopper'
  const reviews = home ? '#reviews' : './index.html#reviews'
  document.body.insertAdjacentHTML('beforeend', `
  <div class="x-menu" id="menu" data-menu hidden>
    <nav aria-label="Mobile">
      <a href="./shop.html">Shop</a>
      <a href="./shop.html?cat=skincare">Skincare</a>
      <a href="./shop.html?cat=kidswear">Kids wears</a>
      <a href="${shopper}">Personal shopper</a>
      <a href="${reviews}">Reviews</a>
    </nav>
    <div class="x-menu-foot">
      <a class="x-btn x-btn-ink" href="#" data-wa="general">Chat on WhatsApp <svg><use href="#arrow"/></svg></a>
      <p>Happy parents <svg class="x-heart"><use href="#heart"/></svg> Happy babies</p>
    </div>
  </div>`)
  const el = document.querySelector('[data-menu]')
  const btn = document.querySelector('[data-menu-open]')
  const header = document.querySelector('[data-header]')
  let open = false
  const set = (v) => {
    if (v === open) return
    open = v
    btn.setAttribute('aria-expanded', String(v))
    btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu')
    document.body.classList.toggle('menu-open', v)
    if (v) {
      el.hidden = false
      scroller.lock()
      header.classList.remove('is-hidden')
      el.querySelector('a').focus({ preventScroll: true })
      if (RM) return
      gsap.fromTo(el, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 0.7, ease: 'expo.inOut' })
      gsap.fromTo(el.querySelectorAll('nav a, .x-menu-foot > *'), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out', stagger: 0.05, delay: 0.25 })
    } else {
      scroller.unlock()
      const done = () => { if (!open) el.hidden = true }
      if (RM) return done()
      gsap.to(el, { clipPath: 'circle(0% at 100% 0%)', duration: 0.5, ease: 'expo.inOut', onComplete: done })
    }
  }
  btn.addEventListener('click', () => set(!open))
  el.addEventListener('click', e => { if (e.target.closest('a')) set(false) })
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { set(false); btn.focus() } })
  matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches) set(false) })
  return { get open() { return open } }
}

/* ---------- Header: hides going down, comes back going up ---------- */
function headerScroll(m) {
  const header = document.querySelector('[data-header]')
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      if (m.open) return
      const hide = self.direction === 1 && self.scroll() > 400
      header.classList.toggle('is-hidden', hide)
      document.body.classList.toggle('hdr-hidden', hide)
      header.classList.toggle('is-scrolled', self.scroll() > 20)
    },
  })
}

/* ---------- Page-to-page morph: the product photo grows into the product page and back ---------- */
const productId = url => {
  try { const u = new URL(url); return u.pathname.endsWith('/product.html') ? u.searchParams.get('id') : null } catch { return null }
}
const cardMedia = id => id && document.querySelector(`.x-prod[data-id="${CSS.escape(id)}"] .x-prod-media`)
function nameMorph(el, transition) {
  document.querySelectorAll('[data-morph]').forEach(m => { m.style.viewTransitionName = ''; m.removeAttribute('data-morph') })
  if (!el || !transition) return
  el.style.viewTransitionName = 'prod-media'
  el.setAttribute('data-morph', '')
  transition.finished.finally(() => { el.style.viewTransitionName = ''; el.removeAttribute('data-morph') })
}
function morphs() {
  addEventListener('pageswap', e => {
    if (!e.viewTransition) return
    const id = productId(e.activation?.entry?.url)
    nameMorph(id ? cardMedia(id) : document.querySelector('[data-pd-media]'), e.viewTransition)
  })
  addEventListener('pagereveal', e => {
    if (!e.viewTransition) return
    const here = document.querySelector('[data-pd-media]')
    const from = productId(window.navigation?.activation?.from?.url)
    nameMorph(here && !here.closest('[hidden]') ? here : cardMedia(from), e.viewTransition)
  })
}

export function boot({ home = false } = {}) {
  // Tells the inline head script the animations are running, so it keeps hidden-until-animated content hidden.
  window.snuglioReady = true
  // Phones change height as the address bar hides; don't re-measure every scroll animation for that.
  ScrollTrigger.config({ ignoreMobileResize: true })
  morphs()
  const m = menu(home)
  photos()
  links()
  scroller.lenis = smooth()
  headerScroll(m)
  drawer()
  addEventListener('load', () => ScrollTrigger.refresh())
}
