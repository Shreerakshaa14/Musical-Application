import { createContext, useContext, useEffect, useState } from 'react'
import { todayISO } from '../utils/format'

const KEY = 'bmc_payments'
export const TRACKED_FIELDS = ['amount', 'date', 'mode', 'period', 'ref', 'remarks']

const mk = (n, studentId, period, amount, date, mode, ref = '') => ({
  id: `P-${String(n).padStart(4, '0')}`, studentId, period, amount, date, mode, ref, remarks: '', history: [],
})

// Sample data so the screens are not empty. Replaced by the database later.
const SEED = [
  mk(1, 'BMC-001', '2026-11', 1500, '2026-11-05', 'UPI', 'UPI-48211'),
  mk(2, 'BMC-001', '2026-12', 1500, '2026-12-02', 'UPI', 'UPI-51907'),
  mk(3, 'BMC-004', '2026-11', 1800, '2026-11-20', 'Cash'),
  mk(4, 'BMC-004', '2026-12', 1000, '2026-12-05', 'UPI', 'UPI-52344'),
  mk(5, 'BMC-005', '2026-11', 1200, '2026-11-25', 'Bank transfer', 'NEFT-77120'),
]

const PaymentsContext = createContext(null)

export function PaymentsProvider({ children }) {
  const [payments, setPayments] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY))
      return Array.isArray(saved) ? saved : SEED
    } catch {
      return SEED
    }
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(payments))
  }, [payments])

  const nextId = () => {
    const n = payments.reduce((max, p) => Math.max(max, parseInt(p.id.split('-')[1], 10) || 0), 0) + 1
    return `P-${String(n).padStart(4, '0')}`
  }

  const addPayment = (data) => {
    const payment = { ...data, amount: Number(data.amount), id: nextId(), history: [] }
    setPayments((prev) => [...prev, payment])
    return payment
  }

  // Corrections are kept in an audit trail: what changed, when and why. Returns how many fields changed.
  const correctPayment = (id, data, reason) => {
    const old = payments.find((p) => p.id === id)
    if (!old) return 0
    const next = { ...data, amount: Number(data.amount) }
    const changes = TRACKED_FIELDS.filter((k) => String(old[k] ?? '') !== String(next[k] ?? '')).map((k) => ({
      field: k, from: old[k] ?? '', to: next[k] ?? '',
    }))
    if (!changes.length) return 0
    setPayments((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ...next, history: [...(p.history || []), { date: todayISO(), reason, changes }] } : p
      )
    )
    return changes.length
  }

  return (
    <PaymentsContext.Provider value={{ payments, addPayment, correctPayment }}>
      {children}
    </PaymentsContext.Provider>
  )
}

export const usePayments = () => useContext(PaymentsContext)