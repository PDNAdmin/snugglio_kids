// Cart drawer shared by every page. Markup is injected, so each page gets the same one.
import { animate, stagger } from 'motion'
import { cart } from '../lib/cart.js'
import { formatPrice, orderTotal } from '../lib/whatsapp.js'
import { categoryMeta, escapeHtml, asset } from '../lib/svg.js'
import { scroller } from '../lib/scroll.js'
import { reduced } from '../lib/motion.js'

const spring = { type: 'spring', stiffness: 400, damping: 30 }
const bouncy = { type: 'spring', stiffness: 500, damping: 18 }

export function lineThumb(line) {
  const meta = categoryMeta[line.category] ?? categoryMeta.skincare
  return `<span class="line-thumb" style="background:${meta.bg}">${line.image
    ? `<img class="photo" src="${escapeHtml(line.image)}" alt="" width="64" height="64">`
    : `<img src="${meta.icon}" alt="" width="40" height="40">`}</span>`
}

export function lineHtml(l) {
  return `
  <li class="line" data-key="${escapeHtml(l.key)}">
    ${lineThumb(l)}
    <div>
      <p class="line-name"><a href="./product.html?id=${encodeURIComponent(l.id)}">${escapeHtml(l.name)}</a></p>
      ${l.size ? `<p class="line-size">Size: ${escapeHtml(l.size)}</p>` : ''}<p class="line-price">${formatPrice(l.price)}</p>
      <button class="line-remove" type="button" data-remove>Remove</button>
    </div>
    <div class="qty" role="group" aria-label="Quantity for ${escapeHtml(l.name)}${l.size ? `, size ${escapeHtml(l.size)}` : ''}">
      <button type="button" data-dec aria-label="One less">−</button>
      <output aria-live="polite">${l.quantity}</output>
      <button type="button" data-inc aria-label="One more">+</button>
    </div>
  </li>`
}

/** Quantity buttons and remove, for any list made with lineHtml(). */
export function bindLines(list) {
  list.addEventListener('click', e => {
    const li = e.target.closest('.line')
    if (!li) return
    const id = li.dataset.key
    const qty = cart.lines.find(l => l.key === id)?.quantity ?? 0
    const bump = () => {
      if (reduced()) return
      const out = list.querySelector(`[data-key="${CSS.escape(id)}"] output`)
      if (out) animate(out, { scale: [1, 1.4, 1] }, bouncy)
    }
    const remove = () => {
      if (reduced()) return cart.set(id, 0)
      animate(li, { opacity: 0, x: 60 }, { duration: 0.22 })
      setTimeout(() => cart.set(id, 0), 230)
    }
    if (e.target.closest('[data-inc]')) { cart.set(id, qty + 1); bump() }
    else if (e.target.closest('[data-dec]')) { qty <= 1 ? remove() : (cart.set(id, qty - 1), bump()) }
    else if (e.target.closest('[data-remove]')) remove()
  })
}

export function drawer() {
  document.body.insertAdjacentHTML('beforeend', `
  <div class="x-cart-backdrop" data-cart-backdrop hidden></div>
  <aside class="x-drawer" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-title" data-cart hidden>
    <div class="x-drawer-head">
      <h2 id="cart-title">Your cart <span data-drawer-count></span></h2>
      <button class="x-icon-btn" type="button" data-cart-close aria-label="Close cart">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>
      </button>
    </div>
    <div class="x-drawer-body" data-lenis-prevent>
      <ul class="x-lines" data-cart-lines></ul>
      <div class="x-cart-empty" data-cart-empty>
        <img src="${asset('mascot-sleep.svg')}" alt="" width="200" height="200" loading="lazy">
        <p>Your cart is empty.</p>
        <a class="x-btn x-btn-pink" href="./shop.html" data-cart-close>Shop now <svg><use href="#arrow"/></svg></a>
      </div>
    </div>
    <div class="x-drawer-foot" data-cart-foot>
      <div class="x-total"><span>Total</span><strong data-cart-total></strong></div>
      <a class="x-btn x-btn-pink x-btn-block" href="./checkout.html">Checkout <svg><use href="#arrow"/></svg></a>
      <button class="x-btn x-btn-line x-btn-block" type="button" data-cart-close>Keep shopping</button>
    </div>
  </aside>`)

  const el = document.querySelector('[data-cart]')
  const backdrop = document.querySelector('[data-cart-backdrop]')
  const list = el.querySelector('[data-cart-lines]')
  const empty = el.querySelector('[data-cart-empty]')
  const foot = el.querySelector('[data-cart-foot]')
  const total = el.querySelector('[data-cart-total]')
  const dCount = el.querySelector('[data-drawer-count]')
  const desk = () => matchMedia('(min-width: 768px)').matches
  let open = false, lastFocus = null, shown = new Set()

  function render() {
    const lines = cart.lines, n = cart.count
    document.querySelectorAll('[data-cart-count]').forEach(c => { c.textContent = n })
    document.querySelectorAll('[data-cart-open]').forEach(b => b.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`))
    dCount.textContent = n ? `(${n})` : ''
    empty.hidden = lines.length > 0
    foot.hidden = lines.length === 0
    total.textContent = orderTotal(lines)
    list.innerHTML = lines.map(lineHtml).join('')
    if (!reduced() && open) {
      const fresh = [...list.children].filter(li => !shown.has(li.dataset.key))
      if (fresh.length) animate(fresh, { opacity: [0, 1], y: [16, 0] }, { ...spring, delay: stagger(0.05) })
    }
    shown = new Set(lines.map(l => l.key))
  }
  cart.subscribe(render)
  render()
  bindLines(list)

  document.addEventListener('cart:landed', () => {
    if (reduced()) return
    document.querySelectorAll('[data-cart-count]').forEach(c => animate(c, { scale: [1, 1.5, 1] }, bouncy))
  })

  function openCart() {
    if (open) return
    open = true
    lastFocus = document.activeElement
    shown = new Set(cart.lines.map(l => l.key))
    el.hidden = false
    backdrop.hidden = false
    scroller.lock()
    el.querySelector('[data-cart-close]').focus({ preventScroll: true })
    if (reduced()) return
    animate(backdrop, { opacity: [0, 1] }, { duration: 0.25 })
    animate(el, desk() ? { x: [el.offsetWidth + 40, 0] } : { y: [el.offsetHeight + 20, 0] }, { type: 'spring', stiffness: 320, damping: 34 })
    if (list.children.length) animate(list.children, { opacity: [0, 1], x: [30, 0] }, { ...spring, delay: stagger(0.04, { startDelay: 0.12 }) })
  }
  function closeCart() {
    if (!open) return
    open = false
    scroller.unlock()
    const finish = () => {
      if (open) return
      el.hidden = true
      backdrop.hidden = true
      lastFocus?.focus?.({ preventScroll: true })
    }
    if (reduced()) return finish()
    animate(backdrop, { opacity: 0 }, { duration: 0.2 })
    animate(el, desk() ? { x: el.offsetWidth + 40 } : { y: el.offsetHeight + 20 }, { duration: 0.3, ease: [0.4, 0, 1, 1] })
    setTimeout(finish, 320)
  }

  // Delegated, so any cart button on any page opens it
  document.addEventListener('click', e => {
    if (e.target.closest('[data-cart-open]')) { e.preventDefault(); openCart() }
    else if (open && (e.target === backdrop || e.target.closest('[data-cart-close]'))) closeCart()
  })
  document.addEventListener('keydown', e => {
    if (!open) return
    if (e.key === 'Escape') return closeCart()
    if (e.key !== 'Tab') return
    const f = [...el.querySelectorAll('button, a[href]')].filter(x => x.offsetParent !== null)
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus() }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus() }
  })
  return { open: openCart, close: closeCart }
}
