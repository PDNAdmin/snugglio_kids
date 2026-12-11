// Shared helpers for the site: GSAP setup, photos, links, smooth scroll, toast, text effects.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { Flip } from 'gsap/Flip'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import Lenis from 'lenis'
import { animate, press, hover } from 'motion'
import { config } from '../config.js'
import { cart } from '../lib/cart.js'
import { whatsapp, formatPrice } from '../lib/whatsapp.js'
import { categoryMeta, escapeHtml, plusIcon, tickIcon, base as siteBase } from '../lib/svg.js'
import { buttonFeel } from '../lib/motion.js'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, Flip, Draggable, InertiaPlugin, MotionPathPlugin)

export { gsap, ScrollTrigger, SplitText, Flip, Draggable, animate, DrawSVGPlugin }
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches

/**
 * Photo list. Files live in public/photos/.
 */
export const PHOTOS = {
  'kid-1': { label: 'Girl in orange dungarees', file: 'kid-1.jpg' },
  'kid-2': { label: 'Boy, hands up', file: 'kid-2.jpg' },
  'kid-3': { label: 'Baby laughing', file: 'kid-3.jpg' },
  'kid-4': { label: 'Girl in lilac dress', file: 'kid-4.jpg' },
  'kid-5': { label: 'Toddler running', file: 'kid-5.jpg' },
  'kidswear': { label: 'Boy, full outfit', file: 'kidswear.jpg' },
  'shopper': { label: 'Mum and girl shopping', file: 'shopper.jpg' },
  'skincare': { label: 'Lotion on baby', file: 'skincare.jpg' },
  'family': { label: 'Family hug with baby', file: 'family.jpg' },
  'siblings': { label: 'Two boys together', file: 'siblings.jpg' },
}
const silhouette = (baby) => baby
  ? '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="20"/><path d="M22 100c0-26 12-40 28-40s28 14 28 40Z"/></svg>'
  : '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="26" r="15"/><path d="M27 100V62c0-12 10-20 23-20s23 8 23 20v38Z"/></svg>'

/** Fill every <img data-photo="key">. Missing file → labelled placeholder. */
export function photos(root = document) {
  const base = siteBase()
  root.querySelectorAll('img[data-photo]').forEach(img => {
    const p = PHOTOS[img.dataset.photo]
    if (!p) return
    if (!img.alt) img.alt = ''
    img.decoding = 'async'
    img.addEventListener('error', () => {
      const ph = document.createElement('div')
      ph.className = `${img.className} ph-empty`.trim()
      ph.dataset.photo = img.dataset.photo
      ph.innerHTML = `${silhouette(/baby/i.test(p.label))}<span>${escapeHtml(p.label)}<small>photos/${p.file}</small></span>`
      img.replaceWith(ph)
    }, { once: true })
    img.src = `${base}photos/${p.file}`
  })
}

/** WhatsApp / Instagram links. */
export function links() {
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = whatsapp(a.dataset.wa === 'shopper' ? "Hi Snuglio Kiddies, I'd like help finding something for my child." : '')
    a.target = '_blank'; a.rel = 'noopener'
  })
  document.querySelectorAll('[data-ig]').forEach(a => { a.href = `https://instagram.com/${config.instagramHandle}`; a.target = '_blank'; a.rel = 'noopener' })
}

/** Lenis smooth scroll synced to GSAP. */
export function smooth() {
  if (reduced()) return null
  const lenis = new Lenis({ lerp: 0.1 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(t => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]')
    if (!a || a.getAttribute('href').length < 2) return
    const el = document.querySelector(a.getAttribute('href'))
    if (!el) return
    e.preventDefault()
    lenis.scrollTo(el, { offset: -90, duration: 1.3 })
  })
  return lenis
}

/** Product cards from config, rendered with a variation's own template. */
export function products(grid, template, count = 4) {
  const list = config.products.slice(0, count)
  grid.innerHTML = list.map(p => template({
    id: escapeHtml(p.id), name: escapeHtml(p.name), cat: p.category,
    label: (categoryMeta[p.category] ?? categoryMeta.skincare).label,
    icon: (categoryMeta[p.category] ?? categoryMeta.skincare).icon,
    price: formatPrice(p.price), plus: plusIcon,
  })).join('')
  grid.addEventListener('click', e => {
    const btn = e.target.closest('[data-add]')
    if (!btn) return
    cart.add(btn.closest('[data-id]').dataset.id)
    btn.innerHTML = tickIcon
    setTimeout(() => { btn.innerHTML = plusIcon }, 1200)
    toast('Added to cart')
  })
  buttonFeel(grid)
}

/** Cart count in the header. */
export function cartCount() {
  const els = document.querySelectorAll('[data-cart-count]')
  const set = () => els.forEach(el => { el.textContent = cart.count })
  set()
  cart.subscribe(() => {
    set()
    if (!reduced()) els.forEach(el => animate(el, { scale: [1, 1.5, 1] }, { type: 'spring', stiffness: 500, damping: 14 }))
  })
}

let toastEl
export function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement('div')
    toastEl.className = 'toast'
    toastEl.setAttribute('role', 'status')
    document.body.append(toastEl)
  }
  toastEl.textContent = msg
  animate(toastEl, { y: [80, 0], opacity: [0, 1] }, { type: 'spring', stiffness: 400, damping: 26 })
  clearTimeout(toastEl._t)
  toastEl._t = setTimeout(() => animate(toastEl, { y: 80, opacity: 0 }, { duration: 0.25 }), 1600)
}

/** Section titles: words bounce up from a mask. */
export function splitTitles(selector = '[data-split]') {
  if (reduced()) return
  document.querySelectorAll(selector).forEach(el => {
    const split = SplitText.create(el, { type: 'words', mask: 'words' })
    gsap.from(split.words, {
      yPercent: 120, rotate: 6, duration: 1, ease: 'back.out(1.6)', stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    })
  })
}

/** Variation switcher pill (bottom-left). */
export function switcher(current) {
  const nav = document.createElement('nav')
  nav.className = 'v-switch'
  nav.setAttribute('aria-label', 'Design variations')
  nav.innerHTML = ['a', 'a2', 'pop'].map(v =>
    `<a href="./${v}.html" ${v === current ? 'aria-current="page"' : ''}>${v.toUpperCase()}</a>`).join('') +
    '<a href="./index.html" class="v-all">All</a>'
  document.body.append(nav)
}

export function start(current) {
  photos()
  links()
  cartCount()
  switcher(current)
  buttonFeel(document)
  addEventListener('load', () => ScrollTrigger.refresh())
}

/** Size a single-line element so it fills its parent's width. */
export function fitWidth(el, max = 999) {
  const run = () => {
    el.style.fontSize = '100px'
    el.style.display = 'inline-block'
    const w = el.getBoundingClientRect().width
    const parent = el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) - parseFloat(getComputedStyle(el.parentElement).paddingRight)
    el.style.fontSize = Math.min(max, (100 * parent) / w) + 'px'
    el.style.display = 'block'
  }
  run()
  document.fonts.ready.then(run)
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { run(); ScrollTrigger.refresh() }, 150) })
}

/** Ticker loop whose speed and skew follow scroll velocity. */
export function ticker(track, { duration = 20, skew = true, dir = 1 } = {}) {
  const loop = gsap.fromTo(track, { xPercent: dir > 0 ? 0 : -50 }, { xPercent: dir > 0 ? -50 : 0, ease: 'none', duration, repeat: -1 })
  if (reduced()) { loop.pause(); return }
  const sk = gsap.quickTo(track, 'skewX', { duration: 0.4, ease: 'power3' })
  ScrollTrigger.create({
    trigger: track, start: 'top bottom', end: 'bottom top',
    onUpdate: self => {
      const v = self.getVelocity()
      gsap.to(loop, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.min(5, Math.abs(v) / 400)), duration: 0.2, overwrite: true })
      gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3 })
      if (skew) { sk(gsap.utils.clamp(-14, 14, -v / 160)); clearTimeout(track._sk); track._sk = setTimeout(() => sk(0), 120) }
    },
  })
}

/** Jelly press + hover on buttons (Motion). Element must not be animated by GSAP. */
export function squish(selector = '[data-add], [data-squish]') {
  if (reduced()) return
  document.querySelectorAll(selector).forEach(el => {
    if (el.dataset.sq) return
    el.dataset.sq = '1'
    press(el, () => {
      animate(el, { scaleX: 1.12, scaleY: 0.86 }, { duration: 0.12 })
      return () => animate(el, { scaleX: 1, scaleY: 1 }, { type: 'spring', stiffness: 600, damping: 12 })
    })
    if (fine()) hover(el, () => {
      animate(el, { scale: 1.05 }, { type: 'spring', stiffness: 500, damping: 15 })
      return () => animate(el, { scale: 1 }, { type: 'spring', stiffness: 500, damping: 18 })
    })
  })
}
