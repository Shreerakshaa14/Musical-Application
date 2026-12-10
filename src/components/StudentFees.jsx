import Badge from './Badge'
import { useStudents } from '../context/StudentsContext'
import { useFees } from '../context/useFees'
import { FEE_TONE, currentKey, monthLabel, moneyOrCredit, outstandingAt } from '../utils/fees'
import { formatDate, rupees } from '../utils/format'
import { cardClass } from './formStyles'

export default function StudentFees({ studentId }) {
  const { getStudent } = useStudents()
  const { ledgerOf } = useFees()
  const student = getStudent(studentId)
  if (!student) return null

  const rows = ledgerOf(student)
  const totalExpected = rows.reduce((n, r) => n + r.expected, 0)
  const totalPaid = rows.reduce((n, r) => n + r.paid, 0)
  const outstanding = outstandingAt(rows)
  const list = [...rows].reverse()

  const cards = [
    ['Total expected', rupees(totalExpected)],
    ['Total received', rupees(totalPaid)],
    ['Outstanding', rupees(outstanding)],
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {cards.map(([label, value]) => (
          <div key={label} className={`${cardClass} p-4`}>
            <div className={`font-headline text-headline-md ${label === 'Outstanding' && outstanding > 0 ? 'text-error' : 'text-light-on-surface'}`}>{value}</div>
            <div className="font-body text-body-sm text-light-on-surface-variant">{label}</div>
          </div>
        ))}
      </div>

      {list.length === 0 ? (
        <div className={`${cardClass} p-10 text-center font-body text-body-lg text-light-on-surface-variant`}>No fee records yet.</div>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant uppercase tracking-wide">
                {['Fee period', 'Expected', 'Carried forward', 'Paid', 'Payment date', 'Mode', 'Pending', 'Status'].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.key} className="border-b border-light-outline-variant last:border-0 font-body text-body-md align-top">
                  <td className="px-4 py-3 whitespace-nowrap">{monthLabel(r.key)}{r.key === currentKey() && <span className="ml-2 text-light-on-surface-variant text-body-sm">(this month)</span>}</td>
                  <td className="px-4 py-3">{rupees(r.expected)}</td>
                  <td className="px-4 py-3">{r.carried !== 0 ? moneyOrCredit(r.carried) : '—'}</td>
                  <td className="px-4 py-3">{rupees(r.paid)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{r.payments.length ? r.payments.map((p) => <div key={p.id}>{formatDate(p.date)}</div>) : '—'}</td>
                  <td className="px-4 py-3">{r.payments.length ? r.payments.map((p) => <div key={p.id}>{p.mode}</div>) : '—'}</td>
                  <td className="px-4 py-3">{r.pending > 0 ? <span className="text-error font-label text-label-lg">{rupees(r.pending)}</span> : moneyOrCredit(r.pending)}</td>
                  <td className="px-4 py-3"><Badge tone={FEE_TONE[r.status]}>{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}