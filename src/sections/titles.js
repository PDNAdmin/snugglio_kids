import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { mm } from '../lib/motion.js'
import { underline } from '../lib/svg.js'

/** Section titles: words rise from a mask, then the pink underline draws in. */
export function titles() {
  const els = [...document.querySelectorAll('[data-split]')]
  const media = gsap.matchMedia()

  media.add(mm.reduced, () => {
    els.forEach(el => addLine(el))
  })

  media.add(mm.motion, () => {
    const splits = els.map(el => {
      const split = SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'w' })
      const path = addLine(el)?.querySelector('path')
      gsap.set(split.words, { yPercent: 110 })
      if (path) gsap.set(path, { drawSVG: '0%' })
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } })
        .to(split.words, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 })
        .to(path ?? {}, { drawSVG: '100%', duration: 0.7, ease: 'power3.inOut' }, '-=0.45')
      return split
    })
    return () => splits.forEach(s => s.revert())
  })
}

function addLine(el) {
  const word = el.querySelector('[data-underline]')
  if (!word) return null
  word.querySelector('.u-line')?.remove()
  const svg = underline()
  word.append(svg)
  return svg
}
