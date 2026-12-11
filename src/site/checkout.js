import { boot, RM, gsap, animate, cart, toast, readStorage, writeStorage, scroller } from './common.js'
import './checkout.css'
import { SplitText } from '../variations/shared.js'
import { orderMessage, orderTotal, whatsapp } from '../lib/whatsapp.js'
import { lineHtml, bindLines } from './drawer.js'

boot()

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const form = $('[data-form]')
const detailsKey = 'snuglio-details'

/* ---------- Order summary ---------- */
const list = $('[data-sum-lines]')
let seen = new Set(), firstRender = true
function render() {
  const lines = cart.lines
  const empty = lines.length === 0
  $('[data-c-empty]').hidden = !empty
  $('[data-c-layout]').hidden = empty
  $('[data-steps]').hidden = empty
  const n = cart.count
  $('[data-sum-count]').textContent = `${n} ${n === 1 ? 'item' : 'items'}`
  $('[data-sum-total]').textContent = orderTotal(lines)
  list.innerHTML = lines.map(lineHtml).join('')
  if (!RM && !firstRender) {
    const fresh = [...list.children].filter(li => !seen.has(li.dataset.key))
    if (fresh.length) animate(fresh, { opacity: [0, 1], y: [14, 0] }, { duration: 0.3 })
    if (empty) gsap.from('[data-c-empty] > *', { y: 30, autoAlpha: 0, duration: 0.7, ease: 'back.out(1.7)', stagger: 0.07 })
  }
  seen = new Set(lines.map(l => l.key))
  firstRender = false
}
cart.subscribe(render)
render()
bindLines(list)

/* ---------- Fields ---------- */
const rules = {
  name: v => v.trim().length >= 2 || 'Please enter your full name.',
  phone: v => { const d = v.replace(/[\s()+.-]/g, ''); return (/^\d{7,15}$/.test(d)) || 'Please enter a phone number we can reach on WhatsApp.' },
  address: v => v.trim().length >= 5 || 'Please enter your delivery address.',
  city: v => v.trim().length >= 2 || 'Please enter your city and state.',
  note: () => true,
}
const fields = $$('[data-field]').map(wrap => {
  const input = wrap.querySelector('input, textarea')
  return { wrap, input, rule: rules[input.dataset.rule], err: wrap.querySelector('.c-err'), touched: false }
})
const byName = n => fields.find(f => f.input.name === n)

function check(f, show = f.touched) {
  const res = f.rule(f.input.value)
  const ok = res === true
  if (!f.err) return ok
  const wasBad = f.wrap.classList.contains('is-invalid')
  f.wrap.classList.toggle('is-valid', ok && f.input.value.trim() !== '')
  f.wrap.classList.toggle('is-invalid', !ok && show)
  f.input.setAttribute('aria-invalid', String(!ok && show))
  if (!ok && show) {
    f.input.setAttribute('aria-describedby', f.err.id)
    if (f.err.textContent !== res) {
      f.err.innerHTML = `<svg aria-hidden="true"><use href="#alert"/></svg>${res}`
      if (!RM && !wasBad) animate(f.err, { opacity: [0, 1], y: [-6, 0] }, { duration: 0.25 })
    }
  } else { f.err.textContent = ''; f.input.removeAttribute('aria-describedby') }
  if (ok && f.input.value.trim() && !RM && !f.wasOk) animate(f.wrap.querySelector('.c-ok'), { scale: [0, 1.25, 1] }, { duration: 0.4 })
  f.wasOk = ok && !!f.input.value.trim()
  return ok
}

// Saved details
const remember = $('[data-remember]')
const saved = readStorage(detailsKey, null)
if (saved && typeof saved === 'object') {
  for (const f of fields) if (typeof saved[f.input.name] === 'string') f.input.value = saved[f.input.name]
  fields.forEach(f => { if (f.input.value) { f.touched = true; check(f) } })
}
const saveDetails = () => {
  if (remember.getAttribute('aria-checked') !== 'true') return
  writeStorage(detailsKey, Object.fromEntries(fields.map(f => [f.input.name, f.input.value])))
}
remember.addEventListener('click', () => {
  const on = remember.getAttribute('aria-checked') !== 'true'
  remember.setAttribute('aria-checked', String(on))
  on ? saveDetails() : writeStorage(detailsKey, null)
})

const note = byName('note').input
const chars = $('[data-chars]')
const paintChars = () => { chars.textContent = `${note.value.length}/400` }
paintChars()

fields.forEach(f => {
  f.input.addEventListener('blur', () => { if (f.input.value.trim()) f.touched = true; check(f); steps() })
  f.input.addEventListener('input', () => { check(f); steps(); saveDetails(); if (f.input === note) paintChars() })
})

/* ---------- Steps ---------- */
const stepEls = $$('[data-step]')
function steps() {
  const a = ['name', 'phone'].every(n => byName(n).rule(byName(n).input.value) === true)
  const b = ['address', 'city'].every(n => byName(n).rule(byName(n).input.value) === true)
  const states = [a ? 'done' : 'current', b ? 'done' : a ? 'current' : '', a && b ? 'current' : '']
  stepEls.forEach((el, i) => {
    const was = el.className
    el.className = states[i] ? 'is-' + states[i] : ''
    if (states[i] === 'done' && was !== 'is-done' && !RM) animate(el.querySelector('span'), { scale: [0.6, 1.2, 1] }, { duration: 0.4 })
  })
}
steps()

/* ---------- Send ---------- */
let lastUrl = ''
form.addEventListener('submit', e => {
  e.preventDefault()
  const lines = cart.lines
  if (!lines.length) return
  const bad = fields.filter(f => { f.touched = true; return !check(f, true) })
  steps()
  if (bad.length) {
    toast('Please check the highlighted fields')
    bad[0].input.focus({ preventScroll: true })
    scroller.to(bad[0].wrap)
    if (!RM) bad.forEach(f => gsap.fromTo(f.wrap, { x: 0 }, { keyframes: { x: [0, -10, 9, -6, 4, 0] }, duration: 0.45, ease: 'power1.out' }))
    return
  }
  const v = n => byName(n).input.value.trim()
  const message = [
    orderMessage(lines),
    '',
    `Name: ${v('name')}`,
    `Phone: ${v('phone')}`,
    `Address: ${v('address')}, ${v('city')}`,
    ...(v('note') ? [`Note: ${v('note')}`] : []),
  ].join('\n')
  lastUrl = whatsapp(message)
  // Open inside the click so popup blockers allow it
  const win = window.open(lastUrl, '_blank')
  if (win) win.opener = null
  saveDetails()
  showDone()
})

/* ---------- Done ---------- */
const done = $('[data-done]')
let doneFocus
function showDone() {
  $('[data-done-again]').href = lastUrl
  doneFocus = document.activeElement
  done.hidden = false
  scroller.lock()
  $('[data-done-again]').focus({ preventScroll: true })
  if (RM) return
  const card = done.querySelector('.c-done-card')
  gsap.fromTo(done, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
  gsap.fromTo(card, { y: 80, scale: 0.9, rotation: -3 }, { y: 0, scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.6)' })
  const m = $('[data-done-mascot]')
  gsap.timeline()
    .fromTo(m, { x: -260 }, { x: 0, duration: 0.9, ease: 'power3.out' })
    .fromTo(m, { y: 0 }, { y: -16, duration: 0.15, yoyo: true, repeat: 5, ease: 'sine.out' }, 0)
    .to(m, { rotation: -8, duration: 0.2, yoyo: true, repeat: 1 }, 0.9)
  gsap.from(card.querySelectorAll('h2, p, .c-done-ctas > *, .c-done-close'), { y: 20, autoAlpha: 0, duration: 0.5, stagger: 0.06, delay: 0.25, ease: 'power3.out' })
}
function hideDone() {
  const finish = () => { done.hidden = true; scroller.unlock(); doneFocus?.focus?.({ preventScroll: true }) }
  if (RM) return finish()
  gsap.to(done, { autoAlpha: 0, duration: 0.25, onComplete: finish })
}
$('[data-done-close]').addEventListener('click', hideDone)
done.addEventListener('click', e => { if (e.target === done) hideDone() })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !done.hidden) hideDone() })
$('[data-done-new]').addEventListener('click', () => {
  cart.clear()
  location.href = './shop.html'
})

/* ---------- Entrance ---------- */
if (!RM) {
  document.fonts.ready.then(() => {
    const split = SplitText.create('[data-c-title]', { type: 'chars', mask: 'chars' })
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from(split.chars, { yPercent: 110, duration: 0.9, stagger: 0.035 }, 0)
      .from('.c-back, [data-step]', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, 0.1)
      .from('[data-c-in]', { y: 50, autoAlpha: 0, duration: 0.9, stagger: 0.1, clearProps: 'transform,opacity,visibility' }, 0.2)
      .from('.c-lines .line', { x: 30, autoAlpha: 0, duration: 0.6, stagger: 0.05, clearProps: 'transform,opacity,visibility' }, 0.5)
  })
}
