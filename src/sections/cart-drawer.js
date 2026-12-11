import { animate, stagger as mStagger } from 'motion'
import { cart } from '../lib/cart.js'
import { formatPrice, orderTotal, orderMessage, whatsapp } from '../lib/whatsapp.js'
import { reduced, spring, bouncy, buttonFeel } from '../lib/motion.js'
import { categoryMeta, escapeHtml } from '../lib/svg.js'
import { scroller } from '../lib/scroll.js'

export function cartDrawer() {
  const drawer = document.querySelector('[data-cart]')
  const backdrop = document.querySelector('[data-cart-backdrop]')
  const list = drawer.querySelector('[data-cart-lines]')
  const empty = drawer.querySelector('[data-cart-empty]')
  const foot = drawer.querySelector('[data-cart-foot]')
  const total = drawer.querySelector('[data-cart-total]')
  const sendBtn = drawer.querySelector('[data-cart-send]')
  const sent = drawer.querySelector('[data-cart-sent] img')
  const count = document.querySelector('[data-cart-count]')
  const openBtn = document.querySelector('[data-cart-open]')
  const isDesktop = () => matchMedia('(min-width: 768px)').matches
  const offX = () => drawer.offsetWidth + 40
  const offY = () => drawer.offsetHeight + 20
  let lastFocus = null
  let open = false
  let shown = new Set()

  // ---- Render ----
  function thumb(line) {
    const meta = categoryMeta[line.category] ?? categoryMeta.skincare
    return line.image
      ? `<img class="photo" src="${escapeHtml(line.image)}" alt="" width="64" height="64">`
      : `<img src="${meta.icon}" alt="" width="40" height="40">`
  }

  function render() {
    const lines = cart.lines
    const n = cart.count
    count.textContent = n
    openBtn.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`)
    empty.hidden = lines.length > 0
    foot.hidden = lines.length === 0
    total.textContent = orderTotal(lines)

    list.innerHTML = lines.map(l => {
      const meta = categoryMeta[l.category] ?? categoryMeta.skincare
      return `
      <li class="line" data-id="${escapeHtml(l.id)}">
        <span class="line-thumb" style="background:${meta.bg}">${thumb(l)}</span>
        <div>
          <p class="line-name">${escapeHtml(l.name)}</p>
          <p class="line-price">${formatPrice(l.price)}</p>
          <button class="line-remove" type="button" data-remove>Remove</button>
        </div>
        <div class="qty" role="group" aria-label="Quantity">
          <button type="button" data-dec aria-label="Less">−</button>
          <output aria-live="polite">${l.quantity}</output>
          <button type="button" data-inc aria-label="More">+</button>
        </div>
      </li>`
    }).join('')

    if (!reduced() && open) {
      const fresh = [...list.children].filter(li => !shown.has(li.dataset.id))
      if (fresh.length) animate(fresh, { opacity: [0, 1], y: [16, 0] }, { ...spring, delay: mStagger(0.05) })
    }
    shown = new Set(lines.map(l => l.id))
  }

  cart.subscribe(render)
  render()

  document.addEventListener('cart:landed', () => {
    if (!reduced()) animate(count, { scale: [1, 1.45, 1] }, bouncy)
  })

  // ---- Line actions ----
  list.addEventListener('click', e => {
    const li = e.target.closest('.line')
    if (!li) return
    const id = li.dataset.id
    const qty = Number(li.querySelector('output').textContent)
    if (e.target.closest('[data-inc]')) { cart.set(id, qty + 1); bumpQty(id) }
    else if (e.target.closest('[data-dec]')) { qty <= 1 ? removeLine(li, id) : (cart.set(id, qty - 1), bumpQty(id)) }
    else if (e.target.closest('[data-remove]')) removeLine(li, id)
  })

  function bumpQty(id) {
    if (reduced()) return
    const out = list.querySelector(`[data-id="${CSS.escape(id)}"] output`)
    if (out) animate(out, { scale: [1, 1.4, 1] }, bouncy)
  }

  function removeLine(li, id) {
    if (reduced()) return cart.set(id, 0)
    animate(li, { opacity: 0, x: 60 }, { duration: 0.22 })
    setTimeout(() => cart.set(id, 0), 230) // timer, not the promise: always fires
  }

  // ---- Open / close ----
  function openCart() {
    if (open) return
    open = true
    lastFocus = document.activeElement
    shown = new Set(cart.lines.map(l => l.id))
    drawer.hidden = false
    backdrop.hidden = false
    scroller.lock()
    drawer.querySelector('[data-cart-close]').focus({ preventScroll: true })
    if (reduced()) return
    animate(backdrop, { opacity: [0, 1] }, { duration: 0.25 })
    animate(drawer, isDesktop() ? { x: [offX(), 0] } : { y: [offY(), 0] }, { type: 'spring', stiffness: 320, damping: 34 })
    animate(list.children, { opacity: [0, 1], x: [30, 0] }, { ...spring, delay: mStagger(0.04, { startDelay: 0.12 }) })
  }

  function closeCart() {
    if (!open) return
    open = false
    scroller.unlock()
    const finish = () => {
      if (open) return
      drawer.hidden = true
      backdrop.hidden = true
      lastFocus?.focus?.({ preventScroll: true })
    }
    if (reduced()) return finish()
    animate(backdrop, { opacity: 0 }, { duration: 0.2 })
    animate(drawer, isDesktop() ? { x: offX() } : { y: offY() }, { duration: 0.3, ease: [0.4, 0, 1, 1] })
    setTimeout(finish, 320)
  }

  openBtn.addEventListener('click', openCart)
  backdrop.addEventListener('click', closeCart)
  drawer.querySelectorAll('[data-cart-close]').forEach(b => b.addEventListener('click', closeCart))

  document.addEventListener('keydown', e => {
    if (!open) return
    if (e.key === 'Escape') return closeCart()
    if (e.key !== 'Tab') return
    const focusable = [...drawer.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null)
    const first = focusable[0], last = focusable.at(-1)
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  })

  // ---- Send order on WhatsApp ----
  sendBtn.addEventListener('click', () => {
    const lines = cart.lines
    if (!lines.length) return
    const url = whatsapp(orderMessage(lines))
    // Open inside the click so popup blockers allow it; the parcel run plays alongside.
    // ('noopener' would make window.open return null, so detach the opener by hand.)
    const win = window.open(url, '_blank')
    if (win) win.opener = null
    if (!reduced()) {
      const w = drawer.clientWidth
      animate(sent, { x: [-200, w + 40], y: [0, -14, 0, -14, 0] }, { duration: 1.1, ease: [0.4, 0, 0.6, 1] })
    }
    if (!win) setTimeout(() => { location.href = url }, reduced() ? 0 : 900)
  })

  buttonFeel(drawer)
}
