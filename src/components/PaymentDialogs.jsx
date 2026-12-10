import { useState } from 'react'
import Modal from './Modal'
import Badge from './Badge'
import { useStudents } from '../context/StudentsContext'
import { usePayments } from '../context/PaymentsContext'
import { useFees } from '../context/useFees'
import { PAYMENT_MODES, FEE_TONE, academicYearKeys, currentKey, monthLabel, moneyOrCredit } from '../utils/fees'
import { formatDate, rupees, todayISO } from '../utils/format'
import { inputClass } from './formStyles'

function Field({ label, error, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-label text-label-lg text-light-on-surface">{label}</span>
      {children}
      {error && <span role="alert" className="font-body text-body-sm text-error">{error}</span>}
    </label>
  )
}

const Buttons = ({ onClose, submitLabel }) => (
  <div className="flex justify-end gap-3 pt-2">
    <button type="button" onClick={onClose} className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg">
      Close
    </button>
    <button type="submit" className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">
      {submitLabel}
    </button>
  </div>
)

const FIELD_LABEL = {
  amount: 'Amount', date: 'Payment date', mode: 'Mode', period: 'Fee period', ref: 'Transaction reference', remarks: 'Remarks',
}
const showValue = (field, v) => {
  if (v === '' || v == null) return '—'
  if (field === 'amount') return rupees(v)
  if (field === 'date') return formatDate(v)
  if (field === 'period') return monthLabel(v)
  return v
}

// ---------- Record payment ----------
export function RecordPaymentDialog({ studentId = '', period = '', onClose, onSaved }) {
  const { students } = useStudents()
  const { addPayment } = usePayments()
  const { ledgerOf } = useFees()
  const years = academicYearKeys()
  const [f, setF] = useState({
    studentId,
    period: period || (years.includes(currentKey()) ? currentKey() : years[0]),
    amount: '',
    date: todayISO(),
    mode: 'UPI',
    ref: '',
    remarks: '',
  })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const student = students.find((s) => s.id === f.studentId)
  const row = student ? ledgerOf(student, f.period).find((r) => r.key === f.period) : null
  const due = row ? Math.max(0, row.pending) : 0

  const submit = (ev) => {
    ev.preventDefault()
    const e = {}
    if (!f.studentId) e.studentId = 'Choose a student.'
    if (!f.period) e.period = 'Choose a fee period.'
    if (!(Number(f.amount) > 0)) e.amount = 'Enter an amount greater than 0.'
    if (!f.date) e.date = 'Choose the payment date.'
    setErrors(e)
    if (Object.keys(e).length) return
    addPayment({ ...f, ref: f.ref.trim(), remarks: f.remarks.trim() })
    onSaved(`Payment of ${rupees(f.amount)} recorded for ${student.name} (${monthLabel(f.period)}).`)
    onClose()
  }

  return (
    <Modal title="Record payment" onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Student" error={errors.studentId}>
          <select value={f.studentId} onChange={set('studentId')} className={inputClass}>
            <option value="">Select a student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({s.id}){s.status === 'Inactive' ? ' — inactive' : ''}</option>
            ))}
          </select>
        </Field>
        <Field label="Fee period" error={errors.period}>
          <select value={f.period} onChange={set('period')} className={inputClass}>
            {years.map((k) => <option key={k} value={k}>{monthLabel(k)}</option>)}
          </select>
        </Field>

        {student && (
          <div className="rounded border border-light-outline-variant bg-light-background p-4 font-body text-body-md">
            {row ? (
              <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1">
                <dt className="text-light-on-surface-variant">Expected fee this period</dt><dd>{rupees(row.expected)}</dd>
                <dt className="text-light-on-surface-variant">Carried forward from earlier</dt><dd>{moneyOrCredit(row.carried)}</dd>
                <dt className="text-light-on-surface-variant">Already received</dt><dd>{rupees(row.paid)}</dd>
                <dt className="font-title text-title-sm">Balance due</dt><dd className="font-title text-title-sm">{moneyOrCredit(row.pending)}</dd>
              </dl>
            ) : (
              <p>{student.name} had not joined in {monthLabel(f.period)}.</p>
            )}
          </div>
        )}

        <Field label="Amount received (₹)" error={errors.amount}>
          <div className="flex gap-2">
            <input type="number" min="0" value={f.amount} onChange={set('amount')} className={inputClass} placeholder="e.g. 1500" />
            {due > 0 && (
              <button type="button" onClick={() => setF((p) => ({ ...p, amount: String(due) }))} className="px-3 rounded border border-light-outline-variant font-label text-label-md whitespace-nowrap text-light-primary">
                Use {rupees(due)}
              </button>
            )}
          </div>
        </Field>
        {row && Number(f.amount) > due && due >= 0 && (
          <p className="font-body text-body-sm text-light-on-surface-variant -mt-2">
            This is more than the balance due. The extra is kept as advance and carried forward.
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field label="Payment date" error={errors.date}>
            <input type="date" value={f.date} onChange={set('date')} className={inputClass} />
          </Field>
          <Field label="Mode">
            <select value={f.mode} onChange={set('mode')} className={inputClass}>
              {PAYMENT_MODES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Transaction reference (optional)">
          <input value={f.ref} onChange={set('ref')} className={inputClass} />
        </Field>
        <Field label="Remarks (optional)">
          <textarea value={f.remarks} onChange={set('remarks')} rows={2} className={inputClass} />
        </Field>
        <Buttons onClose={onClose} submitLabel="Save payment" />
      </form>
    </Modal>
  )
}

// ---------- Correct a payment (audit trail kept) ----------
export function CorrectPaymentDialog({ payment, onClose, onSaved }) {
  const { students } = useStudents()
  const { correctPayment } = usePayments()
  const years = academicYearKeys()
  const periods = years.includes(payment.period) ? years : [payment.period, ...years]
  const [f, setF] = useState({
    amount: String(payment.amount), date: payment.date, mode: payment.mode,
    period: payment.period, ref: payment.ref || '', remarks: payment.remarks || '',
  })
  const [reason, setReason] = useState('')
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const name = students.find((s) => s.id === payment.studentId)?.name

  const submit = (ev) => {
    ev.preventDefault()
    const e = {}
    if (!(Number(f.amount) > 0)) e.amount = 'Enter an amount greater than 0.'
    if (!f.date) e.date = 'Choose the payment date.'
    if (reason.trim().length < 3) e.reason = 'Please say why you are correcting this payment.'
    setErrors(e)
    if (Object.keys(e).length) return
    const changed = correctPayment(payment.id, { ...f, ref: f.ref.trim(), remarks: f.remarks.trim() }, reason.trim())
    if (!changed) {
      setErrors({ form: 'Change at least one detail before saving.' })
      return
    }
    onSaved(`Payment ${payment.id} for ${name} was corrected.`)
    onClose()
  }

  return (
    <Modal title={`Correct payment ${payment.id}`} onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <p className="font-body text-body-md text-light-on-surface-variant">
          {name} · the old values are kept in the payment's history.
        </p>
        {errors.form && <div role="alert" className="rounded bg-error-container text-error px-4 py-3 font-body text-body-md">{errors.form}</div>}
        <Field label="Fee period">
          <select value={f.period} onChange={set('period')} className={inputClass}>
            {periods.map((k) => <option key={k} value={k}>{monthLabel(k)}</option>)}
          </select>
        </Field>
        <Field label="Amount received (₹)" error={errors.amount}>
          <input type="number" min="0" value={f.amount} onChange={set('amount')} className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Payment date" error={errors.date}>
            <input type="date" value={f.date} onChange={set('date')} className={inputClass} />
          </Field>
          <Field label="Mode">
            <select value={f.mode} onChange={set('mode')} className={inputClass}>
              {PAYMENT_MODES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Transaction reference">
          <input value={f.ref} onChange={set('ref')} className={inputClass} />
        </Field>
        <Field label="Remarks">
          <textarea value={f.remarks} onChange={set('remarks')} rows={2} className={inputClass} />
        </Field>
        <Field label="Reason for correction" error={errors.reason}>
          <input value={reason} onChange={(e) => setReason(e.target.value)} className={inputClass} placeholder="e.g. Amount entered wrongly" />
        </Field>
        <Buttons onClose={onClose} submitLabel="Save correction" />
      </form>
    </Modal>
  )
}

// ---------- Payment details + history ----------
export function PaymentDetailDialog({ payment, onClose, onCorrect }) {
  const { students } = useStudents()
  const student = students.find((s) => s.id === payment.studentId)
  const rows = [
    ['Student', `${student?.name ?? 'Unknown'} (${payment.studentId})`],
    ['Fee period', monthLabel(payment.period)],
    ['Amount', rupees(payment.amount)],
    ['Payment date', formatDate(payment.date)],
    ['Mode', payment.mode],
    ['Transaction reference', payment.ref || '—'],
    ['Remarks', payment.remarks || '—'],
  ]
  const history = payment.history || []

  return (
    <Modal title={`Payment ${payment.id}`} onClose={onClose}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 font-body text-body-md">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-light-on-surface-variant">{k}</dt>
            <dd className="text-light-on-surface">{v}</dd>
          </div>
        ))}
      </dl>

      <h3 className="font-headline text-headline-sm mt-6 mb-2">Correction history</h3>
      {history.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant">This payment has not been corrected.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {[...history].reverse().map((h, i) => (
            <li key={i} className="rounded border border-light-outline-variant p-3 font-body text-body-md">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="amber">Corrected</Badge>
                <span className="text-light-on-surface-variant">{formatDate(h.date)}</span>
              </div>
              <p className="mt-2">Reason: {h.reason}</p>
              <ul className="mt-1 text-light-on-surface-variant">
                {h.changes.map((c, j) => (
                  <li key={j}>{FIELD_LABEL[c.field]}: {showValue(c.field, c.from)} → {showValue(c.field, c.to)}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-end gap-3 mt-6">
        <button onClick={onClose} className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg">Close</button>
        <button onClick={onCorrect} className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">Correct payment</button>
      </div>
    </Modal>
  )
}