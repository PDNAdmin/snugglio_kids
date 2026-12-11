// Asset paths, category info and small inline icons.

// Works in dev and in the build (the build uses relative paths).
export const base = () => import.meta.env.DEV ? '/' : import.meta.env.BASE_URL
export const asset = file => `${base()}assets/${file}`

export const categoryMeta = {
  skincare: { label: 'Skincare', icon: asset('icon-bottle.svg'), bg: 'var(--tile-mint)' },
  kidswear: { label: 'Kids wears', icon: asset('icon-dress.svg'), bg: 'var(--tile-pink)' },
}

export const plusIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
export const tickIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
export const heartIcon = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 86C20 66 8 48 11 31c3-16 24-21 39-3 15-18 36-13 39 3 3 17-9 35-39 55Z" style="stroke:var(--ink)" stroke-width="8" stroke-linejoin="round"/></svg>'

export const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
