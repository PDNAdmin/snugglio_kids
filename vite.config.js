import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { partials } from './build/partials.js'

export default defineConfig({
  base: './',
  plugins: [partials(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        shop: 'shop.html',
        product: 'product.html',
        checkout: 'checkout.html',
      },
    },
  },
})
