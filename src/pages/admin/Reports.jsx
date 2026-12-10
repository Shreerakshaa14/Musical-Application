import { useMemo, useState } from 'react'
import Badge from '../../components/Badge'
import Icon from '../../components/Icon'
import ExportPanel from '../../components/ExportPanel'
import StudentFees from '../../components/StudentFees'
import StudentSessions from '../../components/StudentSessions'
import { AnnualView, MonthlyView } from '../../components/ReportViews'
import { useStudents } from '../../context/StudentsContext'
import { useSessions } from '../../context/SessionsContext'
import { usePayments } from '../../context/PaymentsContext'
import { COURSES } from '../../data/courses'
import { currentKey, monthLabel } from '../../utils/fees'
import { annualReport, availableYears, monthlyReport, startYearOf, studentReport, yearKeys, yearLabel } from '../../utils/reports'
import {
  buildAnnualWorkbook, buildMonthlyWorkbook, buildStudentWorkbook,
  downloadWorkbook, loadExcelJS, reportFileName,
} from '../../utils/excel'
import { cardClass, inputClass } from '../../components/formStyles'

const TABS = ['Monthly', 'Annual', 'Student-wise']
const TAB_TYPE = { Monthly: 'monthly', Annual: 'annual', 'Student-wise': 'individual' }
const TAB_FIELDS = { Monthly: ['year', 'month', 'course'], Annual: ['year', 'course'], 'Student-wise': ['student'] }
const TYPE_FIELDS = { monthly: ['year', 'month', 'course'], annual: ['year', 'course'], individual: ['student'] }

function Select({ label, value, onChange, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-label text-label-lg text-light-on-surface">{label}</span>
      <select value={value} onChange={onChange} className={inputClass}>{children}</select>
    </label>
  )
}

export default function Reports() {
  const { students } = useStudents()
  const { sessions } = useSessions()
  const { payments } = usePayments()

  const sortedStudents = useMemo(() => [...students].sort((a, b) => a.name.localeCompare(b.name)), [students])
  const years = useMemo(() => availableYears(students, sessions, payments), [students, sessions, payments])

  const [tab, setTab] = useState('Monthly')
  const [type, setType] = useState('monthly')
  const [year, setYear] = useState(startYearOf(currentKey()))
  const [month, setMonth] = useState(currentKey())
  const [course, setCourse] = useState('')
  const [studentId, setStudentId] = useState(sortedStudents[0]?.id ?? '')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const keys = yearKeys(year)
  const monthKey = keys.includes(month) ? month : keys.includes(currentKey()) ? currentKey() : keys[0]
  const student = students.find((s) => s.id === studentId)

  const monthly = useMemo(
    () => (tab === 'Monthly' ? monthlyReport({ students, sessions, payments, key: monthKey, course }) : null),
    [tab, students, sessions, payments, monthKey, course]
  )
  const annual = useMemo(
    () => (tab === 'Annual' ? annualReport({ students, sessions, payments, startYear: year, course }) : null),
    [tab, students, sessions, payments, year, course]
  )

  const changeTab = (t) => {
    setTab(t)
    setType(TAB_TYPE[t])
    setError('')
    setMessage('')
  }
  const changeType = (t) => {
    setType(t)
    setError('')
    setMessage('')
  }

  const renderField = (name) => {
    if (name === 'year') {
      return (
        <Select key={name} label="Academic year" value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {years.map((y) => <option key={y} value={y}>{yearLabel(y)}</option>)}
        </Select>
      )
    }
    if (name === 'month') {
      return (
        <Select key={name} label="Month" value={monthKey} onChange={(e) => setMonth(e.target.value)}>
          {keys.map((k) => <option key={k} value={k}>{monthLabel(k)}</option>)}
        </Select>
      )
    }
    if (name === 'course') {
      return (
        <Select key={name} label="Course" value={course} onChange={(e) => setCourse(e.target.value)}>
          <option value="">All courses</option>
          {COURSES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      )
    }
    return (
      <Select key={name} label="Student" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
        <option value="">Choose a student</option>
        {sortedStudents.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
      </Select>
    )
  }

  // Fields the chosen export needs that are not already shown above the report
  const panelFields = TYPE_FIELDS[type].filter((f) => !TAB_FIELDS[tab].includes(f)).map(renderField)
  const fileName = reportFileName(type, { studentName: student?.name, monthKey })

  const exportExcel = async () => {
    setError('')
    setMessage('')
    if (type === 'individual' && !student) {
      setError('Choose a student to export.')
      return
    }
    if (type !== 'monthly' && from && to && from > to) {
      setError('The "From" date must be on or before the "To" date.')
      return
    }
    setBusy(true)
    try {
      const ExcelJS = await loadExcelJS()
      let wb
      if (type === 'annual') {
        wb = buildAnnualWorkbook(ExcelJS, annualReport({ students, sessions, payments, startYear: year, course }), { course, from, to })
      } else if (type === 'monthly') {
        wb = buildMonthlyWorkbook(ExcelJS, monthlyReport({ students, sessions, payments, key: monthKey, course }), { course })
      } else {
        wb = buildStudentWorkbook(ExcelJS, studentReport({ student, sessions, payments }), { from, to })
      }
      await downloadWorkbook(wb, fileName)
      setMessage(`Downloaded ${fileName}`)
    } catch (e) {
      console.error(e)
      setError('The Excel file could not be created. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">Reports</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">Analytics and Excel downloads for the academy</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="flex flex-col gap-6 min-w-0">
          <div className={`${cardClass} p-4 flex flex-col gap-4`}>
            <div role="tablist" className="flex rounded border border-light-outline-variant overflow-hidden self-start">
              {TABS.map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => changeTab(t)}
                  className={`px-5 py-2 font-label text-label-lg ${tab === t ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface text-light-on-surface'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">{TAB_FIELDS[tab].map(renderField)}</div>
          </div>

          {tab === 'Monthly' && monthly && <MonthlyView report={monthly} />}
          {tab === 'Annual' && annual && <AnnualView report={annual} />}
          {tab === 'Student-wise' &&
            (student ? (
              <div className="flex flex-col gap-6">
                <div className={`${cardClass} p-6 flex flex-wrap items-center gap-3`}>
                  <h2 className="font-headline text-headline-md">{student.name}</h2>
                  <span className="font-body text-body-md text-light-on-surface-variant">{student.id} · {student.course}</span>
                  <Badge tone={student.status === 'Active' ? 'green' : 'grey'}>{student.status}</Badge>
                </div>
                <StudentSessions studentId={student.id} view="Class history" />
                <h2 className="font-headline text-headline-md -mb-2">Fees</h2>
                <StudentFees studentId={student.id} />
              </div>
            ) : (
              <div className={`${cardClass} p-10 text-center`}>
                <Icon name="person_search" size={40} className="text-gold" />
                <p className="font-body text-body-lg text-light-on-surface-variant mt-3">Choose a student to see their report.</p>
              </div>
            ))}
        </div>

        <ExportPanel
          type={type}
          onType={changeType}
          fields={panelFields}
          from={from}
          to={to}
          onFrom={setFrom}
          onTo={setTo}
          onExport={exportExcel}
          busy={busy}
          error={error}
          message={message}
          fileName={fileName}
        />
      </div>
    </div>
  )
}