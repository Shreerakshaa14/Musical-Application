import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import Badge from '../../components/Badge'
import StudentSessions from '../../components/StudentSessions'
import StudentFees from '../../components/StudentFees'
import { useStudents } from '../../context/StudentsContext'
import { useFees } from '../../context/useFees'
import { outstandingAt } from '../../utils/fees'
import { feeLabel, formatDate, rupees } from '../../utils/format'
import { cardClass } from '../../components/formStyles'

const TABS = ['Overview', 'Class history', 'Attendance', 'Fees', 'Teacher remarks']

export default function StudentProfile() {
  const { id } = useParams()
  const { getStudent, setStatus } = useStudents()
  const { ledgerOf } = useFees()
  const [tab, setTab] = useState('Overview')
  const s = getStudent(id)

  if (!s) {
    return (
      <div className="max-w-[800px] mx-auto text-center">
        <p className="font-body text-body-lg">Student not found.</p>
        <Link to="/admin/students" className="text-light-primary underline">Back to students</Link>
      </div>
    )
  }

  const rows = ledgerOf(s)
  const totalExpected = rows.reduce((n, r) => n + r.expected, 0)
  const totalPaid = rows.reduce((n, r) => n + r.paid, 0)
  const outstanding = outstandingAt(rows)

  const toggle = () => {
    const next = s.status === 'Active' ? 'Inactive' : 'Active'
    if (window.confirm(`${next === 'Inactive' ? 'Deactivate' : 'Activate'} ${s.name}?`)) setStatus(s.id, next)
  }

  const details = [
    ['Contact number', s.phone],
    ['Email', s.email || '—'],
    ['Joining date', formatDate(s.joiningDate)],
    ['Course', s.course],
    ['Classes per week', s.classesPerWeek],
    ['Fee', feeLabel(s)],
    ['Login email', s.loginEmail || '—'],
  ]

  return (
    <div className="max-w-[1000px] mx-auto flex flex-col gap-6">
      <Link to="/admin/students" className="inline-flex items-center gap-1 font-body text-body-md text-light-primary hover:underline">
        <Icon name="arrow_back" size={18} /> Students
      </Link>

      {/* Header */}
      <div className={`${cardClass} p-6 flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-4">
          <span className="w-16 h-16 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-headline-md">
            {s.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
          </span>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">{s.name}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1 font-body text-body-md text-light-on-surface-variant">
              <span>{s.id}</span>·<span>{s.course}</span>·
              <Badge tone={s.status === 'Active' ? 'green' : 'grey'}>{s.status}</Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Link to={`/admin/students/${s.id}/edit`} className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">
            <Icon name="edit" size={20} /> Edit student
          </Link>
          <button onClick={toggle} className="px-4 py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface">
            {s.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-light-outline-variant">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`px-4 py-3 whitespace-nowrap font-label text-label-lg border-b-2 -mb-px ${
              tab === t ? 'border-gold text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' ? (
        <div className="grid md:grid-cols-2 gap-6">
          <section className={`${cardClass} p-6`}>
            <h2 className="font-headline text-headline-md mb-4">Details</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 font-body text-body-md">
              {details.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="text-light-on-surface-variant">{k}</dt>
                  <dd className="text-light-on-surface">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className={`${cardClass} p-6`}>
            <h2 className="font-headline text-headline-md mb-4">Fees</h2>
            <div className={`font-headline text-headline-lg ${outstanding > 0 ? 'text-error' : 'text-light-on-surface'}`}>{rupees(outstanding)}</div>
            <div className="font-body text-body-md text-light-on-surface-variant">Outstanding balance</div>
            <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 mt-4 font-body text-body-md">
              <dt className="text-light-on-surface-variant">Total expected</dt><dd>{rupees(totalExpected)}</dd>
              <dt className="text-light-on-surface-variant">Total received</dt><dd>{rupees(totalPaid)}</dd>
            </dl>
            <button onClick={() => setTab('Fees')} className="mt-4 text-light-primary underline font-body text-body-md">See fee details</button>
          </section>
        </div>
      ) : tab === 'Class history' || tab === 'Attendance' ? (
        <StudentSessions studentId={s.id} view={tab} />
      ) : tab === 'Fees' ? (
        <StudentFees studentId={s.id} />
      ) : (
        <div className={`${cardClass} p-10 text-center`}>
          <Icon name="construction" size={40} className="text-gold" />
          <p className="font-body text-body-lg text-light-on-surface-variant mt-3">
            {tab} will show here once that screen is built.
          </p>
        </div>
      )}
    </div>
  )
}