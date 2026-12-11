# Prompt for Codex

Copy everything below the line into Codex. Run it from the `snuglio kids` folder so Codex can see `assets/`, `BRAND.md` and `ASSET-PROMPTS.md`.

---

You are a senior creative developer at a UK digital agency. Build a mini shop website for **Snuglio Kiddies**, a baby store. The bar is Awwwards Site of the Day: polished, playful, fast. It must also be easy for parents to use on a phone.

Read `BRAND.md` first. It is the source of truth for colours, fonts, illustration rules, motion rules and every line of copy. `assets/inspo-layout.png` shows the layout rhythm we like (big playful headline, coloured category cards, product grid with tabs, "why us" block, reviews, footer). Use its structure only, never its colours, words or photos.

## 1. Facts (the ONLY facts you may use)
- Dermatologist & pediatrician approved baby skincare
- Original / authentic baby products sourced from the UK
- Stylish kids wears
- Kid's personal shopper
- Tagline: "Happy parents ♥ Happy babies"

**Do not invent anything.** No prices, product names, reviews, customer counts, stats, delivery times, fees, return policies, partner logos or awards. Use the copy in `BRAND.md` word for word. If something is unknown, put a clearly labelled placeholder in `src/config.js`.

## 2. Stack (keep it light)
- Plain HTML + **Tailwind CSS v4** + **vanilla JavaScript** (ES modules)
- **Vite** (vanilla template) only to bundle and output static files. Add `@tailwindcss/vite`
- `gsap` with ScrollTrigger, SplitText, DrawSVGPlugin and Flip (all in the free `gsap` package)
- `motion`, Framer Motion's vanilla JS API (`animate`, `spring`, `inView`, `hover`, `press`)
- `lenis` for smooth scroll
- **No React. No Three.js. No backend.** Fonts from Google Fonts with `display=swap` and preconnect: Fredoka 600/700, DM Sans 400/500, Gochi Hand 400.

## 3. File structure
```
index.html
src/
  main.js            // boots Lenis + GSAP, imports sections
  styles.css         // @import "tailwindcss"; @theme tokens; base styles
  config.js          // EVERYTHING the owner edits
  lib/cart.js        // cart state, localStorage, events
  lib/whatsapp.js    // builds wa.me link + message
  lib/motion.js      // shared easings, durations, reduced-motion check
  lib/svg.js         // coded SVG decorations: heart, sparkle, star, cloud, underline
  sections/header.js hero.js marquee.js categories.js shop.js why.js shopper.js reviews.js cart-drawer.js footer.js
public/assets/       // logo.png, mascot-*.svg, icon-*.svg (see ASSET-PROMPTS.md)
```
Move `assets/logo.png` and `assets/reviews-post.png` into `public/assets/`.

### `src/config.js`
```js
export const config = {
  storeName: "Snuglio Kiddies",
  whatsappNumber: "234XXXXXXXXXX", // TODO owner: international format, digits only, no +
  instagramHandle: "snugliokiddies", // TODO owner: confirm handle
  currency: { symbol: "₦", locale: "en-NG" }, // change to "£"/"en-GB" or "$"/"en-US" if needed
  products: [
    // PLACEHOLDERS: replace with real products. Keep this shape.
    { id: "p1", name: "Product name", category: "skincare", price: 0, image: "" },
    { id: "p2", name: "Product name", category: "skincare", price: 0, image: "" },
    { id: "p3", name: "Product name", category: "skincare", price: 0, image: "" },
    { id: "p4", name: "Product name", category: "kidswear", price: 0, image: "" },
    { id: "p5", name: "Product name", category: "kidswear", price: 0, image: "" },
    { id: "p6", name: "Product name", category: "kidswear", price: 0, image: "" },
  ],
  reviews: [
    // Real reviews only: { name: "", text: "" }. Leave empty if none.
  ],
};
```
- Format prices with `Intl.NumberFormat(locale)` and the symbol. A price of `0` shows "Price on request", never a fake number.
- If `image` is empty, show a cream tile with a small mascot (`logo.png` star) and the category icon. It should look intentional, not broken.

### Asset fallback
The mascot SVGs may not exist yet. Check each one. If a file is missing, use `/assets/logo.png` (cropped to the star with `object-position`) so the site never shows a broken image. When `mascot-hero.svg` exists, inline it (fetch + insert) so its named groups `#body #eyes #pupils #mouth #arm-wave #arm-hip #legs` can be animated.

## 4. Design tokens (`@theme` in styles.css)
```
--color-mint:  #8FE0C8;  page base
--color-pink:  #F2467E;  actions, headlines
--color-green: #3DB68A;  second headline colour, tags
--color-yellow:#FFC83D;  stars, highlight marker
--color-cream: #FFFBF2;  cards, tiles, cloud
--color-ink:   #2A2A2A;  text, outlines
--font-display: "Fredoka"; --font-body: "DM Sans"; --font-hand: "Gochi Hand";
```
- Hero headline `clamp(3.5rem, 9vw, 9rem)`, line-height 0.95, tracking -0.02em. Section titles `clamp(2.5rem, 5vw, 5rem)`. Body 17–18px.
- Corners: cards 28px, buttons fully round (pill). Card edges get a 3px ink border plus a solid offset shadow (`6px 6px 0 #2A2A2A`) so they look like the cartoon outline style. Use this consistently on cards and buttons, and nowhere else.
- Coded decorations (`lib/svg.js`) use the same 3px ink stroke as the cards, with round caps and joins.
- One strong colour per section. Pink is only for actions.

**One job per element (follow strictly):**
| Element | Only in |
|---|---|
| Mascot waving | Hero |
| Mascot + lotion | Skincare card |
| Mascot + t-shirt | Kids wears card |
| Mascot + bag + magnifier | Personal shopper |
| Mascot running with parcel | Order-sent moment in cart |
| Mascot asleep on cloud | Empty cart |
| Cloud panel | Reviews |
| Hearts | Tagline, favourite button |
| Sparkle lines | Beside one headline per section max |
| Yellow stars | Ratings, hero |
| Pink hand-drawn underline | One key word per section |

## 5. Page sections (in order, copy from BRAND.md)
1. **Header** (sticky, cream pill on mint, hides on scroll down and shows on scroll up): logo · nav (Shop, Skincare, Kids wears, Personal shopper, Reviews) · cart button with count. On mobile the nav becomes a full-screen mint menu.
2. **Hero:** headline "Safe skincare and stylish clothes for your little one." "Safe skincare" in pink. "stylish clothes" sits on a yellow marker highlight. Supporting line, two buttons (Shop now → #shop, Chat on WhatsApp → wa.me), tagline in Gochi Hand with a heart, mascot waving on the right (below the text on mobile), 3–4 yellow stars around it.
3. **Marquee:** green strip, cream Fredoka text: "Doctor approved skincare ★ Original from the UK ★ Stylish kids wears ★ Personal shopper ★"
4. **Category cards (3):** pink "Baby skincare" (mascot + lotion), green "Kids wears" (mascot + t-shirt), yellow "Personal shopper" (mascot + bag). Each one links to its tab or section, with a round arrow button in the corner like the inspo.
5. **Shop** (#shop): title "Shop for your little one" with the pink underline under "little one". Tabs All · Skincare · Kids wears (pill tabs, the active one has a sliding pill behind it). Grid: 2 columns on mobile, 3 on tablet, 4 on desktop. Card: image tile, category tag, name, price, round "+" add button, heart favourite (local only).
6. **Why shop with us:** 3 points with icons (approved, uk-parcel, dress) and copy from BRAND.md.
7. **Personal shopper** (#personal-shopper): "Can't find what you need?" with the line, button "Message us on WhatsApp" (pre-filled message: "Hi Snuglio Kiddies, I'd like help finding something for my child."), and the mascot with the magnifier.
8. **Reviews** (#reviews): a cream cloud panel (coded SVG, with a soft green offset edge like `reviews-post.png`) with "Customer" in pink and "Reviews" in green, plus 5 yellow stars. Below it, review cards from `config.reviews`. **If empty, show only the button "See our reviews on Instagram".**
9. **Footer:** ink background, cream text: logo, "Baby store", tagline, links, Instagram, WhatsApp, "© 2026 Snuglio Kiddies".
10. **Cart drawer** (right side on desktop, bottom sheet on mobile): "Your cart", line items (name, price, − qty +, remove), total, "Send order on WhatsApp". Empty state: sleeping mascot + "Your cart is empty." + "Shop now".

### WhatsApp
`https://wa.me/${number}?text=${encodeURIComponent(message)}`, opened in a new tab. Order message:
```
Hi Snuglio Kiddies! I'd like to order:
2 × Product name – ₦0
Total: ₦0
```
(For price 0, write "price on request" instead.)

## 6. Motion spec
Use GSAP for scroll and timelines. Use Motion (vanilla) for UI state. **Never animate the same element with both.** Animate only `transform` and `opacity` (plus `stroke-dashoffset` via DrawSVG). Lenis drives scroll and is synced with `gsap.ticker` and `ScrollTrigger.update`. Shared values go in `lib/motion.js`: entrance 0.8s `expo.out`, UI 0.25s, spring `{ stiffness: 400, damping: 30 }`, stagger 0.06.

The feel is bouncy and friendly, like the mascot, but calm. One big moment per screen.

| Where | What | Tool |
|---|---|---|
| Page load | Mint screen, mascot drops in with squash and stretch (y -120 → 0, scaleY 0.8 → 1.1 → 1), headline reveals line by line (SplitText lines, masked rise from 100%, stagger 0.06), then the line, buttons and tagline fade up, then stars pop (scale 0 → 1, back.out). Total under 1.6s. Text is visible if JS fails. | GSAP timeline |
| Hero idle | Mascot floats ±6px (4s sine yoyo). `#eyes` blink (scaleY 1 → 0.1 → 1) every 3–5s at random. `#arm-wave` waves once on hover. Stars follow the pointer slightly with `gsap.quickTo` (max 12px, desktop only). Pause when the hero is off screen. | GSAP |
| Marquee | Infinite loop. Scroll velocity speeds it up a little and flips its direction, then it eases back. | GSAP + ScrollTrigger |
| Category cards | Stagger up on enter (y 60, once). Hover: card lifts, rotates ±2°, and the mascot does a small hop. | Enter: GSAP. Hover: Motion |
| Page colour | Body background tweens mint → cream (shop) → mint (why us) → pale pink `#FFE3EC` (reviews) → ink (footer), scrubbed with ScrollTrigger. | GSAP |
| Section titles | SplitText words rise in. The pink underline draws in (DrawSVG 0 → 100%) after the words. | GSAP |
| Shop tabs | Active pill slides to the new tab (spring). Cards filter with **GSAP Flip**: leaving cards scale to 0.9 and fade, the rest reflow smoothly. | Pill: Motion. Grid: GSAP Flip |
| Add to cart | Clone the product tile, fly it on a curved path into the cart icon (0.6s), then the cart count does a spring bump (scale 1 → 1.3 → 1). The "+" button turns into a tick for 1.2s. | Motion |
| Why us | On desktop, pin for about 150vh. The 3 points step in one by one (icon pops, text rises). On mobile, no pinning: simple staggered entrance. | GSAP ScrollTrigger |
| Personal shopper | Mascot sways a little toward the pointer inside the section (±8px, ±4°). | GSAP quickTo |
| Reviews | Cloud scales 0.9 → 1 with a soft overshoot, then the 5 stars pop one by one (stagger 0.08). | GSAP |
| Cart drawer | Slides in with a spring and the backdrop fades. Line items animate height and opacity in and out. Qty changes bump the number. | Motion |
| Order sent | On "Send order on WhatsApp", the running-parcel mascot crosses the drawer (0.8s), then WhatsApp opens. Use `window.open` inside the click handler first so popup blockers don't fire, and run the animation alongside. | Motion |
| Buttons | Press scale 0.96. Hover lift 2px and the offset shadow grows. Magnetic pull on the "Shop now" hero button only (desktop). | Motion |

**Reduced motion** (`prefers-reduced-motion: reduce`): no Lenis, no pinning, no scrub, no idle loops, no pointer effects, no fly-to-cart. Everything else becomes a 0.2s opacity fade.

**Cleanup:** wrap each section's GSAP in `gsap.context()` and use `gsap.matchMedia()` for desktop/mobile/reduced-motion variants.

## 7. Quality bar
- Mobile first. Test at 375px, 768px and 1440px. Tap targets are at least 44px.
- Lighthouse 90+ on performance, accessibility, best practices and SEO. Lazy-load images below the fold. No layout shift (set width and height on images).
- Semantic HTML (`header`, `nav`, `main`, `section` with headings, `footer`), proper alt text, visible focus rings (pink, 3px), the cart drawer traps focus and closes on Esc, and buttons have aria-labels.
- Contrast: WCAG AA. Ink text on mint and cream. White on pink only for bold text 18px+.
- `<title>Snuglio Kiddies | Baby skincare & kids wears</title>`, meta description built from the facts, OG image `reviews-post.png`, favicon from the logo.
- No console errors. No unused libraries.

## 8. Done checklist
- [ ] Every line of copy matches BRAND.md, with nothing invented
- [ ] Placeholder products show "Product name" / "Price on request" and a neat mascot tile
- [ ] Tabs filter correctly with the Flip animation
- [ ] Cart adds, changes qty and removes items, and survives a page reload
- [ ] WhatsApp opens with the exact order message and total
- [ ] Empty reviews shows only the Instagram button
- [ ] Changing `currency` in config updates every price
- [ ] Missing mascot SVGs fall back to logo.png without broken images
- [ ] Reduced motion works
- [ ] `npm run build` outputs a static `dist/` that works when opened from any static host
