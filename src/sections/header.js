import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { animate, stagger as mStagger } from 'motion'
import { config } from '../config.js'
import { whatsapp } from '../lib/whatsapp.js'
import { reduced } from '../lib/motion.js'
import { scroller } from '../lib/scroll.js'

const messages = {
  general: '',
  shopper: "Hi Snuglio Kiddies, I'd like help finding something for my child.",
}

export function header() {
  const btn = document.querySelector('[data-menu-open]')
  const menu = document.querySelector('[data-menu]')
  const isMenuOpen = () => btn.getAttribute('aria-expanded') === 'true'

  // Contact links from config
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = whatsapp(messages[a.dataset.wa] ?? '') })
  document.querySelectorAll('[data-ig]').forEach(a => { a.href = `https://instagram.com/${config.instagramHandle}` })

  // In-page links: smooth scroll (+ shop filter where asked)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]')
    if (!a || a.getAttribute('href') === '#') return
    const id = a.getAttribute('href')
    const target = id === '#top' ? document.body : document.querySelector(id)
    if (!target) return
    e.preventDefault()
    if (a.dataset.filterLink) document.dispatchEvent(new CustomEvent('shop:filter', { detail: a.dataset.filterLink }))
    if (isMenuOpen()) closeMenu()
    if (id === '#top') scroller.lenis ? scroller.lenis.scrollTo(0) : window.scrollTo(0, 0)
    else scroller.to(target)
  })

  // Hide on scroll down, show on scroll up
  const bar = document.querySelector('[data-header]')
  if (!reduced()) {
    const hide = gsap.quickTo(bar, 'yPercent', { duration: 0.45, ease: 'power3.out' })
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate(self) {
        if (isMenuOpen()) return hide(0)
        hide(self.direction === 1 && self.scroll() > 240 ? -160 : 0)
      },
    })
  }

  // Mobile menu
  function openMenu() {
    btn.setAttribute('aria-expanded', 'true')
    btn.setAttribute('aria-label', 'Close menu')
    menu.hidden = false
    scroller.lock()
    if (reduced()) return
    animate(menu, { opacity: [0, 1] }, { duration: 0.25 })
    animate(menu.querySelectorAll('nav a, .menu-tag'), { y: [40, 0], opacity: [0, 1] }, { type: 'spring', stiffness: 300, damping: 26, delay: mStagger(0.05) })
  }
  function closeMenu() {
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-label', 'Open menu')
    scroller.unlock()
    if (reduced()) { menu.hidden = true; return }
    animate(menu, { opacity: 0 }, { duration: 0.2 })
    setTimeout(() => { if (!isMenuOpen()) menu.hidden = true }, 220)
  }
  btn.addEventListener('click', () => (isMenuOpen() ? closeMenu() : openMenu()))
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isMenuOpen()) { closeMenu(); btn.focus() } })
  matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches && isMenuOpen()) closeMenu() })
}
