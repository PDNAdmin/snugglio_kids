import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { mm } from '../lib/motion.js'

/** Size the big wordmark to the container width exactly. */
function fit(word) {
  word.style.fontSize = '100px'
  word.style.display = 'inline-block'
  const w = word.getBoundingClientRect().width
  word.style.display = ''
  const avail = word.getBoundingClientRect().width
  word.style.fontSize = `${Math.floor((100 * avail) / w) - 1}px`
}

/** The big wordmark letters bounce up as the footer arrives. */
export function footer() {
  const word = document.querySelector('[data-footer-word]')
  if (!word) return
  fit(word)
  document.fonts?.ready.then(() => fit(word))
  addEventListener('resize', () => fit(word))

  gsap.matchMedia().add(mm.motion, () => {
    const split = SplitText.create(word, { type: 'chars', mask: 'chars' })
    gsap.from(split.chars, {
      yPercent: 105, rotate: 8, duration: 1, ease: 'back.out(1.4)', stagger: 0.035,
      scrollTrigger: { trigger: word, start: 'top 95%', once: true },
    })
    return () => split.revert()
  })
}
