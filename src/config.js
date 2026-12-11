export const config = {
  storeName: 'Snuglio Kiddies',
  whatsappNumber: '234XXXXXXXXXX', // TODO owner: international format, digits only, no +
  instagramHandle: 'snugliokiddies', // TODO owner: confirm handle
  currency: { symbol: '₦', locale: 'en-NG' },
  products: [
    // PLACEHOLDERS: replace with real products. Keep this shape.
    // Optional per product, shown on its own page when filled:
    //   description: 'A few plain sentences about the product.'
    //   images: ['/photos/a.jpg', '/photos/b.jpg']  (extra photos after `image`)
    //   sizes: ['0-3 months', '3-6 months']  (shoppers must pick one; leave out for no sizes)
    { id: 'p1', name: 'Product name', category: 'skincare', price: 0, image: '' },
    { id: 'p2', name: 'Product name', category: 'skincare', price: 0, image: '' },
    { id: 'p3', name: 'Product name', category: 'skincare', price: 0, image: '' },
    { id: 'p4', name: 'Product name', category: 'kidswear', price: 0, image: '', sizes: ['0-6 months', '6-12 months', '1-2 years', '2-3 years'] }, // TODO owner: real sizes
    { id: 'p5', name: 'Product name', category: 'kidswear', price: 0, image: '', sizes: ['0-6 months', '6-12 months', '1-2 years', '2-3 years'] }, // TODO owner: real sizes
    { id: 'p6', name: 'Product name', category: 'kidswear', price: 0, image: '', sizes: ['0-6 months', '6-12 months', '1-2 years', '2-3 years'] }, // TODO owner: real sizes
  ],
  reviews: [
    // Real reviews only: { name: '', text: '' }.
  ],
}
