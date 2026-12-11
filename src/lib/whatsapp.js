import { config } from '../config.js'

export function formatPrice(price, unknown = 'Price on request') {
  const { symbol, locale } = config.currency
  return price > 0 ? symbol + new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(price) : unknown
}

export function orderTotal(lines, unknown) {
  return lines.some(line => line.price <= 0) ? (unknown ?? 'Price on request') :
    formatPrice(lines.reduce((total, line) => total + line.price * line.quantity, 0), unknown)
}

export function orderMessage(lines) {
  return [
    `Hi ${config.storeName}! I'd like to order:`,
    ...lines.map(line => `${line.quantity} × ${line.name}${line.size ? ` (size ${line.size})` : ''} – ${formatPrice(line.price, 'price on request')}`),
    `Total: ${orderTotal(lines, 'price on request')}`,
  ].join('\n')
}

export function whatsapp(message = '') {
  // A numberless link opens WhatsApp's recipient chooser until the owner adds a number.
  const number = /^\d{7,15}$/.test(config.whatsappNumber) ? config.whatsappNumber : ''
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}
