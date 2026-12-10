import Badge from './Badge'
import Icon from './Icon'
import { FEE_TONE, monthLabel } from '../utils/fees'
import { rupees } from '../utils/format'
import { cardClass } from './formStyles'

const TINTS = {
  brand: 'bg-light-primary-container text-light-on-primary-container',
  gold: 'bg-light-secondary-container text-light-on-secondary-container',
  info: 'bg-info-container text-info',
  success: 'bg-success-container text-success',
  error: 'bg-error-container text-error',
}

const pct = (p) => (p == null ? '—' : `${p}%`)
const th = 'px-4 py-3 font-medium whitespace-nowrap'
const tdNum = 'px-4 py-3 text-right whitespace-nowrap'

function StatCard({ label, value, icon, tone }) {
  return (
    <div className={`${cardClass} p-5 flex items-center gap-4`}>
      <span className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${TINTS[tone]}`}>
        <Icon name={icon} size={24} />
      </span>
      <div>
        <div className="font-headline text-headline-md text-light-on-surface">{value}</div>
        <div className="font-body text-body-md text-light-on-surface-variant">{label}</div>
      </div>
    </div>
  )
}

const Empty = ({ children }) => (
  <div className={`${cardClass} p-10 text-center`}>
    <Icon name="analytics" size={40} className="text-gold" />
    <p className="font-body text-body-lg text-light-on-surface-variant mt-3">{children}</p>
  </div>
)

const headRow = 'border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant uppercase tracking-wide'
const bodyRow = 'border-b border-light-outline-variant last:border-0 font-body text-body-md'
const footRow = 'bg-light-background font-label text-label-lg'

// ---------- Monthly ----------
export function MonthlyView({ report }) {
  const t = report.totals
  const st = t.stats
  const attendance = [
    ['Attended', st.attended], ['Absent', st.absent], ['Cancelled', st.cancelled],
    ['Rescheduled', st.rescheduled], ['Upcoming', st.scheduled],
  ]

  return (
    <div className="flex flex-col gap-6">
      <section aria-label={`Summary for ${monthLabel(report.key)}`} className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total classes" value={st.total} icon="event" tone="info" />
        <StatCard label="Classes attended" value={st.attended} icon="event_available" tone="success" />
        <StatCard label="Attendance" value={pct(st.pct)} icon="percent" tone="gold" />
        <StatCard label="Fees expected" value={rupees(t.expected + t.carried)} icon="receipt_long" tone="brand" />
        <StatCard label="Fees collected" value={rupees(t.received)} icon="payments" tone="success" />
        <StatCard label="Pending fees" value={rupees(t.pending)} icon="pending_actions" tone="error" />
      </section>

      <section className={`${cardClass} p-6`}>
        <h2 className="font-headline text-headline-md mb-4">Attendance summary</h2>
        <dl className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {attendance.map(([k, v]) => (
            <div key={k}>
              <dd className="font-headline text-headline-md text-light-on-surface">{v}</dd>
              <dt className="font-body text-body-sm text-light-on-surface-variant">{k}</dt>
            </div>
          ))}
        </dl>
      </section>

      {report.rows.length === 0 ? (
        <Empty>No classes or fees for this month.</Empty>
      ) : (
        <section className={`${cardClass} overflow-x-auto`}>
          <h2 className="font-headline text-headline-md px-6 pt-6">Student-wise</h2>
          <table className="w-full text-left mt-4">
            <thead>
              <tr className={headRow}>
                <th className={th}>Student</th>
                <th className={th}>Course</th>
                {['Classes', 'Attended', 'Absent', 'Cancelled', 'Resched.', 'Attendance', 'Expected', 'Carried fwd', 'Received', 'Pending'].map((h) => (
                  <th key={h} className={`${th} text-right`}>{h}</th>
                ))}
                <th className={th}>Fee status</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map(({ student, stats, fee }) => (
                <tr key={student.id} className={bodyRow}>
                  <td className="px-4 py-3 font-title text-title-sm whitespace-nowrap">{student.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{student.course}</td>
                  <td className={tdNum}>{stats.total}</td>
                  <td className={tdNum}>{stats.attended}</td>
                  <td className={tdNum}>{stats.absent}</td>
                  <td className={tdNum}>{stats.cancelled}</td>
                  <td className={tdNum}>{stats.rescheduled}</td>
                  <td className={tdNum}>{pct(stats.pct)}</td>
                  <td className={tdNum}>{rupees(fee.expected)}</td>
                  <td className={tdNum}>{fee.carried > 0 ? rupees(fee.carried) : '—'}</td>
                  <td className={tdNum}>{rupees(fee.paid)}</td>
                  <td className={tdNum}>{fee.pending > 0 ? <span className="text-error font-label text-label-lg">{rupees(fee.pending)}</span> : '₹0'}</td>
                  <td className="px-4 py-3"><Badge tone={FEE_TONE[fee.status]}>{fee.status}</Badge></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className={footRow}>
                <td className="px-4 py-3" colSpan={2}>Total</td>
                <td className={tdNum}>{st.total}</td>
                <td className={tdNum}>{st.attended}</td>
                <td className={tdNum}>{st.absent}</td>
                <td className={tdNum}>{st.cancelled}</td>
                <td className={tdNum}>{st.rescheduled}</td>
                <td className={tdNum}>{pct(st.pct)}</td>
                <td className={tdNum}>{rupees(t.expected)}</td>
                <td className={tdNum}>{rupees(t.carried)}</td>
                <td className={tdNum}>{rupees(t.received)}</td>
                <td className={tdNum}>{rupees(t.pending)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </section>
      )}
      <p className="font-body text-body-sm text-light-on-surface-variant">
        Fees are counted against the month they are for (the fee period), not the date they were paid.
      </p>
    </div>
  )
}

// ---------- Annual ----------
const CHART_H = 150

export function AnnualView({ report }) {
  const t = report.totals
  const st = t.stats
  const maxMoney = Math.max(1, ...report.months.map((m) => (m.future ? 0 : Math.max(m.expected, m.collected))))
  const maxCourse = Math.max(1, ...report.courses.map((c) => c.count))
  const px = (v, future) => (future ? 0 : Math.max(v ? 3 : 0, Math.round((v / maxMoney) * CHART_H)))
  const partial = report.endKey && report.endKey !== report.keys[report.keys.length - 1]

  return (
    <div className="flex flex-col gap-6">
      {report.endKey === null && (
        <div className="rounded bg-info-container text-info px-4 py-3 font-body text-body-md">
          This academic year has not started yet, so there are no fee figures.
        </div>
      )}

      <section aria-label="Students" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Students enrolled" value={t.enrolled} icon="group" tone="brand" />
        <StatCard label="Active (now)" value={t.active} icon="person_check" tone="success" />
        <StatCard label="Inactive (now)" value={t.inactive} icon="person_off" tone="gold" />
        <StatCard label="Joined this year" value={t.newStudents} icon="person_add" tone="info" />
      </section>

      <section aria-label="Classes and fees" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total classes" value={st.total} icon="event" tone="info" />
        <StatCard label="Fees expected" value={rupees(t.expected)} icon="receipt_long" tone="brand" />
        <StatCard label="Fees collected" value={rupees(t.collected)} icon="payments" tone="success" />
        <StatCard label="Outstanding" value={rupees(t.outstanding)} icon="pending_actions" tone="error" />
      </section>

      <div className="grid lg:grid-cols-3 gap-6">
        <section className={`${cardClass} p-6`}>
          <h2 className="font-headline text-headline-md mb-4">Course distribution</h2>
          <ul className="flex flex-col gap-4">
            {report.courses.map((c) => (
              <li key={c.course}>
                <div className="flex justify-between font-body text-body-md mb-1">
                  <span>{c.course}</span>
                  <span className="font-label text-label-lg">{c.count}</span>
                </div>
                <div className="h-3 rounded-full bg-neutral-container">
                  <div className="h-3 rounded-full bg-gold" style={{ width: `${(c.count / maxCourse) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-4">
            Attendance: {pct(st.pct)} ({st.attended} attended, {st.absent} absent, {st.cancelled} cancelled)
          </p>
        </section>

        <section className={`${cardClass} p-6 lg:col-span-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-headline text-headline-md">Monthly fees</h2>
            <div className="flex gap-4 font-body text-body-sm text-light-on-surface-variant">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-light-primary/30" />Expected</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gold" />Collected</span>
            </div>
          </div>
          <div className="flex items-end gap-1.5 sm:gap-3" style={{ height: CHART_H + 28 }}>
            {report.months.map((m) => (
              <div
                key={m.key}
                className="flex-1 flex flex-col items-center justify-end gap-2"
                title={m.future ? `${m.label}: not started` : `${m.label}: expected ${rupees(m.expected)}, collected ${rupees(m.collected)}`}
              >
                <div className="flex items-end justify-center gap-0.5 w-full">
                  <div className="w-1/2 max-w-[18px] rounded-t bg-light-primary/30" style={{ height: px(m.expected, m.future) }} />
                  <div className="w-1/2 max-w-[18px] rounded-t bg-gold" style={{ height: px(m.collected, m.future) }} />
                </div>
                <span className="font-label text-label-md text-light-on-surface">{m.label.slice(0, 3)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={`${cardClass} overflow-x-auto`}>
        <h2 className="font-headline text-headline-md px-6 pt-6">Month by month</h2>
        <table className="w-full text-left mt-4">
          <thead>
            <tr className={headRow}>
              <th className={th}>Month</th>
              {['Classes', 'Attended', 'Fees expected', 'Fees collected'].map((h) => <th key={h} className={`${th} text-right`}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {report.months.map((m) => (
              <tr key={m.key} className={`${bodyRow} ${m.future ? 'text-light-on-surface-variant' : ''}`}>
                <td className="px-4 py-3 whitespace-nowrap">{m.label}</td>
                <td className={tdNum}>{m.sessions}</td>
                <td className={tdNum}>{m.attended}</td>
                <td className={tdNum}>{m.future ? '—' : rupees(m.expected)}</td>
                <td className={tdNum}>{m.future ? '—' : rupees(m.collected)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className={footRow}>
              <td className="px-4 py-3">Total</td>
              <td className={tdNum}>{st.total}</td>
              <td className={tdNum}>{st.attended}</td>
              <td className={tdNum}>{rupees(t.expected)}</td>
              <td className={tdNum}>{rupees(t.collected)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      {report.perStudent.length > 0 && (
        <section className={`${cardClass} overflow-x-auto`}>
          <h2 className="font-headline text-headline-md px-6 pt-6">Students</h2>
          <table className="w-full text-left mt-4">
            <thead>
              <tr className={headRow}>
                <th className={th}>Student</th>
                <th className={th}>Course</th>
                <th className={th}>Status</th>
                {['Classes', 'Attended', 'Attendance', 'Expected', 'Received', 'Outstanding'].map((h) => <th key={h} className={`${th} text-right`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {report.perStudent.map(({ student, stats, expected, received, outstanding }) => (
                <tr key={student.id} className={bodyRow}>
                  <td className="px-4 py-3 font-title text-title-sm whitespace-nowrap">{student.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{student.course}</td>
                  <td className="px-4 py-3"><Badge tone={student.status === 'Active' ? 'green' : 'grey'}>{student.status}</Badge></td>
                  <td className={tdNum}>{stats.total}</td>
                  <td className={tdNum}>{stats.attended}</td>
                  <td className={tdNum}>{pct(stats.pct)}</td>
                  <td className={tdNum}>{rupees(expected)}</td>
                  <td className={tdNum}>{rupees(received)}</td>
                  <td className={tdNum}>{outstanding > 0 ? <span className="text-error font-label text-label-lg">{rupees(outstanding)}</span> : '₹0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <p className="font-body text-body-sm text-light-on-surface-variant">
        {partial ? `Fee figures cover the months up to ${monthLabel(report.endKey)}. ` : ''}
        Fees are counted against the month they are for. Outstanding is the amount still unpaid at the end of the period shown.
      </p>
    </div>
  )
}