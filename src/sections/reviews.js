import gsap from 'gsap'
import { config } from '../config.js'
import { mm } from '../lib/motion.js'
import { escapeHtml, starUse } from '../lib/svg.js'

export function reviews() {
  const body = document.querySelector('[data-reviews]')
  const list = (config.reviews ?? []).filter(r => r && r.text && r.name)
  const ig = `https://instagram.com/${config.instagramHandle}`

  // Real reviews only. None yet → point to Instagram.
  body.innerHTML = list.length
    ? `<ul class="review-grid">${list.map(r => `
        <li class="review">
          <div class="review-stars" aria-label="5 stars">${starUse.repeat(5)}</div>
          <p>“${escapeHtml(r.text)}”</p>
          <cite>${escapeHtml(r.name)}</cite>
        </li>`).join('')}</ul>
       <a class="btn btn-cream" href="${ig}" target="_blank" rel="noopener">See more on Instagram</a>`
    : `<a class="btn btn-cream" href="${ig}" target="_blank" rel="noopener">See our reviews on Instagram</a>`

  gsap.matchMedia().add(mm.motion, () => {
    const cloud = document.querySelector('[data-cloud]')
    const stars = cloud.querySelectorAll('[data-star]')
    gsap.timeline({ scrollTrigger: { trigger: cloud, start: 'top 80%', once: true } })
      .from(cloud, { scale: 0.86, autoAlpha: 0, duration: 1.1, ease: 'elastic.out(1, 0.6)' })
      .from(cloud.querySelectorAll('.cloud-title span'), { yPercent: 60, autoAlpha: 0, duration: 0.7, ease: 'expo.out', stagger: 0.08 }, 0.15)
      .from(stars, { scale: 0, rotate: -60, duration: 0.5, ease: 'back.out(3)', stagger: 0.08 }, 0.45)
      .from(body.children, { y: 30, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08 }, 0.6)
  })
}
