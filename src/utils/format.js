const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// 1500 -> ₹1,500
export const rupees = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')

// "2026-11-05" -> "05-Nov-2026"
export function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`
}

export const feeLabel = (s) =>
  `${rupees(s.fee)} / ${s.feeType === 'monthly' ? 'month' : 'class'}`

// "17:00" -> "5:00 PM"
export function formatTime(t) {
  if (!t) return '—'
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export function durationMins(start, end) {
  if (!start || !end) return 0
  const [a, b] = start.split(':').map(Number)
  const [c, d] = end.split(':').map(Number)
  return c * 60 + d - (a * 60 + b)
}

export function durationLabel(start, end) {
  const m = durationMins(start, end)
  if (m <= 0) return '—'
  const h = Math.floor(m / 60)
  const r = m % 60
  if (!h) return `${r} min`
  return r ? `${h} hr ${r} min` : `${h} hr`
}

export const toISO = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

export function todayISO() {
  const d = new Date()
  return toISO(d.getFullYear(), d.getMonth() + 1, d.getDate())
}