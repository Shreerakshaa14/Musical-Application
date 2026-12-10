import { COURSES } from '../data/courses'
import { buildLedger, currentKey, keysBetween, monthLabel, outstandingAt } from './fees'
import { compareSessions } from './sessions'

// ---------- academic years (November to October) ----------
export const startYearOf = (key) => {
  const [y, m] = key.split('-').map(Number)
  return m >= 11 ? y : y - 1
}
export const yearKeys = (startYear) => keysBetween(`${startYear}-11`, `${startYear + 1}-10`)
export const yearLabel = (startYear) => `Nov ${startYear} – Oct ${startYear + 1}`

// Every academic year that has any data, newest first (the current year is always included)
export function availableYears(students, sessions, payments) {
  const keys = [
    currentKey(),
    ...students.map((s) => s.joiningDate && s.joiningDate.slice(0, 7)),
    ...sessions.map((s) => s.date.slice(0, 7)),
    ...payments.map((p) => p.period),
  ].filter(Boolean)
  const starts = keys.map(startYearOf)
  const min = Math.min(...starts)
  const max = Math.max(...starts)
  const out = []
  for (let y = max; y >= min; y--) out.push(y)
  return out
}

export function sessionStats(list) {
  const n = (fn) => list.filter(fn).length
  const attended = n((s) => s.attendance === 'Attended')
  const absent = n((s) => s.attendance === 'Absent')
  return {
    total: list.length,
    scheduled: n((s) => s.status === 'Scheduled'),
    completed: n((s) => s.status === 'Completed'),
    attended,
    absent,
    cancelled: n((s) => s.status === 'Cancelled'),
    rescheduled: n((s) => s.status === 'Rescheduled'),
    pct: attended + absent ? Math.round((attended / (attended + absent)) * 100) : null,
  }
}

const sumStats = (rows) => {
  const add = (k) => rows.reduce((n, r) => n + r.stats[k], 0)
  const stats = {
    total: add('total'), scheduled: add('scheduled'), completed: add('completed'),
    attended: add('attended'), absent: add('absent'), cancelled: add('cancelled'), rescheduled: add('rescheduled'),
  }
  stats.pct = stats.attended + stats.absent ? Math.round((stats.attended / (stats.attended + stats.absent)) * 100) : null
  return stats
}

// ---------- monthly report ----------
export function monthlyReport({ students, sessions, payments, key, course }) {
  const rows = []
  students
    .filter((s) => !course || s.course === course)
    .forEach((student) => {
      const fee = buildLedger(student, sessions, payments, key).find((r) => r.key === key)
      if (!fee) return
      const stats = sessionStats(sessions.filter((s) => s.studentId === student.id && s.date.startsWith(key)))
      if (fee.status === 'No dues' && stats.total === 0) return
      rows.push({ student, stats, fee })
    })
  rows.sort((a, b) => a.student.name.localeCompare(b.student.name))

  const sum = (fn) => rows.reduce((n, r) => n + fn(r), 0)
  return {
    key,
    rows,
    totals: {
      stats: sumStats(rows),
      expected: sum((r) => r.fee.expected),
      carried: sum((r) => Math.max(0, r.fee.carried)),
      received: sum((r) => r.fee.paid),
      pending: sum((r) => Math.max(0, r.fee.pending)),
    },
  }
}

// ---------- annual report ----------
export function annualReport({ students, sessions, payments, startYear, course }) {
  const keys = yearKeys(startYear)
  const shown = keys.filter((k) => k <= currentKey()) // months that have started
  const endKey = shown[shown.length - 1] || null

  const enrolled = students
    .filter((s) => !course || s.course === course)
    .filter((s) => s.joiningDate && s.joiningDate.slice(0, 7) <= keys[keys.length - 1])
  const ids = new Set(enrolled.map((s) => s.id))
  const yearSessions = sessions
    .filter((s) => ids.has(s.studentId) && keys.includes(s.date.slice(0, 7)))
    .sort(compareSessions)

  const months = keys.map((key) => ({
    key, label: monthLabel(key), future: !shown.includes(key), expected: 0, collected: 0, sessions: 0, attended: 0,
  }))

  const perStudent = enrolled.map((student) => {
    const ledger = endKey ? buildLedger(student, sessions, payments, endKey) : []
    let expected = 0
    let received = 0
    ledger.forEach((r) => {
      const m = months.find((x) => x.key === r.key)
      if (m && !m.future) {
        m.expected += r.expected
        m.collected += r.paid
        expected += r.expected
        received += r.paid
      }
    })
    return {
      student,
      stats: sessionStats(yearSessions.filter((s) => s.studentId === student.id)),
      expected,
      received,
      outstanding: endKey ? outstandingAt(ledger, endKey) : 0,
    }
  })
  perStudent.sort((a, b) => a.student.name.localeCompare(b.student.name))

  yearSessions.forEach((s) => {
    const m = months.find((x) => x.key === s.date.slice(0, 7))
    if (m) {
      m.sessions += 1
      if (s.attendance === 'Attended') m.attended += 1
    }
  })

  const sum = (fn) => perStudent.reduce((n, r) => n + fn(r), 0)
  return {
    startYear,
    keys,
    endKey,
    months,
    perStudent,
    yearSessions,
    paymentsInYear: payments
      .filter((p) => ids.has(p.studentId) && keys.includes(p.period))
      .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)),
    byId: Object.fromEntries(enrolled.map((s) => [s.id, s])),
    courses: COURSES.map((c) => ({ course: c, count: enrolled.filter((s) => s.course === c).length })),
    totals: {
      enrolled: enrolled.length,
      active: enrolled.filter((s) => s.status === 'Active').length,
      inactive: enrolled.filter((s) => s.status !== 'Active').length,
      newStudents: enrolled.filter((s) => keys.includes(s.joiningDate.slice(0, 7))).length,
      stats: sessionStats(yearSessions),
      expected: sum((r) => r.expected),
      collected: sum((r) => r.received),
      outstanding: sum((r) => r.outstanding),
    },
  }
}

// ---------- individual student report ----------
export function studentReport({ student, sessions, payments }) {
  const ledger = buildLedger(student, sessions, payments)
  const mySessions = sessions.filter((s) => s.studentId === student.id).sort(compareSessions)
  const myPayments = payments
    .filter((p) => p.studentId === student.id)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
  return {
    student,
    ledger,
    sessions: mySessions,
    payments: myPayments,
    stats: sessionStats(mySessions),
    expected: ledger.reduce((n, r) => n + r.expected, 0),
    received: ledger.reduce((n, r) => n + r.paid, 0),
    outstanding: outstandingAt(ledger),
  }
}