import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import { useSessions } from '../../context/SessionsContext'
import { useStudents } from '../../context/StudentsContext'
import { COURSES } from '../../data/courses'
import { formatDate, formatTime, todayISO } from '../../utils/format'
import { compareSessions } from '../../utils/sessions'
import { cardClass, inputClass } from '../../components/formStyles'

const OPTIONS = ['Attended', 'Absent', 'Cancelled', 'Rescheduled']

// What the session is currently saved as
const savedMark = (s) => {
  if (s.status === 'Completed') return s.attendance
  if (s.status === 'Cancelled' || s.status === 'Rescheduled') return s.status
  return ''
}

function AttendanceList({ rows, studentOf }) {
  const { recordAttendance } = useSessions()
  const [marks, setMarks] = useState(() => Object.fromEntries(rows.map((s) => [s.id, savedMark(s)])))
  const [saved, setSaved] = useState(false)

  const choose = (id, value) => {
    setSaved(false)
    setMarks((m) => ({ ...m, [id]: value }))
  }
  const markAll = () => {
    setSaved(false)
    setMarks(Object.fromEntries(rows.map((s) => [s.id, 'Attended'])))
  }
  const dirty = rows.some((s) => marks[s.id] && marks[s.id] !== savedMark(s))

  const save = () => {
    recordAttendance(marks)
    setSaved(true)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={markAll} className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-light-primary">
          <Icon name="done_all" size={20} /> Mark all as attended
        </button>
        <button
          onClick={save}
          disabled={!dirty}
          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-40"
        >
          Save attendance
        </button>
      </div>

      {saved && (
        <div role="status" className="flex items-center gap-2 rounded bg-success-container text-success px-4 py-3 font-body text-body-md">
          <Icon name="check_circle" size={20} /> Attendance saved.
        </div>
      )}

      <ul className="flex flex-col gap-3">
        {rows.map((s) => {
          const student = studentOf(s.studentId)
          const mark = marks[s.id]
          const needsMakeup = (mark === 'Absent' || mark === 'Rescheduled') && mark === savedMark(s)
          return (
            <li key={s.id} className={`${cardClass} p-4 flex flex-col gap-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-title text-title-md text-light-on-surface">{student?.name}</div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">
                    {student?.course} · {formatTime(s.start)} to {formatTime(s.end)} · {s.id}
                  </div>
                </div>
              </div>

              <div role="group" aria-label={`Attendance for ${student?.name}`} className="grid grid-cols-2 sm:grid-cols-4 rounded border border-light-outline-variant overflow-hidden">
                {OPTIONS.map((o) => (
                  <button
                    key={o}
                    aria-pressed={mark === o}
                    onClick={() => choose(s.id, o)}
                    className={`py-3 font-label text-label-lg border-light-outline-variant sm:border-r last:border-r-0 ${
                      mark === o ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface text-light-on-surface hover:bg-light-background'
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>

              {mark === 'Cancelled' && (
                <p className="font-body text-body-sm text-light-on-surface-variant">Cancelled classes are not counted as attended.</p>
              )}
              {(mark === 'Absent' || mark === 'Rescheduled') &&
                (needsMakeup ? (
                  <Link to={`/admin/classes?makeup=${s.id}`} className="inline-flex items-center gap-1 self-start font-body text-body-md text-light-primary hover:underline">
                    <Icon name="update" size={18} /> Arrange makeup class
                  </Link>
                ) : (
                  <p className="font-body text-body-sm text-light-on-surface-variant">Save attendance first to arrange a makeup class.</p>
                ))}
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default function Attendance() {
  const { sessions } = useSessions()
  const { students } = useStudents()
  const [date, setDate] = useState(todayISO())
  const [course, setCourse] = useState('')

  const studentOf = (id) => students.find((s) => s.id === id)
  const rows = sessions
    .filter((s) => s.date === date && (!course || studentOf(s.studentId)?.course === course))
    .sort(compareSessions)

  return (
    <div className="max-w-[900px] mx-auto flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">Record attendance</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">{formatDate(date)}</p>
      </div>

      <div className={`${cardClass} p-4 grid gap-3 sm:grid-cols-2`}>
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-lg">Date</span>
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className={inputClass} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="font-label text-label-lg">Course</span>
          <select value={course} onChange={(e) => setCourse(e.target.value)} className={inputClass}>
            <option value="">All courses</option>
            {COURSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <div className={`${cardClass} p-10 text-center`}>
          <Icon name="event_available" size={40} className="text-gold" />
          <p className="font-body text-body-lg text-light-on-surface-variant mt-3">No classes on this date.</p>
          <Link to="/admin/classes" className="inline-block mt-3 text-light-primary underline">Schedule a class</Link>
        </div>
      ) : (
        // key resets the choices whenever the date or course changes
        <AttendanceList key={`${date}-${course}`} rows={rows} studentOf={studentOf} />
      )}
    </div>
  )
}