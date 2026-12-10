import { todayISO, rupees } from './format'

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const PAYMENT_MODES = ['UPI', 'Cash', 'Bank transfer', 'Other']
export const FEE_TONE = { Paid: 'green', 'Part-Paid': 'amber', Pending: 'red', 'No dues': 'grey' }

export const currentKey = () => todayISO().slice(0, 7)

// "2026-12" -> "Dec 2026"
export function monthLabel(key) {
  const [y, m] = key.split('-')
  return `${SHORT[Number(m) - 1]} ${y}`
}

function nextKey(key) {
  let [y, m] = key.split('-').map(Number)
  m += 1
  if (m > 12) { m = 1; y += 1 }
  return `${y}-${String(m).padStart(2, '0')}`
}

export function keysBetween(from, to) {
  const out = []
  let k = from
  while (k <= to && out.length < 120) {
    out.push(k)
    k = nextKey(k)
  }
  return out
}

// The academic year runs November to October
export function academicYearKeys(ref = currentKey()) {
  const [y, m] = ref.split('-').map(Number)
  const start = m >= 11 ? y : y - 1
  return keysBetween(`${start}-11`, `${start + 1}-10`)
}

const maxKey = (...keys) => keys.filter(Boolean).reduce((a, b) => (a > b ? a : b))

// What the student owes for one month (before anything carried forward)
export function expectedFor(student, key, sessions) {
  if (student.feeType === 'monthly') return Number(student.fee)
  const attended = sessions.filter(
    (s) => s.studentId === student.id && s.attendance === 'Attended' && s.date.startsWith(key)
  ).length
  return attended * Number(student.fee)
}

// One row per month from the joining month onward, with unpaid amounts carried forward
export function buildLedger(student, sessions, payments, endKey) {
  if (!student.joiningDate) return []
  const startKey = student.joiningDate.slice(0, 7)
  const payKeys = payments.filter((p) => p.studentId === student.id).map((p) => p.period)
  const attendedKeys = sessions
    .filter((s) => s.studentId === student.id && s.attendance === 'Attended')
    .map((s) => s.date.slice(0, 7))

  const lastData = maxKey(startKey, ...payKeys, ...attendedKeys)
  const active = student.status === 'Active'
  let lastKey = active ? maxKey(lastData, currentKey()) : lastData
  if (endKey && endKey > lastKey) lastKey = endKey

  const rows = []
  let running = 0
  keysBetween(startKey, lastKey).forEach((key) => {
    const expected = !active && key > lastData ? 0 : expectedFor(student, key, sessions)
    const paymentsIn = payments.filter((p) => p.studentId === student.id && p.period === key)
    const paid = paymentsIn.reduce((n, p) => n + Number(p.amount), 0)
    const carried = running
    const pending = carried + expected - paid

    let status
    if (pending > 0) status = paid > 0 ? 'Part-Paid' : 'Pending'
    else status = expected > 0 || paid > 0 || carried > 0 ? 'Paid' : 'No dues'

    rows.push({ key, expected, carried, paid, pending, status, payments: paymentsIn })
    running = pending
  })
  return rows
}

// Amount still owed as of a month (never negative)
export function outstandingAt(rows, key = currentKey()) {
  const row = rows.filter((r) => r.key <= key).pop()
  return row ? Math.max(0, row.pending) : 0
}

// A negative amount means the student has paid ahead
export const moneyOrCredit = (n) => (n < 0 ? `Credit ${rupees(-n)}` : rupees(n))