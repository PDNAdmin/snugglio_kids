# Snuglio Kiddies: Asset Prompts

These prompts make 6 mascot poses and 1 icon sheet. That's all the generated art the site needs. Decorations (hearts, sparkles, clouds, underlines, stars) are drawn in code as SVG, so don't generate them.

---

## ChatGPT settings
1. Use the latest image model in ChatGPT. Pick **Square (1:1)**.
2. **Use ONE chat for everything.** A new chat loses the style.
3. **Attach `assets/logo.png` to every prompt.** Once you have a pose you like, attach it as a second reference for the next ones.
4. One asset per message.
5. If it's close but wrong, **fix it, don't restart**. Say exactly what's wrong:
   - "Make the outline thicker and the same everywhere, like the logo."
   - "Remove all shading and gradients. Flat colours only."
   - "Make the star shape and face match the logo exactly."
   - "Remove the background. Transparent."
6. Download as PNG.

If you use the API instead of the ChatGPT app:
`quality: "high"`, `background: "transparent"`, `output_format: "png"`, `size: "1024x1024"`.

> The logo file is small (150px). If the owner has a bigger or original version, use that as the reference. The results will be much better.

---

## Cleanup (this is what makes it look illustrator-made)
AI output is never perfectly consistent. This step fixes that.
1. **Vectorise** each PNG with vectorizer.ai or Illustrator Image Trace. Limit colours to the 6 brand colours.
2. **Clean up** in Illustrator or Figma: make every outline the same weight, snap colours to the exact hex codes, and delete stray points.
3. **Hero pose only:** split into layers and name the groups exactly:
   `#body`, `#eyes`, `#pupils`, `#mouth`, `#arm-wave`, `#arm-hip`, `#legs`.
   The site uses these to make the mascot blink and wave.
4. Export everything as SVG into `public/assets/`:
   - `mascot-hero.svg`, `mascot-skincare.svg`, `mascot-kidswear.svg`, `mascot-shopper.svg`, `mascot-parcel.svg`, `mascot-sleep.svg`
   - `icon-approved.svg`, `icon-uk-parcel.svg`, `icon-dress.svg`, `icon-bottle.svg`, `icon-bag.svg`, `icon-chat.svg`, `icon-cart.svg`, `icon-star.svg`

---

## Style block (paste at the start of EVERY mascot prompt)

```
Use the attached logo as the exact character reference. A five-point yellow star (#FFC83D) with a face: big oval eyes with black pupils, small round "o" mouth, small black music-note marks near its top-right point. Thin rubber-hose arms with white cartoon gloves, thin legs with striped socks and pink (#F2467E) sneakers with white soles. 1930s rubber-hose cartoon style, drawn clean and modern. One even dark outline (#2A2A2A) on every shape, same thickness everywhere. Flat colour fills only: no gradients, no shading, no 3D, no texture, no glow, no drop shadow. Only these colours: #FFC83D, #F2467E, #3DB68A, #8FE0C8, #FFFBF2, #FFFFFF, #2A2A2A. Full body, centred, lots of empty space around it. Transparent background. No text, no letters, no logo, no watermark.
```

## Mascot poses (style block + the line below)

**1. Hero wave → `mascot-hero.svg`**
```
Pose: mid-hop with both feet off the ground, one hand waving high, the other hand on its hip, big happy open smile, body leaning slightly to the right. Keep the arms clearly separate from the body so they can be cut into layers.
```

**2. Skincare → `mascot-skincare.svg`**
```
Pose: hugging a small pump lotion bottle with a cream (#FFFBF2) body and mint (#8FE0C8) pump. No label and no text on the bottle. Eyes closed in a happy smile.
```

**3. Kids wears → `mascot-kidswear.svg`**
```
Pose: holding up a tiny pink (#F2467E) kids t-shirt on a small hanger toward the viewer, proud expression, one foot lifted.
```

**4. Personal shopper → `mascot-shopper.svg`**
```
Pose: holding a pink (#F2467E) shopping bag with a small heart on it in one hand. In the other hand a magnifying glass held up to one eye, which looks big through the lens. Curious smile.
```

**5. Order sent → `mascot-parcel.svg`**
```
Pose: running fast to the right, carrying a cream (#FFFBF2) parcel box with green (#3DB68A) tape under one arm. Three short dark (#2A2A2A) speed lines behind it.
```

**6. Empty cart → `mascot-sleep.svg`**
```
Pose: curled up asleep on a small soft cream (#FFFBF2) cloud with a dark outline. Eyes closed, peaceful smile. Three small curved lines above its head to show sleep. No letters, no "Z".
```

---

## Icon sheet (one image, so all 8 match)
Attach the logo, then paste:

```
Same drawing style as the attached mascot: one even dark outline (#2A2A2A), flat fills using only #FFC83D, #F2467E, #3DB68A, #8FE0C8, #FFFBF2, #FFFFFF, a slightly hand-drawn line, rounded corners, simple shapes, front view. A clean 4 by 2 grid of 8 separate icons with lots of space between them, on a plain white background. Icons in order:
1. shield with a tick (green)
2. parcel box with a small paper plane (cream box, green tape)
3. kids dress on a hanger (pink)
4. pump lotion bottle (cream body, mint pump)
5. shopping bag with a heart (pink)
6. chat bubble with a heart (mint)
7. shopping cart (yellow)
8. five-point star (yellow)
No text, no numbers, no shading, no gradients, no 3D.
```

Cut the sheet into 8 pieces, then vectorise them.

| # | File | Used for |
|---|---|---|
| 1 | icon-approved.svg | "Doctor approved" |
| 2 | icon-uk-parcel.svg | "100% original from the UK" |
| 3 | icon-dress.svg | "Stylish kids wears" |
| 4 | icon-bottle.svg | Skincare tab / tag |
| 5 | icon-bag.svg | Personal shopper link |
| 6 | icon-chat.svg | WhatsApp buttons (beside the official WhatsApp mark) |
| 7 | icon-cart.svg | Header cart |
| 8 | icon-star.svg | Ratings |

---

## Do NOT generate
- **Product photos.** Use the owner's real products: square (1:1) shots on a plain cream or mint background, in daylight, with the product centred and the same distance from the camera every time.
- **Photos of children.** They'd look fake and parents would notice.
- **Hearts, sparkles, clouds, underlines, decorative stars.** These are coded SVG.
