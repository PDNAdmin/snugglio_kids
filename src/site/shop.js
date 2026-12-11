import { boot, RM, gsap, ScrollTrigger, animate, config, escapeHtml, formatPrice, productCard, bindProducts, favs, scroller } from './common.js'
import './shop.css'
import { SplitText, Flip, fitWidth, splitTitles } from './shared.js'

boot()

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const products = config.products.map((p, i) => ({ ...p, order: i }))
const CATS = { skincare: 'Baby skincare', kidswear: 'Kids wears' }
const SORTS = { featured: 'Featured', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low', name: 'Name: A to Z' }
const priced = products.filter(p => p.price > 0)
const priceMin = priced.length ? Math.floor(Math.min(...priced.map(p => p.price))) : 0
const priceMax = priced.length ? Math.ceil(Math.max(...priced.map(p => p.price))) : 0

/* ---------- State (kept in the URL so links and refreshes keep it) ---------- */
const url = new URLSearchParams(location.search)
const state = {
  cats: new Set((url.get('cat') ?? '').split(',').filter(c => c in CATS)),
  q: url.get('q') ?? '',
  sort: url.get('sort') in SORTS ? url.get('sort') : 'featured',
  saved: url.get('saved') === '1',
  lo: Number(url.get('min')) || priceMin,
  hi: Number(url.get('max')) || priceMax,
}
const priceActive = () => priced.length > 0 && (state.lo > priceMin || state.hi < priceMax)

function saveUrl() {
  const u = new URLSearchParams()
  if (state.cats.size) u.set('cat', [...state.cats].join(','))
  if (state.q.trim()) u.set('q', state.q.trim())
  if (state.sort !== 'featured') u.set('sort', state.sort)
  if (state.saved) u.set('saved', '1')
  if (priceActive()) { u.set('min', state.lo); u.set('max', state.hi) }
  const qs = u.toString()
  history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''))
}

/* ---------- Grid ---------- */
const grid = $('[data-grid]')
grid.innerHTML = products.map((p, i) => productCard(p, i)).join('')
const cards = new Map($$('.x-prod', grid).map(li => [li.dataset.id, li]))
bindProducts(grid, { onFav: () => state.saved && update() })

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
function highlight(name, q) {
  const safe = escapeHtml(name)
  if (!q) return safe
  const i = norm(name).indexOf(norm(q))
  if (i < 0) return safe
  return escapeHtml(name.slice(0, i)) + '<mark>' + escapeHtml(name.slice(i, i + q.length)) + '</mark>' + escapeHtml(name.slice(i + q.length))
}

function results() {
  const q = norm(state.q.trim())
  const list = products.filter(p => {
    if (state.cats.size && !state.cats.has(p.category)) return false
    if (state.saved && !favs.has(p.id)) return false
    if (priceActive() && (p.price <= 0 || p.price < state.lo || p.price > state.hi)) return false
    if (q && !norm(`${p.name} ${CATS[p.category] ?? ''}`).includes(q)) return false
    return true
  })
  // "Price on request" items always go last when sorting by price
  const byPrice = dir => (a, b) => (a.price <= 0) - (b.price <= 0) || dir * (a.price - b.price) || a.order - b.order
  const sorters = {
    featured: (a, b) => a.order - b.order,
    'price-asc': byPrice(1),
    'price-desc': byPrice(-1),
    name: (a, b) => a.name.localeCompare(b.name) || a.order - b.order,
  }
  return list.sort(sorters[state.sort])
}

let first = true
function update() {
  const list = results()
  const keep = new Set(list.map(p => p.id))
  const flipState = RM || first ? null : Flip.getState([...cards.values()])
  cards.forEach((li, id) => { li.hidden = !keep.has(id) })
  list.forEach(p => {
    const li = cards.get(p.id)
    grid.append(li)
    li.querySelector('[data-name]').innerHTML = highlight(p.name, state.q.trim())
  })
  if (flipState) {
    Flip.from(flipState, {
      duration: 0.65, ease: 'power3.inOut', absolute: true, scale: true, nested: true,
      onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.85, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.6)', stagger: 0.04 }),
      onLeave: els => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.3, ease: 'power2.in' }),
      onComplete: () => ScrollTrigger.refresh(),
    })
  }
  $('[data-empty]').hidden = list.length > 0
  if (!list.length && !RM && !first) gsap.from('[data-empty] > *', { y: 30, autoAlpha: 0, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.06 })
  setCount(list.length)
  syncControls()
  if (!first) saveUrl()
  first = false
}

let shown = 0
function setCount(n) {
  const out = $('[data-result-count]')
  $('[data-result-word]').textContent = n === 1 ? 'product' : 'products'
  $('[data-sheet-count]').textContent = n
  if (RM || first) { out.textContent = n; shown = n; return }
  const o = { v: shown }
  gsap.to(o, { v: n, duration: 0.5, ease: 'power2.out', onUpdate: () => { out.textContent = Math.round(o.v) } })
  animate(out, { scale: [1, 1.25, 1] }, { type: 'spring', stiffness: 500, damping: 15 })
  shown = n
}

/* ---------- Category cards + checkboxes ---------- */
const countIn = cat => products.filter(p => cat === 'all' || p.category === cat).length
$$('[data-cat-count]').forEach(el => { const n = countIn(el.dataset.catCount); el.textContent = `${n} ${n === 1 ? 'product' : 'products'}` })
$$('[data-check-count]').forEach(el => { el.textContent = countIn(el.dataset.checkCount) })

$$('[data-cat-card]').forEach(btn => btn.addEventListener('click', () => {
  const c = btn.dataset.catCard
  state.cats = c === 'all' ? new Set() : new Set([c])
  update()
  const bar = $('[data-bar]')
  if (bar.getBoundingClientRect().top > innerHeight * 0.75) scroller.to(bar)
}))
$$('[data-cat-check]').forEach(btn => btn.addEventListener('click', () => {
  const c = btn.dataset.catCheck
  state.cats.has(c) ? state.cats.delete(c) : state.cats.add(c)
  update()
}))

/* ---------- Saved switch ---------- */
$('[data-saved]').addEventListener('click', () => { state.saved = !state.saved; update() })

/* ---------- Price range (only when real prices exist) ---------- */
const rMin = $('[data-range-min]'), rMax = $('[data-range-max]')
if (priced.length && priceMax > priceMin) {
  $('[data-price-group]').hidden = false
  const step = Math.max(1, Math.round((priceMax - priceMin) / 100))
  for (const r of [rMin, rMax]) Object.assign(r, { min: priceMin, max: priceMax, step })
  let t
  const onRange = (e) => {
    let lo = Number(rMin.value), hi = Number(rMax.value)
    if (lo > hi) e.target === rMin ? (lo = hi) : (hi = lo)
    state.lo = lo; state.hi = hi
    paintRange()
    clearTimeout(t); t = setTimeout(update, 160)
  }
  rMin.addEventListener('input', onRange)
  rMax.addEventListener('input', onRange)
}
function paintRange() {
  if (!priced.length || priceMax <= priceMin) return
  rMin.value = state.lo; rMax.value = state.hi
  const pct = v => ((v - priceMin) / (priceMax - priceMin)) * 100
  const fill = $('[data-range-fill]')
  fill.style.left = pct(state.lo) + '%'; fill.style.right = (100 - pct(state.hi)) + '%'
  $('[data-range-low]').textContent = formatPrice(state.lo)
  $('[data-range-high]').textContent = formatPrice(state.hi)
}

/* ---------- Search ---------- */
const search = $('[data-search]')
const clearBtn = $('[data-search-clear]')
search.value = state.q
let st
search.addEventListener('input', () => {
  state.q = search.value
  clearBtn.hidden = !search.value
  clearTimeout(st); st = setTimeout(update, 140)
})
search.addEventListener('keydown', e => { if (e.key === 'Escape' && search.value) { e.stopPropagation(); clearSearch() } })
clearBtn.addEventListener('click', () => { clearSearch(); search.focus() })
function clearSearch() { search.value = ''; state.q = ''; clearBtn.hidden = true; update() }
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.target.closest('input, textarea, [contenteditable]')) return
  e.preventDefault(); search.focus()
})

/* ---------- Sort dropdown (custom listbox) ---------- */
const sortBtn = $('[data-sort-btn]')
const sortList = $('[data-sort-list]')
const opts = $$('[role="option"]', sortList)
let sortOpen = false, active = 0
function openSort() {
  sortOpen = true
  sortBtn.setAttribute('aria-expanded', 'true')
  sortList.hidden = false
  active = Math.max(0, opts.findIndex(o => o.dataset.value === state.sort))
  paintActive()
  sortList.focus({ preventScroll: true })
  if (!RM) {
    animate(sortList, { opacity: [0, 1], scale: [0.92, 1], y: [-8, 0] }, { type: 'spring', stiffness: 500, damping: 32 })
    animate(opts, { opacity: [0, 1], x: [-8, 0] }, { duration: 0.25, delay: i => 0.03 * i })
  }
}
function closeSort(focusBtn = true) {
  if (!sortOpen) return
  sortOpen = false
  sortBtn.setAttribute('aria-expanded', 'false')
  const done = () => { if (!sortOpen) sortList.hidden = true }
  if (RM) done(); else animate(sortList, { opacity: 0, scale: 0.95, y: -6 }, { duration: 0.15 }).then(done)
  if (focusBtn) sortBtn.focus({ preventScroll: true })
}
function paintActive() {
  opts.forEach((o, i) => o.classList.toggle('is-active', i === active))
  sortList.setAttribute('aria-activedescendant', (opts[active].id ||= 'sort-' + opts[active].dataset.value))
}
function choose(i) { state.sort = opts[i].dataset.value; closeSort(); update() }
sortBtn.addEventListener('click', () => (sortOpen ? closeSort() : openSort()))
sortBtn.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); openSort() } })
opts.forEach((o, i) => {
  o.addEventListener('click', () => choose(i))
  o.addEventListener('pointermove', () => { if (active !== i) { active = i; paintActive() } })
})
sortList.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % opts.length; paintActive() }
  else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active + opts.length - 1) % opts.length; paintActive() }
  else if (e.key === 'Home') { e.preventDefault(); active = 0; paintActive() }
  else if (e.key === 'End') { e.preventDefault(); active = opts.length - 1; paintActive() }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active) }
  else if (e.key === 'Escape' || e.key === 'Tab') closeSort(e.key === 'Escape')
})
document.addEventListener('pointerdown', e => { if (sortOpen && !e.target.closest('[data-sort]')) closeSort(false) })

/* ---------- Active chips ---------- */
const chipsEl = $('[data-chips]')
function chips() {
  const list = []
  state.cats.forEach(c => list.push({ key: 'cat:' + c, label: CATS[c] }))
  if (state.q.trim()) list.push({ key: 'q', label: `“${state.q.trim()}”` })
  if (state.saved) list.push({ key: 'saved', label: 'Saved items' })
  if (priceActive()) list.push({ key: 'price', label: `${formatPrice(state.lo)} – ${formatPrice(state.hi)}` })
  const before = new Set($$('[data-chip]', chipsEl).map(c => c.dataset.chip))
  chipsEl.innerHTML = list.map(c => `<li data-chip="${escapeHtml(c.key)}"><button type="button" aria-label="Remove filter ${escapeHtml(c.label)}">${escapeHtml(c.label)}<svg aria-hidden="true"><use href="#close"/></svg></button></li>`).join('') +
    (list.length > 1 ? '<li><button type="button" class="s-chip-clear" data-clear-all>Clear all</button></li>' : '')
  if (!RM) $$('[data-chip]', chipsEl).filter(c => !before.has(c.dataset.chip)).forEach(c => animate(c, { scale: [0.6, 1], opacity: [0, 1] }, { type: 'spring', stiffness: 500, damping: 20 }))
  return list.length
}
chipsEl.addEventListener('click', e => {
  const li = e.target.closest('[data-chip]')
  if (!li) return
  const k = li.dataset.chip
  if (k.startsWith('cat:')) state.cats.delete(k.slice(4))
  else if (k === 'q') { search.value = ''; state.q = ''; clearBtn.hidden = true }
  else if (k === 'saved') state.saved = false
  else if (k === 'price') { state.lo = priceMin; state.hi = priceMax }
  update()
})
document.addEventListener('click', e => {
  if (!e.target.closest('[data-clear-all]')) return
  state.cats.clear(); state.q = ''; state.saved = false; state.lo = priceMin; state.hi = priceMax
  search.value = ''; clearBtn.hidden = true
  update()
})

/* ---------- Keep every control in step with the state ---------- */
function syncControls() {
  $$('[data-cat-card]').forEach(b => {
    const c = b.dataset.catCard
    const on = c === 'all' ? state.cats.size === 0 : state.cats.size === 1 && state.cats.has(c)
    if (b.getAttribute('aria-pressed') !== String(on) && on && !RM && !first) animate(b.querySelector('.s-cat-tick'), { scale: [0, 1.3, 1], rotate: [-45, 0] }, { duration: 0.45 })
    b.setAttribute('aria-pressed', String(on))
    // Phones: bring the chosen card into view in the sideways rail
    if (on) { const rail = b.parentElement; if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: b.offsetLeft - rail.firstElementChild.offsetLeft, behavior: first || RM ? 'auto' : 'smooth' }) }
  })
  $$('[data-cat-check]').forEach(b => {
    const on = state.cats.has(b.dataset.catCheck)
    if (b.getAttribute('aria-checked') !== String(on) && on && !RM) animate(b.querySelector('.s-box svg'), { scale: [0, 1.2, 1] }, { type: 'spring', stiffness: 600, damping: 16 })
    b.setAttribute('aria-checked', String(on))
  })
  $('[data-saved]').setAttribute('aria-checked', String(state.saved))
  $('[data-sort-current]').textContent = SORTS[state.sort]
  opts.forEach(o => o.setAttribute('aria-selected', String(o.dataset.value === state.sort)))
  paintRange()
  const n = chips()
  const filterCount = state.cats.size + (state.saved ? 1 : 0) + (priceActive() ? 1 : 0)
  const badge = $('[data-filter-badge]')
  badge.hidden = filterCount === 0
  badge.textContent = filterCount
  $('.s-status').classList.toggle('has-chips', n > 0)
}

/* ---------- Filters sheet (phones and tablets) ---------- */
const sheet = $('[data-filters]')
const sheetBg = $('[data-sheet-backdrop]')
const openBtn = $('[data-filters-open]')
const isSheet = () => matchMedia('(max-width: 899px)').matches
let sheetOpen = false
function setSheet(v) {
  if (v === sheetOpen || !isSheet()) return
  sheetOpen = v
  openBtn.setAttribute('aria-expanded', String(v))
  if (v) {
    sheet.classList.add('is-open'); sheetBg.hidden = false
    scroller.lock()
    sheet.querySelector('[data-filters-close]').focus({ preventScroll: true })
    if (RM) return
    animate(sheetBg, { opacity: [0, 1] }, { duration: 0.25 })
    animate(sheet, { y: ['100%', '0%'] }, { type: 'spring', stiffness: 320, damping: 34 })
    animate($$('.s-group, .s-clear', sheet), { opacity: [0, 1], y: [20, 0] }, { duration: 0.35, delay: i => 0.1 + i * 0.05 })
  } else {
    scroller.unlock()
    const done = () => { if (!sheetOpen) { sheet.classList.remove('is-open'); sheetBg.hidden = true; sheet.style.transform = '' } }
    openBtn.focus({ preventScroll: true })
    if (RM) return done()
    animate(sheetBg, { opacity: 0 }, { duration: 0.2 })
    animate(sheet, { y: '100%' }, { duration: 0.28, ease: [0.4, 0, 1, 1] }).then(done)
  }
}
openBtn.addEventListener('click', () => setSheet(true))
$$('[data-filters-close]').forEach(b => b.addEventListener('click', () => setSheet(false)))
sheetBg.addEventListener('click', () => setSheet(false))
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetOpen) setSheet(false) })
matchMedia('(max-width: 899px)').addEventListener('change', e => { if (!e.matches && sheetOpen) { sheetOpen = true; setSheet(false); sheet.classList.remove('is-open'); sheetBg.hidden = true; scroller.unlock() } })

/* ---------- Sticky bar shadow ---------- */
ScrollTrigger.create({ trigger: '[data-bar]', start: 'top top+=1', end: 'max', onToggle: s => $('[data-bar]').classList.toggle('is-stuck', s.isActive) })

/* ---------- Start ---------- */
update()
fitWidth($('[data-word]'))
fitTitle()

function fitTitle() {
  const t = $('[data-s-title]')
  const run = () => {
    t.style.fontSize = '100px'
    const avail = t.parentElement.parentElement.clientWidth * (innerWidth >= 900 ? 0.62 : 1)
    t.style.fontSize = Math.min(340, Math.floor(100 * avail / t.scrollWidth)) + 'px'
  }
  t.style.display = 'inline-block'
  run()
  document.fonts.ready.then(run)
  addEventListener('resize', run)
}

if (!RM) {
  splitTitles()
  document.fonts.ready.then(() => {
    fitTitle()
    const split = SplitText.create('[data-s-title]', { type: 'chars', mask: 'chars' })
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.from(split.chars, { yPercent: 110, rotate: 8, duration: 1, stagger: 0.05 }, 0)
      .from('[data-s-in]', { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.15)
      .from('.s-cat', { y: 60, rotation: i => (i - 1) * 3, duration: 1, ease: 'back.out(1.3)', stagger: 0.08 }, 0.1)
      .from('[data-bar]', { y: 24, autoAlpha: 0, duration: 0.8 }, 0.35)
      .from('.s-grid .x-prod:not([hidden])', { y: 70, autoAlpha: 0, duration: 0.9, stagger: 0.06, clearProps: 'transform,opacity,visibility' }, 0.45)
      .from('.s-filters:not(.is-open) .s-group, .s-filters .s-clear', { x: -30, autoAlpha: 0, duration: 0.7, stagger: 0.06, clearProps: 'transform,opacity,visibility' }, 0.5)
    const word = SplitText.create('[data-word]', { type: 'chars', mask: 'chars' })
    gsap.from(word.chars, { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.x-footer', start: 'top 90%', once: true } })
  })
}
