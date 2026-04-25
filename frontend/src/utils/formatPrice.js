export function formatPrice(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1).replace('.0', '') + 'Jt'
  return 'Rp ' + (n / 1000).toFixed(0) + 'K'
}

export function formatPriceFull(n) {
  return 'Rp ' + n.toLocaleString('id-ID')
}
