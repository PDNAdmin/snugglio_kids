# Snuglio Kiddies: Brand Guide

## What we know (the only facts the site may use)
- Dermatologist & pediatrician approved baby skincare
- Original / authentic baby products, sourced from the UK
- Stylish kids wears
- Kid's personal shopper
- Tagline: **Happy parents ♥ Happy babies**
- Logo: yellow star mascot + "Snuglio kiddies" wordmark + "Baby store"

Anything else (prices, product names, delivery times, fees, reviews, numbers) stays out until the owner gives it.

---

## Colours
| Token | Hex | Job |
|---|---|---|
| mint | `#8FE0C8` | Main page background |
| pink | `#F2467E` | Headlines, main buttons, cart, hearts |
| green | `#3DB68A` | Second headline colour, "approved" tags |
| yellow | `#FFC83D` | Mascot, rating stars, highlight marker |
| cream | `#FFFBF2` | Cards, cloud panels, product tiles |
| ink | `#2A2A2A` | Text and all illustration outlines |

Rules:
- One strong colour per section. Mint is the base, and the others take turns.
- Pink means "action" (buttons, cart). Don't use pink for decoration.
- White text on pink only when bold and 18px or bigger.

## Type
| Role | Font | Weight | Use |
|---|---|---|---|
| Headlines | Fredoka | 600–700 | Matches the wordmark. Headlines only. |
| Body / UI | DM Sans | 400–500 | Text, prices, buttons, nav |
| Hand note | Gochi Hand | 400 | The tagline only, max once per screen |

Scale: hero headline `clamp(3.5rem, 9vw, 9rem)` with line-height 0.95 and slight negative tracking. Section titles `clamp(2.5rem, 5vw, 5rem)`. Body 17–18px, line-height 1.5. Keep big headlines and calm body text. The contrast between them is what makes it look premium.

## Illustration style
**1930s rubber-hose cartoon, drawn clean and modern.** It comes straight from the mascot.
- One dark outline (`#2A2A2A`) on every shape, the same thickness everywhere
- Flat fills from the 6 brand colours only. No gradients, shading, 3D, texture or glow
- Rubber-hose limbs, white cartoon gloves, striped socks, pink sneakers
- The star mascot is the only character. No AI-made children, no AI-made product photos

### One job per element
Each element lives in one place. Repeating them everywhere makes a site look cheap.

| Element | Only appears in |
|---|---|
| Mascot waving | Hero |
| Mascot with lotion bottle | Skincare category card |
| Mascot holding tiny t-shirt | Kids wears category card |
| Mascot with bag + magnifying glass | Personal shopper section |
| Mascot running with parcel | "Order sent" moment in cart |
| Mascot asleep on cloud | Empty cart |
| Cloud panel | Reviews section |
| Hearts | Tagline, favourite button |
| Sparkle lines | Beside a headline, max 1 per section |
| Yellow stars | Ratings, hero |
| Pink hand-drawn underline | One key word per section |

## Motion
Motion should feel like the mascot: bouncy and friendly, but calm. It helps people understand and never pulls attention away.

- **GSAP** (ScrollTrigger, SplitText, DrawSVG, Flip): scroll and page timelines
- **Framer Motion** (`motion` package, vanilla JS API): UI state such as cart, buttons and drawers
- A single element is never animated by both
- **Lenis** smooth scroll, driven by the GSAP ticker
- Entrances 0.7–1.0s (`expo.out` / `power3.out`). UI 0.2–0.35s. Springs: stiffness 400, damping 30. Stagger 0.04–0.08s
- One big moment per screen. Everything else stays small
- `prefers-reduced-motion`: no scroll effects, no idle loops, simple fades only
- No Three.js. The brand is flat 2D, and 3D would clash and slow phones down

---

## Copy
Plain words. Say what we do and what we sell.

**Nav:** Shop · Skincare · Kids wears · Personal shopper · Reviews · Cart (n)

**Hero**
- Headline: Safe skincare and stylish clothes for your little one.
- Line: Original baby products from the UK. Our skincare is approved by dermatologists and pediatricians.
- Buttons: Shop now · Chat on WhatsApp
- Tagline: Happy parents ♥ Happy babies

**Marquee:** Doctor approved skincare ★ Original from the UK ★ Stylish kids wears ★ Personal shopper ★

**Category cards**
- Baby skincare: Approved by dermatologists and pediatricians.
- Kids wears: Stylish clothes for kids.
- Personal shopper: Tell us what you need. We shop for it.

**Shop:** Shop for your little one. Tabs: All · Skincare · Kids wears

**Why shop with us**
- Doctor approved: Our baby skincare is approved by dermatologists and pediatricians.
- 100% original: Every product is authentic and sourced from the UK.
- Stylish kids wears: Clothes your kids will love to wear.

**Personal shopper**
- Can't find what you need?
- Tell us what your child needs. We'll find it for you.
- Button: Message us on WhatsApp

**Reviews:** Customer Reviews ★★★★★ (real reviews only; if none, button: See our reviews on Instagram)

**Cart:** Your cart · Your cart is empty. · Send order on WhatsApp

**WhatsApp order message**
```
Hi Snuglio Kiddies! I'd like to order:
2 × [Product name] – ₦[price]
1 × [Product name] – ₦[price]
Total: ₦[total]
```

**Footer:** Logo · Baby store · Happy parents ♥ Happy babies · Shop · Personal shopper · Instagram · WhatsApp · © 2026 Snuglio Kiddies
