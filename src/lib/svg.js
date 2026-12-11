// Coded SVG pieces. Same ink stroke and brand colours as the illustrations.

// Works from the site root and from /variations/ pages, in dev and in the build.
export const base = () => import.meta.env.DEV ? '/' : (location.pathname.includes('/variations/') ? '../' : import.meta.env.BASE_URL)
export const asset = file => `${base()}assets/${file}`

export const categoryMeta = {
  skincare: { label: 'Skincare', icon: asset('icon-bottle.svg'), bg: '#8FE0C8' },
  kidswear: { label: 'Kids wears', icon: asset('icon-dress.svg'), bg: '#FFE3EC' },
}

/** Pink hand-drawn underline, appended under one key word per section. */
export function underline() {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 300 24')
  svg.setAttribute('preserveAspectRatio', 'none')
  svg.setAttribute('aria-hidden', 'true')
  svg.classList.add('u-line')
  const path = document.createElementNS(ns, 'path')
  path.setAttribute('d', 'M4 15C62 6 150 3 296 11')
  path.setAttribute('fill', 'none')
  path.setAttribute('stroke', '#F2467E')
  path.setAttribute('stroke-width', '7')
  path.setAttribute('stroke-linecap', 'round')
  path.setAttribute('vector-effect', 'non-scaling-stroke')
  svg.append(path)
  return svg
}

export const plusIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
export const tickIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
export const heartIcon = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 86C20 66 8 48 11 31c3-16 24-21 39-3 15-18 36-13 39 3 3 17-9 35-39 55Z" stroke="#2A2A2A" stroke-width="8" stroke-linejoin="round"/></svg>'
export const starUse = '<svg aria-hidden="true"><use href="#i-star"/></svg>'

export const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
