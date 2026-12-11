import './styles.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { Flip } from 'gsap/Flip'
import Lenis from 'lenis'
import { mm, buttonFeel } from './lib/motion.js'
import { scroller } from './lib/scroll.js'
import { header } from './sections/header.js'
import { hero } from './sections/hero.js'
import { marquee } from './sections/marquee.js'
import { titles } from './sections/titles.js'
import { categories } from './sections/categories.js'
import { shop } from './sections/shop.js'
import { why } from './sections/why.js'
import { shopper } from './sections/shopper.js'
import { reviews } from './sections/reviews.js'
import { footer } from './sections/footer.js'
import { cartDrawer } from './sections/cart-drawer.js'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, Flip)
gsap.defaults({ ease: 'expo.out' })

// ---- Smooth scroll (off for reduced motion) ----
gsap.matchMedia().add(mm.motion, () => {
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
  scroller.lenis = lenis
  lenis.on('scroll', ScrollTrigger.update)
  const tick = time => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis.destroy()
    scroller.lenis = null
  }
})

// ---- Sections (pinned section first so later triggers measure correctly) ----
why()
header()
cartDrawer()
hero()
marquee()
titles()
categories()
shop()
shopper()
reviews()
footer()
buttonFeel(document)

// ---- Page colour shifts with the section in view ----
gsap.matchMedia().add(mm.motion, () => {
  document.querySelectorAll('[data-bg]').forEach(section => {
    const go = () => gsap.to(document.body, { backgroundColor: section.dataset.bg, duration: 0.7, ease: 'power2.out', overwrite: 'auto' })
    ScrollTrigger.create({ trigger: section, start: 'top 55%', end: 'bottom 55%', onEnter: go, onEnterBack: go })
  })
})

ScrollTrigger.sort()
addEventListener('load', () => ScrollTrigger.refresh())
document.fonts?.ready.then(() => ScrollTrigger.refresh())
