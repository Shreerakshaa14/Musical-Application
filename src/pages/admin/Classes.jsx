import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import Badge from '../../components/Badge'
import { CancelDialog, MakeupDialog, SessionDetailDialog, SessionFormDialog } from '../../components/SessionDialogs'
import { useSessions } from '../../context/SessionsContext'
import { useStudents } from '../../context/StudentsContext'
import { COURSES } from '../../data/courses'
import { MONTH_NAMES, durationLabel, formatDate, formatTime, toISO, todayISO } from '../../utils/format'
import { ATT_TONE, STATUS_TONE, canMakeup, chipClass, compareSessions } from '../../utils/sessions'
import { cardClass, inputClass } from '../../components/formStyles'

export default function Classes() {
  const { sessions } = useSessions()
  const { students } = useStudents()
  const [params, setParams] = useSearchParams()
  const today = todayISO()

  const [view, setView] = useState('Calendar')
  const [cursor, setCursor] = useState(() => {
    const [y, m] = today.split('-').map(Number)
    return { y, m }
  })
  const [filters, setFilters] = useState({ student: '', course: '', status: '', from: '', to: '' })
  const [dialog, setDialog] = useState(null) // { type, session?, date? }
  const [message, setMessage] = useState('')

  // Arriving from the Attendance screen with ?makeup=S-0003 opens the makeup dialog
  useEffect(() => {
    const id = params.get('makeup')
    if (!id) return
    const s = sessions.find((x) => x.id === id)
    if (s) setDialog({ type: 'makeup', session: s })
    setParams({}, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const student = (id) => students.find((s) => s.id === id)
  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }))

  const matches = (s) =>
    (!filters.student || s.studentId === filters.student) &&
    (!filters.course || student(s.studentId)?.course === filters.course) &&
    (!filters.status || s.status === filters.status)

  const forCalendar = useMemo(() => sessions.filter(matches), [sessions, students, filters.student, filters.course, filters.status])
  const forTable = useMemo(
    () =>
      sessions
        .filter(matches)
        .filter((s) => (!filters.from || s.date >= filters.from) && (!filters.to || s.date <= filters.to))
        .sort(compareSessions),
    [sessions, students, filters]
  )

  // ---- calendar helpers ----
  const monthKey = `${cursor.y}-${String(cursor.m).padStart(2, '0')}`
  const monthSessions = forCalendar.filter((s) => s.date.startsWith(monthKey)).sort(compareSessions)
  const firstWeekday = new Date(cursor.y, cursor.m - 1, 1).getDay()
  const daysInMonth = new Date(cursor.y, cursor.m, 0).getDate()
  const cells = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const moveMonth = (delta) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m - 1 + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() + 1 }
    })

  const chip = (s) => (
    <button
      key={s.id}
      onClick={() => setDialog({ type: 'detail', session: s })}
      className={`w-full text-left truncate px-1.5 py-0.5 rounded font-label text-label-md ${chipClass[STATUS_TONE[s.status]]}`}
    >
      {formatTime(s.start)} {student(s.studentId)?.name.split(' ')[0]}
    </button>
  )

  const close = () => setDialog(null)
  const open = (type) => (session) => setDialog({ type, session })

  return (
    <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Classes</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">Schedule, cancel and reschedule classes</p>
        </div>
        <button
          onClick={() => setDialog({ type: 'form', date: today })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
        >
          <Icon name="event" size={20} /> Schedule class
        </button>
      </div>

      {message && (
        <div role="status" className="flex items-center justify-between gap-2 rounded bg-success-container text-success px-4 py-3 font-body text-body-md">
          <span className="flex items-center gap-2"><Icon name="check_circle" size={20} />{message}</span>
          <button onClick={() => setMessage('')} aria-label="Dismiss"><Icon name="close" size={18} /></button>
        </div>
      )}

      {/* Filters + view switch */}
      <div className={`${cardClass} p-4 flex flex-col gap-3`}>
        <div className="grid gap-3 md:grid-cols-3">
          <select value={filters.student} onChange={setFilter('student')} aria-label="Filter by student" className={inputClass}>
            <option value="">All students</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={filters.course} onChange={setFilter('course')} aria-label="Filter by course" className={inputClass}>
            <option value="">All courses</option>
            {COURSES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={filters.status} onChange={setFilter('status')} aria-label="Filter by status" className={inputClass}>
            <option value="">All statuses</option>
            {Object.keys(STATUS_TONE).map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" className="flex rounded border border-light-outline-variant overflow-hidden">
            {['Calendar', 'Table'].map((v) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => setView(v)}
                className={`px-5 py-2 font-label text-label-lg ${view === v ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface text-light-on-surface'}`}
              >
                {v}
              </button>
            ))}
          </div>
          {view === 'Table' && (
            <div className="flex flex-wrap items-center gap-2 font-body text-body-md">
              <label className="flex items-center gap-2">From <input type="date" value={filters.from} onChange={setFilter('from')} className={`${inputClass} py-2`} /></label>
              <label className="flex items-center gap-2">To <input type="date" value={filters.to} onChange={setFilter('to')} className={`${inputClass} py-2`} /></label>
            </div>
          )}
        </div>
      </div>

      {view === 'Calendar' ? (
        <section className={`${cardClass} p-4 md:p-6`}>
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => moveMonth(-1)} aria-label="Previous month" className="p-2 rounded hover:bg-neutral-container"><Icon name="chevron_left" size={24} /></button>
            <h2 className="font-headline text-headline-md">{MONTH_NAMES[cursor.m - 1]} {cursor.y}</h2>
            <button onClick={() => moveMonth(1)} aria-label="Next month" className="p-2 rounded hover:bg-neutral-container"><Icon name="chevron_right" size={24} /></button>
          </div>

          {/* Month grid (tablet and desktop) */}
          <div className="hidden md:grid grid-cols-7 gap-px bg-light-outline-variant border border-light-outline-variant rounded overflow-hidden">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="bg-light-background px-2 py-2 text-center font-label text-label-md text-light-on-surface-variant">{d}</div>
            ))}
            {cells.map((day, i) => {
              if (!day) return <div key={`b${i}`} className="bg-light-background min-h-[104px]" />
              const iso = toISO(cursor.y, cursor.m, day)
              const todays = monthSessions.filter((s) => s.date === iso)
              return (
                <div key={iso} className="bg-light-surface min-h-[104px] p-1.5 flex flex-col gap-1">
                  <div className={`w-6 h-6 flex items-center justify-center rounded-full font-label text-label-md ${iso === today ? 'bg-gold text-on-accent' : 'text-light-on-surface'}`}>{day}</div>
                  {todays.slice(0, 3).map(chip)}
                  {todays.length > 3 && <span className="font-body text-body-sm text-light-on-surface-variant px-1">+{todays.length - 3} more</span>}
                </div>
              )
            })}
          </div>

          {/* Agenda list (phones) */}
          <div className="md:hidden flex flex-col gap-3">
            {monthSessions.length === 0 && <p className="font-body text-body-md text-light-on-surface-variant">No classes this month.</p>}
            {monthSessions.map((s) => (
              <button key={s.id} onClick={() => setDialog({ type: 'detail', session: s })} className="text-left rounded border border-light-outline-variant p-3 flex items-center justify-between gap-3">
                <div>
                  <div className="font-title text-title-sm">{student(s.studentId)?.name}</div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">{formatDate(s.date)} · {formatTime(s.start)}</div>
                </div>
                <Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 mt-4 font-body text-body-sm text-light-on-surface-variant">
            {Object.entries(STATUS_TONE).map(([label, tone]) => (
              <span key={label} className="flex items-center gap-1.5"><span className={`w-3 h-3 rounded ${chipClass[tone]}`} />{label}</span>
            ))}
          </div>
        </section>
      ) : forTable.length === 0 ? (
        <div className={`${cardClass} p-10 text-center`}>
          <Icon name="event_busy" size={40} className="text-gold" />
          <p className="font-body text-body-lg text-light-on-surface-variant mt-3">No classes match these filters.</p>
        </div>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant uppercase tracking-wide">
                {['Session', 'Student', 'Course', 'Date', 'Time', 'Duration', 'Status', 'Attendance', 'Linked to', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {forTable.map((s) => (
                <tr key={s.id} className="border-b border-light-outline-variant last:border-0 hover:bg-light-background font-body text-body-md">
                  <td className="px-4 py-3 whitespace-nowrap">{s.id}</td>
                  <td className="px-4 py-3 font-title text-title-sm whitespace-nowrap">{student(s.studentId)?.name}</td>
                  <td className="px-4 py-3">{student(s.studentId)?.course}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(s.date)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatTime(s.start)} to {formatTime(s.end)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{durationLabel(s.start, s.end)}</td>
                  <td className="px-4 py-3"><Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge></td>
                  <td className="px-4 py-3">{s.attendance ? <Badge tone={ATT_TONE[s.attendance]}>{s.attendance}</Badge> : '—'}</td>
                  <td className="px-4 py-3">{s.linkedTo || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {s.status === 'Scheduled' && (
                        <>
                          <button onClick={() => open('form')(s)} aria-label="Edit class" className="p-2 rounded text-light-primary hover:bg-light-primary-container"><Icon name="edit" size={20} /></button>
                          <button onClick={() => open('cancel')(s)} aria-label="Cancel class" className="p-2 rounded text-error hover:bg-error-container"><Icon name="event_busy" size={20} /></button>
                        </>
                      )}
                      {canMakeup(s, sessions) && (
                        <button onClick={() => open('makeup')(s)} aria-label="Reschedule or makeup" className="p-2 rounded text-light-primary hover:bg-light-primary-container"><Icon name="update" size={20} /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.type === 'form' && <SessionFormDialog session={dialog.session} defaultDate={dialog.date} onClose={close} onSaved={setMessage} />}
      {dialog?.type === 'cancel' && <CancelDialog session={dialog.session} onClose={close} onSaved={setMessage} />}
      {dialog?.type === 'makeup' && <MakeupDialog session={dialog.session} onClose={close} onSaved={setMessage} />}
      {dialog?.type === 'detail' && (
        <SessionDetailDialog
          session={dialog.session}
          onClose={close}
          onEdit={() => open('form')(dialog.session)}
          onCancel={() => open('cancel')(dialog.session)}
          onMakeup={() => open('makeup')(dialog.session)}
        />
      )}
    </div>
  )
}