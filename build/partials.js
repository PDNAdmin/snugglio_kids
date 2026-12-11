// Shared header and footer, written into every page when Vite serves or builds it.
// In a page: <!-- @header --> and <!-- @footer --> (options: word, class=extra-class).

const pages = {
  'index.html': { home: true, skip: ['#shop', 'Skip to shop'] },
  'shop.html': { current: 'shop', skip: ['#products', 'Skip to products'] },
  'product.html': { skip: ['#main', 'Skip to content'] },
  'checkout.html': { skip: ['#main', 'Skip to content'] },
}

const cartIcon = '<svg class="x-cart-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l-1.1 11.2a1.5 1.5 0 0 1-1.5 1.3H8.1a1.5 1.5 0 0 1-1.5-1.3L5.5 8.5Z" style="fill:var(--sun)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'

function header(page) {
  const p = pages[page] ?? {}
  const home = p.home ? '' : './index.html'
  const cur = name => (p.current === name ? ' aria-current="page"' : '')
  return `<a class="x-skip" href="${p.skip?.[0] ?? '#main'}">${p.skip?.[1] ?? 'Skip to content'}</a>

  <header class="x-header" data-header>
    <a href="${p.home ? '#top' : './index.html'}" class="x-logo" aria-label="Snuglio Kiddies, home"><img src="%BASE_URL%assets/mascot-hero.svg" alt="" width="34" height="34"><span>Snuglio kiddies<small>Baby store</small></span></a>
    <nav class="x-nav" aria-label="Main">
      <a href="./shop.html"${cur('shop')}>Shop</a><a href="./shop.html?cat=skincare">Skincare</a><a href="./shop.html?cat=kidswear">Kids wears</a><a href="${home}#shopper">Personal shopper</a><a href="${home}#reviews">Reviews</a>
    </nav>
    <div class="x-head-end">
      <button class="x-cart" type="button" data-cart-open data-cart-target aria-haspopup="dialog" aria-controls="cart" aria-label="Cart, 0 items">${cartIcon}<b class="x-cart-label">Cart</b><span data-cart-count>0</span></button>
      <button class="x-menu-btn" type="button" data-menu-open aria-expanded="false" aria-controls="menu" aria-label="Open menu"><i></i><i></i></button>
    </div>
  </header>`
}

function footer(page, opts) {
  const p = pages[page] ?? {}
  const home = p.home ? '' : './index.html'
  const word = opts.includes('word')
  const extra = opts.match(/class=([\w-]+)/)?.[1]
  const links = [
    !p.home && '<a href="./index.html">Home</a>',
    p.current !== 'shop' && '<a href="./shop.html">Shop</a>',
    `<a href="${home}#shopper">Personal shopper</a>`,
    '<a href="#" data-ig>Instagram</a>',
    '<a href="#" data-wa="general">WhatsApp</a>',
  ].filter(Boolean).join('')
  return `<footer class="x-footer${extra ? ' ' + extra : ''}">${word ? '\n    <p class="x-word" data-word aria-hidden="true">Snuglio</p>' : ''}
    <div class="x-foot-row">
      <span>© 2026 Snuglio Kiddies · Baby store</span>
      <nav aria-label="Footer">${links}</nav>
    </div>
  </footer>`
}

export function partials() {
  return {
    name: 'snuglio-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const page = ctx.filename.replace(/\\/g, '/').split('/').pop()
        return html
          .replace('<!-- @header -->', () => header(page))
          .replace(/<!-- @footer ?([^>]*?) ?-->/, (_, o) => footer(page, o))
      },
    },
  }
}
