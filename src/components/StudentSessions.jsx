import Badge from './Badge'
import { useSessions } from '../context/SessionsContext'
import { durationLabel, formatDate, formatTime } from '../utils/format'
import { ATT_TONE, STATUS_TONE, compareSessions } from '../utils/sessions'
import { cardClass } from './formStyles'

export default function StudentSessions({ studentId, view }) {
  const { sessions } = useSessions()
  const mine = sessions.filter((s) => s.studentId === studentId).sort(compareSessions).reverse()
  const count = (fn) => mine.filter(fn).length
  const attended = count((s) => s.attendance === 'Attended')
  const absent = count((s) => s.attendance === 'Absent')
  const pct = attended + absent ? `${Math.round((attended / (attended + absent)) * 100)}%` : '—'

  const summary = [
    ['Total classes', mine.length],
    ['Completed', count((s) => s.status === 'Completed')],
    ['Attended', attended],
    ['Absent', absent],
    ['Cancelled', count((s) => s.status === 'Cancelled')],
    ['Rescheduled', count((s) => s.status === 'Rescheduled')],
    ['Attendance', pct],
  ]
  const list = view === 'Attendance' ? mine.filter((s) => s.attendance) : mine

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {summary.map(([label, value]) => (
          <div key={label} className={`${cardClass} p-4`}>
            <div className="font-headline text-headline-md text-light-on-surface">{value}</div>
            <div className="font-body text-body-sm text-light-on-surface-variant">{label}</div>
          </div>
        ))}
      </div>

      {list.length === 0 ? (
        <div className={`${cardClass} p-10 text-center font-body text-body-lg text-light-on-surface-variant`}>
          No classes to show yet.
        </div>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant uppercase tracking-wide">
                {['Session', 'Date', 'Time', 'Duration', 'Status', 'Attendance'].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((s) => {
                const original = s.linkedTo && sessions.find((x) => x.id === s.linkedTo)
                return (
                  <tr key={s.id} className="border-b border-light-outline-variant last:border-0 font-body text-body-md">
                    <td className="px-4 py-3 whitespace-nowrap">
                      {s.id}
                      {original && <div className="font-body text-body-sm text-light-on-surface-variant">Makeup for {formatDate(original.date)}</div>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(s.date)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatTime(s.start)} to {formatTime(s.end)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{durationLabel(s.start, s.end)}</td>
                    <td className="px-4 py-3"><Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge></td>
                    <td className="px-4 py-3">{s.attendance ? <Badge tone={ATT_TONE[s.attendance]}>{s.attendance}</Badge> : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}