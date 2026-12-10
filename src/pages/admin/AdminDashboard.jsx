import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import { useStudents } from '../../context/StudentsContext'
import { useSessions } from '../../context/SessionsContext'
import { usePayments } from '../../context/PaymentsContext'
import { useFees } from '../../context/useFees'
import { academicYearKeys, currentKey, monthLabel } from '../../utils/fees'
import { formatDate, formatTime, rupees, todayISO } from '../../utils/format'
import { compareSessions } from '../../utils/sessions'

const quickActions = [
  { label: 'Add student', icon: 'person_add', to: '/admin/students/new' },
  { label: 'Schedule class', icon: 'event', to: '/admin/classes' },
  { label: 'Record attendance', icon: 'fact_check', to: '/admin/attendance' },
  { label: 'Record payment', icon: 'payments', to: '/admin/fees?record=1' },
  { label: 'Download reports', icon: 'download', to: '/admin/reports' },
]

const card = 'bg-light-surface rounded-lg border border-light-outline-variant shadow-[0_4px_20px_rgba(43,27,23,0.06)]'

export default function AdminDashboard() {
  const { students } = useStudents()
  const { sessions } = useSessions()
  const { payments } = usePayments()
  const { totalOutstanding } = useFees()

  const today = todayISO()
  const ck = currentKey()
  const nameOf = (id) => students.find((s) => s.id === id)?.name ?? 'Unknown'

  const attendedThisMonth = sessions.filter((s) => s.attendance === 'Attended' && s.date.startsWith(ck)).length
  const upcomingAll = sessions.filter((s) => s.status === 'Scheduled' && s.date >= today).sort(compareSessions)
  const collectedThisMonth = payments.filter((p) => p.date.startsWith(ck)).reduce((n, p) => n + Number(p.amount), 0)

  const stats = [
    { label: 'Total students', value: students.length, icon: 'group', tint: 'bg-light-primary-container text-light-on-primary-container' },
    { label: 'Active students', value: students.filter((s) => s.status === 'Active').length, icon: 'person_check', tint: 'bg-success-container text-success' },
    { label: `Classes attended (${monthLabel(ck)})`, value: attendedThisMonth, icon: 'event_available', tint: 'bg-info-container text-info' },
    { label: 'Upcoming classes', value: upcomingAll.length, icon: 'schedule', tint: 'bg-light-secondary-container text-light-on-secondary-container' },
    { label: `Fees collected (${monthLabel(ck)})`, value: rupees(collectedThisMonth), icon: 'payments', tint: 'bg-success-container text-success' },
    { label: 'Pending fees (all students)', value: rupees(totalOutstanding), icon: 'pending_actions', tint: 'bg-error-container text-error' },
  ]

  const monthly = academicYearKeys().map((k) => [
    monthLabel(k).slice(0, 3),
    sessions.filter((s) => s.attendance === 'Attended' && s.date.startsWith(k)).length,
  ])
  const max = Math.max(1, ...monthly.map(([, v]) => v))

  const activity = [
    ...payments.map((p) => ({ date: p.date, icon: 'payments', text: `Payment of ${rupees(p.amount)} received from ${nameOf(p.studentId)}` })),
    ...students.map((s) => ({ date: s.joiningDate, icon: 'person_add', text: `${s.name} joined (${s.course})` })),
  ]
    .filter((a) => a.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  return (
    <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">Dashboard</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">Overview of your academy</p>
      </div>

      <section aria-label="Key numbers" className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-5 flex items-center gap-4`}>
            <span className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${s.tint}`}>
              <Icon name={s.icon} size={24} />
            </span>
            <div>
              <div className="font-headline text-headline-md text-light-on-surface">{s.value}</div>
              <div className="font-body text-body-md text-light-on-surface-variant">{s.label}</div>
            </div>
          </div>
        ))}
      </section>

      <section aria-label="Quick actions" className="flex flex-wrap gap-3">
        {quickActions.map((a) => (
          <Link key={a.label} to={a.to} className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 transition-opacity">
            <Icon name={a.icon} size={20} />
            {a.label}
          </Link>
        ))}
      </section>

      <section className={`${card} p-6`}>
        <h2 className="font-headline text-headline-md text-light-on-surface mb-6">Classes attended per month</h2>
        <div className="flex items-end gap-2 sm:gap-4 h-48">
          {monthly.map(([m, v]) => (
            <div key={m} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
              <span className="font-label text-label-md text-light-on-surface-variant">{v}</span>
              <div className="w-full rounded-t bg-gold" style={{ height: `${Math.max((v / max) * 100, v ? 4 : 1)}%` }} />
              <span className="font-label text-label-md text-light-on-surface">{m}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className={`${card} p-6`}>
          <h2 className="font-headline text-headline-md text-light-on-surface mb-4">Upcoming classes</h2>
          {upcomingAll.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">No upcoming classes.</p>
          ) : (
            <ul className="divide-y divide-light-outline-variant">
              {upcomingAll.slice(0, 4).map((c) => (
                <li key={c.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-title text-title-sm text-light-on-surface">{nameOf(c.studentId)}</div>
                    <div className="font-body text-body-sm text-light-on-surface-variant">{students.find((s) => s.id === c.studentId)?.course}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-body text-body-md text-light-on-surface">{formatDate(c.date)}</div>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-info-container text-info font-label text-label-md">{formatTime(c.start)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${card} p-6`}>
          <h2 className="font-headline text-headline-md text-light-on-surface mb-4">Recent activities</h2>
          <ul className="flex flex-col gap-4">
            {activity.map((a, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <Icon name={a.icon} size={20} />
                </span>
                <div>
                  <div className="font-body text-body-md text-light-on-surface">{a.text}</div>
                  <div className="font-body text-body-sm text-light-on-surface-variant">{formatDate(a.date)}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}