import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        shop: 'shop.html',
        product: 'product.html',
        checkout: 'checkout.html',
        variations: 'variations/index.html',
        a: 'variations/a.html',
        a2: 'variations/a2.html',
        pop: 'variations/pop.html',
        original: 'variations/original.html',
      },
    },
  },
})
