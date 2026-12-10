import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import Badge from '../../components/Badge'
import { CorrectPaymentDialog, PaymentDetailDialog, RecordPaymentDialog } from '../../components/PaymentDialogs'
import { useStudents } from '../../context/StudentsContext'
import { usePayments } from '../../context/PaymentsContext'
import { useFees } from '../../context/useFees'
import { FEE_TONE, academicYearKeys, currentKey, monthLabel, moneyOrCredit } from '../../utils/fees'
import { formatDate, rupees } from '../../utils/format'
import { cardClass, inputClass } from '../../components/formStyles'

export default function Fees() {
  const { students } = useStudents()
  const { payments } = usePayments()
  const { ledgerOf } = useFees()
  const [params, setParams] = useSearchParams()
  const years = academicYearKeys()

  const [tab, setTab] = useState('Fee status')
  const [filters, setFilters] = useState({
    student: '',
    period: years.includes(currentKey()) ? currentKey() : years[0],
    status: '',
  })
  const [dialog, setDialog] = useState(null)
  const [message, setMessage] = useState('')

  // Arriving from the Dashboard with ?record=1 opens the Record payment box
  useEffect(() => {
    if (!params.get('record')) return
    setDialog({ type: 'record' })
    setParams({}, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }))
  const switchTab = (t) => {
    setTab(t)
    // the fee status view needs one specific month
    if (t === 'Fee status' && !filters.period) setFilters((f) => ({ ...f, period: years.includes(currentKey()) ? currentKey() : years[0] }))
  }
  const close = () => setDialog(null)
  const nameOf = (id) => students.find((s) => s.id === id)?.name ?? 'Unknown'

  // ---- Fee status: one row per student for the chosen month ----
  const periodRows = students
    .map((s) => {
      const r = ledgerOf(s, filters.period).find((x) => x.key === filters.period)
      return r && { ...r, student: s }
    })
    .filter(Boolean)

  const sum = (fn) => periodRows.reduce((n, r) => n + fn(r), 0)
  const cards = [
    ['Expected', rupees(sum((r) => r.expected)), 'payments', 'bg-info-container text-info'],
    ['Carried forward', rupees(sum((r) => Math.max(0, r.carried))), 'redo', 'bg-light-secondary-container text-light-on-secondary-container'],
    ['Collected', rupees(sum((r) => r.paid)), 'check_circle', 'bg-success-container text-success'],
    ['Pending', rupees(sum((r) => Math.max(0, r.pending))), 'pending_actions', 'bg-error-container text-error'],
  ]

  const statusRows = periodRows
    .filter((r) => (!filters.student || r.student.id === filters.student) && (!filters.status || r.status === filters.status))
    .sort((a, b) => a.student.name.localeCompare(b.student.name))

  // ---- Payment history ----
  const history = payments
    .filter((p) => (!filters.student || p.studentId === filters.student) && (!filters.period || p.period === filters.period))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))

  return (
    <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Fees</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">Track fees and record payments</p>
        </div>
        <button
          onClick={() => setDialog({ type: 'record', period: filters.period })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
        >
          <Icon name="add_card" size={20} /> Record payment
        </button>
      </div>

      {message && (
        <div role="status" className="flex items-center justify-between gap-2 rounded bg-success-container text-success px-4 py-3 font-body text-body-md">
          <span className="flex items-center gap-2"><Icon name="check_circle" size={20} />{message}</span>
          <button onClick={() => setMessage('')} aria-label="Dismiss"><Icon name="close" size={18} /></button>
        </div>
      )}

      {tab === 'Fee status' && (
        <section aria-label={`Summary for ${monthLabel(filters.period)}`} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(([label, value, icon, tint]) => (
            <div key={label} className={`${cardClass} p-5 flex items-center gap-4`}>
              <span className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${tint}`}><Icon name={icon} size={24} /></span>
              <div>
                <div className="font-headline text-headline-md text-light-on-surface">{value}</div>
                <div className="font-body text-body-md text-light-on-surface-variant">{label}</div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Tabs and filters */}
      <div className={`${cardClass} p-4 flex flex-col gap-3`}>
        <div role="tablist" className="flex rounded border border-light-outline-variant overflow-hidden self-start">
          {['Fee status', 'Payment history'].map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => switchTab(t)}
              className={`px-5 py-2 font-label text-label-lg ${tab === t ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface text-light-on-surface'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <select value={filters.student} onChange={setFilter('student')} aria-label="Filter by student" className={inputClass}>
            <option value="">All students</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={filters.period} onChange={setFilter('period')} aria-label="Filter by month" className={inputClass}>
            {tab === 'Payment history' && <option value="">All months</option>}
            {years.map((k) => <option key={k} value={k}>{monthLabel(k)}</option>)}
          </select>
          {tab === 'Fee status' && (
            <select value={filters.status} onChange={setFilter('status')} aria-label="Filter by status" className={inputClass}>
              <option value="">All statuses</option>
              {Object.keys(FEE_TONE).map((s) => <option key={s}>{s}</option>)}
            </select>
          )}
        </div>
      </div>

      {tab === 'Fee status' ? (
        statusRows.length === 0 ? (
          <div className={`${cardClass} p-10 text-center`}>
            <Icon name="receipt_long" size={40} className="text-gold" />
            <p className="font-body text-body-lg text-light-on-surface-variant mt-3">No fee records match these filters.</p>
          </div>
        ) : (
          <>
            <div className={`${cardClass} hidden md:block overflow-x-auto`}>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant uppercase tracking-wide">
                    {['Student', 'Expected', 'Carried forward', 'Received', 'Pending', 'Status', 'Actions'].map((h) => (
                      <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {statusRows.map((r) => (
                    <tr key={r.student.id} className="border-b border-light-outline-variant last:border-0 hover:bg-light-background font-body text-body-md">
                      <td className="px-4 py-3">
                        <div className="font-title text-title-sm">{r.student.name}</div>
                        <div className="text-body-sm text-light-on-surface-variant">{r.student.id} · {r.student.feeType === 'monthly' ? 'Monthly' : 'Per-class'}</div>
                      </td>
                      <td className="px-4 py-3">{rupees(r.expected)}</td>
                      <td className="px-4 py-3">{r.carried !== 0 ? moneyOrCredit(r.carried) : '—'}</td>
                      <td className="px-4 py-3">{rupees(r.paid)}</td>
                      <td className="px-4 py-3">{r.pending > 0 ? <span className="text-error font-label text-label-lg">{rupees(r.pending)}</span> : moneyOrCredit(r.pending)}</td>
                      <td className="px-4 py-3"><Badge tone={FEE_TONE[r.status]}>{r.status}</Badge></td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setDialog({ type: 'record', studentId: r.student.id, period: filters.period })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-primary-container"
                        >
                          <Icon name="add_card" size={18} /> Record payment
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cards (phones) */}
            <div className="md:hidden flex flex-col gap-3">
              {statusRows.map((r) => (
                <div key={r.student.id} className={`${cardClass} p-4 flex flex-col gap-3`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-title text-title-md text-light-primary">{r.student.name}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">{r.student.id}</div>
                    </div>
                    <Badge tone={FEE_TONE[r.status]}>{r.status}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-body text-body-md">
                    <span className="text-light-on-surface-variant">Expected</span><span>{rupees(r.expected)}</span>
                    <span className="text-light-on-surface-variant">Carried forward</span><span>{r.carried !== 0 ? moneyOrCredit(r.carried) : '—'}</span>
                    <span className="text-light-on-surface-variant">Received</span><span>{rupees(r.paid)}</span>
                    <span className="text-light-on-surface-variant">Pending</span><span>{r.pending > 0 ? <strong className="text-error">{rupees(r.pending)}</strong> : moneyOrCredit(r.pending)}</span>
                  </div>
                  <button
                    onClick={() => setDialog({ type: 'record', studentId: r.student.id, period: filters.period })}
                    className="py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-primary"
                  >
                    Record payment
                  </button>
                </div>
              ))}
            </div>
          </>
        )
      ) : history.length === 0 ? (
        <div className={`${cardClass} p-10 text-center`}>
          <Icon name="receipt_long" size={40} className="text-gold" />
          <p className="font-body text-body-lg text-light-on-surface-variant mt-3">No payments match these filters.</p>
        </div>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant uppercase tracking-wide">
                {['Payment', 'Student', 'Fee period', 'Amount', 'Date paid', 'Mode', 'Reference', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((p) => (
                <tr key={p.id} className="border-b border-light-outline-variant last:border-0 hover:bg-light-background font-body text-body-md">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {p.id}
                    {p.history?.length > 0 && <div className="mt-1"><Badge tone="amber">Corrected</Badge></div>}
                  </td>
                  <td className="px-4 py-3 font-title text-title-sm whitespace-nowrap">{nameOf(p.studentId)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{monthLabel(p.period)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{rupees(p.amount)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(p.date)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{p.mode}</td>
                  <td className="px-4 py-3">{p.ref || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setDialog({ type: 'detail', payment: p })} aria-label={`View ${p.id}`} className="p-2 rounded text-light-primary hover:bg-light-primary-container"><Icon name="visibility" size={20} /></button>
                      <button onClick={() => setDialog({ type: 'correct', payment: p })} aria-label={`Correct ${p.id}`} className="p-2 rounded text-light-primary hover:bg-light-primary-container"><Icon name="edit" size={20} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.type === 'record' && <RecordPaymentDialog studentId={dialog.studentId} period={dialog.period} onClose={close} onSaved={setMessage} />}
      {dialog?.type === 'correct' && <CorrectPaymentDialog payment={dialog.payment} onClose={close} onSaved={setMessage} />}
      {dialog?.type === 'detail' && (
        <PaymentDetailDialog payment={dialog.payment} onClose={close} onCorrect={() => setDialog({ type: 'correct', payment: dialog.payment })} />
      )}
    </div>
  )
}