# Snuglio Kiddies

Website for Snuglio Kiddies, a baby store selling original baby skincare and kids wears from the UK.

Parents browse the shop, add items to the cart and send their order on WhatsApp. There is no backend and no payment step.

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Shop (categories, search, sort, filters) | `shop.html` |
| Product | `product.html?id=<product id>` |
| Checkout (sends the order on WhatsApp) | `checkout.html` |

Design variations from earlier rounds live in `variations/`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
npm run preview  # serve dist/ locally
```

Upload the `dist/` folder to any static host. Opening `dist/index.html` straight from the file system will not work, because browsers block the scripts. Serve it instead.

## Products and settings

Everything the owner edits is in `src/config.js`:

- `whatsappNumber`: international format, digits only, no `+`
- `instagramHandle`
- `currency`
- `products`: each has `id`, `name`, `category` (`skincare` or `kidswear`), `price` (0 shows "Price on request") and `image`. Optional fields:
  - `description`: shown on the product page
  - `images`: extra photos
  - `sizes`: shoppers must pick one, and the size goes into the cart and the WhatsApp message
- `reviews`: real reviews only, as `{ name, text }`

## Stack

HTML, Tailwind CSS v4 and vanilla JavaScript, built with Vite. GSAP and Motion handle the animation, and Lenis handles smooth scrolling.

## Code map

- `src/site/`: the real site. `common.js` is shared by every page; `drawer.js` is the cart drawer. Each page has its own JS and CSS file.
- `src/lib/`: the cart (localStorage), WhatsApp message builder, scroll and SVG helpers.
- `build/partials.js`: the header and footer shared by every page. Pages use `<!-- @header -->` and `<!-- @footer -->`, and Vite fills them in.
- Colours: every colour is a token at the top of `src/site/site.css`. Use `--pink-deep` and `--green-deep` for small text and filled buttons.
- `public/`: mascots, icons and photos.
- `BRAND.md`, `ASSET-PROMPTS.md`, `CODEX-PROMPT.md`: brand system and asset notes.
