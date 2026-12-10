import { useState } from 'react'
import Modal from './Modal'
import Badge from './Badge'
import Icon from './Icon'
import { useStudents } from '../context/StudentsContext'
import { useSessions } from '../context/SessionsContext'
import { durationLabel, durationMins, formatDate, formatTime } from '../utils/format'
import { ATT_TONE, STATUS_TONE, canMakeup, hasOverlap } from '../utils/sessions'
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

const Buttons = ({ onClose, submitLabel, tone = 'primary' }) => (
  <div className="flex justify-end gap-3 pt-2">
    <button type="button" onClick={onClose} className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg">
      Close
    </button>
    <button
      type="submit"
      className={`px-5 py-2.5 rounded font-label text-label-lg hover:opacity-90 ${
        tone === 'danger' ? 'bg-error text-on-error text-white' : 'bg-light-primary text-light-on-primary'
      }`}
    >
      {submitLabel}
    </button>
  </div>
)

// Date + start + end + auto duration, shared by the schedule and makeup dialogs
function TimeFields({ f, set, errors }) {
  return (
    <>
      <Field label="Date" error={errors.date}>
        <input type="date" value={f.date} onChange={set('date')} className={inputClass} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Start time" error={errors.start}>
          <input type="time" value={f.start} onChange={set('start')} className={inputClass} />
        </Field>
        <Field label="End time" error={errors.end}>
          <input type="time" value={f.end} onChange={set('end')} className={inputClass} />
        </Field>
      </div>
      <p className="font-body text-body-md text-light-on-surface-variant">
        Duration: <strong>{durationLabel(f.start, f.end)}</strong>
      </p>
    </>
  )
}

function checkTimes(f, sessions, studentId, ignoreId) {
  const e = {}
  if (!f.date) e.date = 'Choose a date.'
  if (!f.start) e.start = 'Choose a start time.'
  if (!f.end) e.end = 'Choose an end time.'
  if (f.start && f.end && durationMins(f.start, f.end) <= 0) e.end = 'End time must be after the start time.'
  if (!Object.keys(e).length && hasOverlap(sessions, { studentId, date: f.date, start: f.start, end: f.end, ignoreId })) {
    e.date = 'This student already has a class that overlaps this time.'
  }
  return e
}

// ---------- Schedule / edit ----------
export function SessionFormDialog({ session, defaultDate = '', onClose, onSaved }) {
  const { students } = useStudents()
  const { sessions, addSession, updateSession } = useSessions()
  const editing = Boolean(session)
  const [f, setF] = useState({
    studentId: session?.studentId || '',
    date: session?.date || defaultDate,
    start: session?.start || '17:00',
    end: session?.end || '18:00',
    remarks: session?.remarks || '',
  })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const student = students.find((s) => s.id === f.studentId)
  const options = students.filter((s) => s.status === 'Active' || s.id === f.studentId)

  const submit = (ev) => {
    ev.preventDefault()
    const e = f.studentId ? checkTimes(f, sessions, f.studentId, session?.id) : {}
    if (!f.studentId) e.studentId = 'Choose a student.'
    setErrors(e)
    if (Object.keys(e).length) return
    if (editing) updateSession(session.id, f)
    else addSession(f)
    onSaved(`${editing ? 'Class updated' : 'Class scheduled'} for ${student.name} on ${formatDate(f.date)}.`)
    onClose()
  }

  return (
    <Modal title={editing ? 'Edit class' : 'Schedule class'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Student" error={errors.studentId}>
          <select value={f.studentId} onChange={set('studentId')} className={inputClass}>
            <option value="">Select a student</option>
            {options.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
          </select>
        </Field>
        <Field label="Course">
          <input readOnly value={student?.course || 'Filled in when you choose a student'} className={`${inputClass} bg-neutral-container text-light-on-surface-variant`} />
        </Field>
        <TimeFields f={f} set={set} errors={errors} />
        <Field label="Remarks (optional)">
          <textarea value={f.remarks} onChange={set('remarks')} rows={2} className={inputClass} />
        </Field>
        <Buttons onClose={onClose} submitLabel={editing ? 'Save changes' : 'Schedule class'} />
      </form>
    </Modal>
  )
}

// ---------- Cancel ----------
export function CancelDialog({ session, onClose, onSaved }) {
  const { students } = useStudents()
  const { cancelSession } = useSessions()
  const [remarks, setRemarks] = useState('')
  const name = students.find((s) => s.id === session.studentId)?.name

  const submit = (e) => {
    e.preventDefault()
    cancelSession(session.id, remarks.trim())
    onSaved(`Class on ${formatDate(session.date)} for ${name} was cancelled.`)
    onClose()
  }

  return (
    <Modal title="Cancel this class?" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <p className="font-body text-body-md text-light-on-surface">
          {name} · {formatDate(session.date)} · {formatTime(session.start)} to {formatTime(session.end)}
        </p>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          The class stays in the history as Cancelled and is not counted as attended.
        </p>
        <Field label="Reason (optional)">
          <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={2} className={inputClass} />
        </Field>
        <Buttons onClose={onClose} submitLabel="Cancel class" tone="danger" />
      </form>
    </Modal>
  )
}

// ---------- Reschedule / makeup ----------
export function MakeupDialog({ session, onClose, onSaved }) {
  const { students } = useStudents()
  const { sessions, createMakeup } = useSessions()
  const student = students.find((s) => s.id === session.studentId)
  const [f, setF] = useState({ date: '', start: session.start, end: session.end, remarks: '' })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))

  const submit = (ev) => {
    ev.preventDefault()
    const e = checkTimes(f, sessions, session.studentId)
    setErrors(e)
    if (Object.keys(e).length) return
    createMakeup(session.id, { studentId: session.studentId, ...f })
    onSaved(`Makeup class for ${student?.name} booked for ${formatDate(f.date)}.`)
    onClose()
  }

  return (
    <Modal title="Reschedule / makeup class" onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="rounded border border-light-outline-variant bg-light-background p-4 font-body text-body-md">
          <div className="font-label text-label-md uppercase tracking-wide text-light-on-surface-variant mb-1">Original class (kept in history)</div>
          {student?.name} · {formatDate(session.date)} · {formatTime(session.start)} to {formatTime(session.end)}
          <div className="mt-2"><Badge tone={STATUS_TONE[session.status]}>{session.status}</Badge></div>
        </div>
        <TimeFields f={f} set={set} errors={errors} />
        <Field label="Remarks (optional)">
          <textarea value={f.remarks} onChange={set('remarks')} rows={2} className={inputClass} />
        </Field>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Under per-class billing, a makeup is charged only when the student attends it.
        </p>
        <Buttons onClose={onClose} submitLabel="Book makeup" />
      </form>
    </Modal>
  )
}

// ---------- Details (opened from the calendar) ----------
export function SessionDetailDialog({ session, onClose, onEdit, onCancel, onMakeup }) {
  const { students } = useStudents()
  const { sessions } = useSessions()
  const student = students.find((s) => s.id === session.studentId)
  const original = session.linkedTo && sessions.find((s) => s.id === session.linkedTo)
  const rows = [
    ['Student', `${student?.name ?? 'Unknown'} (${session.studentId})`],
    ['Course', student?.course ?? '—'],
    ['Date', formatDate(session.date)],
    ['Time', `${formatTime(session.start)} to ${formatTime(session.end)}`],
    ['Duration', durationLabel(session.start, session.end)],
    ['Makeup for', original ? `${original.id} (${formatDate(original.date)})` : '—'],
    ['Remarks', session.remarks || '—'],
  ]

  return (
    <Modal title={`Class ${session.id}`} onClose={onClose}>
      <div className="flex flex-wrap gap-2 mb-4">
        <Badge tone={STATUS_TONE[session.status]}>{session.status}</Badge>
        {session.attendance && <Badge tone={ATT_TONE[session.attendance]}>{session.attendance}</Badge>}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 font-body text-body-md">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-light-on-surface-variant">{k}</dt>
            <dd className="text-light-on-surface">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap justify-end gap-3 mt-6">
        {session.status === 'Scheduled' && (
          <>
            <button onClick={onEdit} className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant font-label text-label-lg"><Icon name="edit" size={18} />Edit</button>
            <button onClick={onCancel} className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-error text-error font-label text-label-lg"><Icon name="event_busy" size={18} />Cancel class</button>
          </>
        )}
        {canMakeup(session, sessions) && (
          <button onClick={onMakeup} className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"><Icon name="update" size={18} />Reschedule / makeup</button>
        )}
      </div>
    </Modal>
  )
}