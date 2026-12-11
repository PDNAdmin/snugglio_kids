import { config } from '../config.js'

const key = 'snuglio-cart'
const changes = new EventTarget()

export function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

export function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Keep the session usable. */ }
}

// A cart line is one product, or one product in one size: "p4" or "p4|2-3 years".
export const lineKey = (id, size) => size ? `${id}|${size}` : id
function parseKey(key) {
  const cut = key.indexOf('|')
  const id = cut < 0 ? key : key.slice(0, cut)
  const size = cut < 0 ? '' : key.slice(cut + 1)
  const product = config.products.find(p => p.id === id)
  if (!product) return null
  const sizes = product.sizes ?? []
  // Sized products need a known size; products without sizes take none.
  if (sizes.length ? !sizes.includes(size) : size) return null
  return { product, size }
}

function loadCart() {
  const saved = readStorage(key, {})
  if (!saved || typeof saved !== 'object') return {}
  return Object.fromEntries(Object.entries(saved).filter(([k, quantity]) =>
    parseKey(k) && Number.isSafeInteger(quantity) && quantity > 0))
}

let quantities = loadCart()

export const cart = {
  get lines() {
    return Object.entries(quantities).map(([k, quantity]) => {
      const { product, size } = parseKey(k)
      return { ...product, key: k, size, quantity }
    })
  },
  get count() {
    return this.lines.reduce((count, { quantity }) => count + quantity, 0)
  },
  /** Quantity of one line, or of every size of a product when only `id` is given. */
  quantity(id, size) {
    if (size !== undefined) return quantities[lineKey(id, size)] ?? 0
    return this.lines.filter(l => l.id === id).reduce((n, l) => n + l.quantity, 0)
  },
  set(k, quantity) {
    if (!parseKey(k) || !Number.isSafeInteger(quantity)) return
    if (quantity > 0) quantities[k] = quantity
    else delete quantities[k]
    writeStorage(key, quantities)
    changes.dispatchEvent(new Event('change'))
  },
  add(k, n = 1) { this.set(k, (quantities[k] ?? 0) + n) },
  clear() {
    quantities = {}
    writeStorage(key, quantities)
    changes.dispatchEvent(new Event('change'))
  },
  subscribe(listener) { changes.addEventListener('change', listener) },
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return
    quantities = loadCart()
    changes.dispatchEvent(new Event('change'))
  })
}
