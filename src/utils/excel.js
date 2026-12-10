import { monthLabel } from './fees'
import { yearLabel } from './reports'
import { durationMins, formatDate, todayISO } from './format'

const FONT = 'Arial'
const MAROON = 'FF7A2E1D'
const TINT = 'FFF1E6DA'
const GREY = 'FF6E5A55'
const RUPEE = '"₹"#,##0;-"₹"#,##0'
const DATEFMT = 'dd-mmm-yyyy'
const thin = { style: 'thin', color: { argb: 'FFC9B8A8' } }
const BORDER = { top: thin, left: thin, bottom: thin, right: thin }

// Dates are written as real Excel dates (UTC midnight so they never shift a day)
const toDate = (iso) => (iso ? new Date(`${iso}T00:00:00Z`) : null)

export async function loadExcelJS() {
  const mod = await import('exceljs')
  return mod.default ?? mod
}

export async function downloadWorkbook(wb, filename) {
  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const safeName = (s) => s.trim().replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '')

export function reportFileName(type, { studentName, monthKey } = {}) {
  if (type === 'annual') return 'Banavari_Music_Class_Annual_Report.xlsx'
  if (type === 'monthly') return `Banavari_Music_Class_Monthly_Report_${monthKey ? monthLabel(monthKey).replace(' ', '-') : 'Month'}.xlsx`
  return `${(studentName && safeName(studentName)) || 'Student'}_Report.xlsx`
}

// ---------- low-level helpers ----------
function newWorkbook(ExcelJS) {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Banavari Music Class'
  wb.created = new Date()
  return wb
}

function newSheet(wb, name, freezeRow = 0) {
  return wb.addWorksheet(name, {
    views: [{ state: freezeRow ? 'frozen' : 'normal', ySplit: freezeRow, showGridLines: false }],
  })
}

function setCell(c, type, v) {
  c.font = { name: FONT, size: 10 }
  if (type === 'date') {
    c.value = toDate(v)
    c.numFmt = DATEFMT
    c.alignment = { horizontal: 'left' }
  } else if (type === 'money') {
    c.value = v === '' || v == null ? null : Number(v) || 0
    c.numFmt = RUPEE
  } else if (type === 'int') {
    c.value = v === '' || v == null ? null : Number(v) || 0
    c.numFmt = '0'
  } else if (type === 'pct') {
    if (v == null || v === '') {
      c.value = '—'
      c.alignment = { horizontal: 'right' }
    } else {
      c.value = v / 100
      c.numFmt = '0%'
    }
  } else {
    c.value = v === undefined || v === null ? '' : v
  }
}

function addTitle(ws, title, lines = []) {
  const t = ws.getCell('A1')
  t.value = title
  t.font = { name: FONT, size: 16, bold: true, color: { argb: MAROON } }
  let r = 2
  lines.forEach((line) => {
    const c = ws.getCell(r, 1)
    c.value = line
    c.font = { name: FONT, size: 10, italic: true, color: { argb: GREY } }
    r += 1
  })
  return r + 1
}

function addKeyValues(ws, startRow, pairs) {
  let r = startRow
  pairs.forEach(([label, value, type = 'text']) => {
    const a = ws.getCell(r, 1)
    a.value = label
    a.font = { name: FONT, size: 10, bold: true }
    a.border = BORDER
    a.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TINT } }
    const b = ws.getCell(r, 2)
    setCell(b, type, value)
    b.alignment = { horizontal: 'left' }
    b.border = BORDER
    r += 1
  })
  ws.getColumn(1).width = Math.max(ws.getColumn(1).width || 0, 34)
  ws.getColumn(2).width = Math.max(ws.getColumn(2).width || 0, 22)
  return r + 1
}

// columns: [{ header, key, width, type, sum }]; returns the next free row
function addTable(ws, startRow, columns, rows, { totals } = {}) {
  const head = ws.getRow(startRow)
  columns.forEach((col, i) => {
    const c = head.getCell(i + 1)
    c.value = col.header
    c.font = { name: FONT, size: 10, bold: true, color: { argb: 'FFFFFFFF' } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: MAROON } }
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
    c.border = BORDER
    const column = ws.getColumn(i + 1)
    column.width = Math.max(column.width || 0, col.width || 14)
  })
  head.height = 30

  rows.forEach((row, ri) => {
    const r = ws.getRow(startRow + 1 + ri)
    columns.forEach((col, i) => {
      const c = r.getCell(i + 1)
      setCell(c, col.type, row[col.key])
      c.border = BORDER
    })
  })

  let last = startRow + rows.length
  if (totals) {
    const r = ws.getRow(last + 1)
    columns.forEach((col, i) => {
      const c = r.getCell(i + 1)
      if (i === 0) {
        c.value = 'Total'
      } else if (col.sum && rows.length) {
        const letter = ws.getColumn(i + 1).letter
        const result = rows.reduce((n, x) => n + (Number(x[col.key]) || 0), 0)
        c.value = { formula: `SUM(${letter}${startRow + 1}:${letter}${last})`, result }
        c.numFmt = col.type === 'money' ? RUPEE : '0'
      } else if (totals[col.key] !== undefined) {
        setCell(c, col.type, totals[col.key])
      }
      c.font = { name: FONT, size: 10, bold: true }
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TINT } }
      c.border = BORDER
    })
    last += 1
  }
  return last + 2
}

const inRange = (iso, from, to) => (!from || iso >= from) && (!to || iso <= to)
const rangeLine = (from, to) =>
  from || to ? [`Detail sheets limited to dates: ${from ? formatDate(from) : 'start'} to ${to ? formatDate(to) : 'today'}`] : []

const SESSION_COLUMNS = (withStudent) => [
  { header: 'Session ID', key: 'id', width: 12 },
  ...(withStudent
    ? [{ header: 'Student ID', key: 'studentId', width: 12 }, { header: 'Student', key: 'student', width: 24 }, { header: 'Course', key: 'course', width: 22 }]
    : []),
  { header: 'Date', key: 'date', width: 14, type: 'date' },
  { header: 'Start', key: 'start', width: 10 },
  { header: 'End', key: 'end', width: 10 },
  { header: 'Duration (min)', key: 'minutes', width: 12, type: 'int' },
  { header: 'Status', key: 'status', width: 14 },
  { header: 'Attendance', key: 'attendance', width: 12 },
  { header: 'Makeup for session', key: 'linkedTo', width: 16 },
  { header: 'Remarks', key: 'remarks', width: 30 },
]

const sessionRow = (s, student) => ({
  id: s.id, studentId: s.studentId, student: student?.name ?? '', course: student?.course ?? '',
  date: s.date, start: s.start, end: s.end, minutes: durationMins(s.start, s.end),
  status: s.status, attendance: s.attendance || '', linkedTo: s.linkedTo || '', remarks: s.remarks || '',
})

const PAYMENT_COLUMNS = (withStudent) => [
  { header: 'Payment ID', key: 'id', width: 12 },
  ...(withStudent ? [{ header: 'Student ID', key: 'studentId', width: 12 }, { header: 'Student', key: 'student', width: 24 }] : []),
  { header: 'Fee period', key: 'period', width: 12 },
  { header: 'Amount', key: 'amount', width: 14, type: 'money', sum: true },
  { header: 'Date paid', key: 'date', width: 14, type: 'date' },
  { header: 'Mode', key: 'mode', width: 14 },
  { header: 'Reference', key: 'ref', width: 18 },
  { header: 'Remarks', key: 'remarks', width: 26 },
  { header: 'Corrected', key: 'corrected', width: 11 },
]

const paymentRow = (p, student) => ({
  id: p.id, studentId: p.studentId, student: student?.name ?? '', period: monthLabel(p.period),
  amount: p.amount, date: p.date, mode: p.mode, ref: p.ref || '', remarks: p.remarks || '',
  corrected: p.history?.length ? 'Yes' : 'No',
})

const attendanceLines = (st) => [
  ['Total classes', st.total, 'int'],
  ['Classes attended', st.attended, 'int'],
  ['Absent', st.absent, 'int'],
  ['Cancelled', st.cancelled, 'int'],
  ['Rescheduled', st.rescheduled, 'int'],
  ['Upcoming (scheduled)', st.scheduled, 'int'],
  ['Attendance %', st.pct, 'pct'],
]

// ---------- Monthly report ----------
export function buildMonthlyWorkbook(ExcelJS, report, { course } = {}) {
  const wb = newWorkbook(ExcelJS)
  const t = report.totals

  const summary = newSheet(wb, 'Summary')
  const r = addTitle(summary, 'Banavari Music Class: Monthly report', [
    `Month: ${monthLabel(report.key)}`,
    `Course: ${course || 'All courses'}`,
    `Generated: ${formatDate(todayISO())}`,
  ])
  addKeyValues(summary, r, [
    ...attendanceLines(t.stats),
    ['Fees expected this month', t.expected, 'money'],
    ['Carried forward from earlier', t.carried, 'money'],
    ['Fees collected', t.received, 'money'],
    ['Pending fees', t.pending, 'money'],
  ])

  const rows = report.rows.map(({ student, stats, fee }) => ({
    id: student.id, name: student.name, course: student.course,
    total: stats.total, attended: stats.attended, absent: stats.absent,
    cancelled: stats.cancelled, rescheduled: stats.rescheduled, pct: stats.pct,
    expected: fee.expected, carried: Math.max(0, fee.carried), received: fee.paid,
    pending: Math.max(0, fee.pending), status: fee.status,
  }))
  const headerRow = 5
  const sheet = newSheet(wb, 'Student-wise', headerRow)
  addTitle(sheet, `Student-wise: ${monthLabel(report.key)}`, [`Course: ${course || 'All courses'}`, `Generated: ${formatDate(todayISO())}`])
  addTable(sheet, headerRow, [
    { header: 'Student ID', key: 'id', width: 12 },
    { header: 'Student', key: 'name', width: 24 },
    { header: 'Course', key: 'course', width: 22 },
    { header: 'Classes', key: 'total', width: 10, type: 'int', sum: true },
    { header: 'Attended', key: 'attended', width: 10, type: 'int', sum: true },
    { header: 'Absent', key: 'absent', width: 10, type: 'int', sum: true },
    { header: 'Cancelled', key: 'cancelled', width: 10, type: 'int', sum: true },
    { header: 'Rescheduled', key: 'rescheduled', width: 12, type: 'int', sum: true },
    { header: 'Attendance %', key: 'pct', width: 12, type: 'pct' },
    { header: 'Expected', key: 'expected', width: 12, type: 'money', sum: true },
    { header: 'Carried forward', key: 'carried', width: 14, type: 'money', sum: true },
    { header: 'Received', key: 'received', width: 12, type: 'money', sum: true },
    { header: 'Pending', key: 'pending', width: 12, type: 'money', sum: true },
    { header: 'Fee status', key: 'status', width: 12 },
  ], rows, { totals: { pct: t.stats.pct } })
  return wb
}

// ---------- Academy annual report ----------
export function buildAnnualWorkbook(ExcelJS, report, { course, from, to } = {}) {
  const wb = newWorkbook(ExcelJS)
  const t = report.totals
  const upTo = report.endKey && report.endKey !== report.keys[report.keys.length - 1]
    ? [`Fee figures cover the months up to ${monthLabel(report.endKey)}`] : []

  const summary = newSheet(wb, 'Summary')
  let r = addTitle(summary, 'Banavari Music Class: Annual report', [
    `Academic year: ${yearLabel(report.startYear)}`,
    `Course: ${course || 'All courses'}`,
    `Generated: ${formatDate(todayISO())}`,
    ...upTo,
    ...rangeLine(from, to),
  ])
  r = addKeyValues(summary, r, [
    ['Students enrolled', t.enrolled, 'int'],
    ['Active (now)', t.active, 'int'],
    ['Inactive (now)', t.inactive, 'int'],
    ['Joined this year', t.newStudents, 'int'],
    ...attendanceLines(t.stats),
    ['Fees expected', t.expected, 'money'],
    ['Fees collected', t.collected, 'money'],
    ['Outstanding', t.outstanding, 'money'],
  ])
  addTable(summary, r, [
    { header: 'Course', key: 'course', width: 34 },
    { header: 'Students', key: 'count', width: 22, type: 'int', sum: true },
  ], report.courses, { totals: {} })

  const monthly = newSheet(wb, 'Monthly Summary', 1)
  addTable(monthly, 1, [
    { header: 'Month', key: 'label', width: 14 },
    { header: 'Classes', key: 'sessions', width: 10, type: 'int', sum: true },
    { header: 'Attended', key: 'attended', width: 10, type: 'int', sum: true },
    { header: 'Fees expected', key: 'expected', width: 14, type: 'money', sum: true },
    { header: 'Fees collected', key: 'collected', width: 14, type: 'money', sum: true },
  ], report.months.map((m) => ({ ...m, expected: m.future ? '' : m.expected, collected: m.future ? '' : m.collected })), { totals: {} })

  const students = newSheet(wb, 'Students', 1)
  addTable(students, 1, [
    { header: 'Student ID', key: 'id', width: 12 },
    { header: 'Student', key: 'name', width: 24 },
    { header: 'Course', key: 'course', width: 22 },
    { header: 'Fee type', key: 'feeType', width: 11 },
    { header: 'Fee', key: 'fee', width: 10, type: 'money' },
    { header: 'Classes / week', key: 'perWeek', width: 12, type: 'int' },
    { header: 'Joined', key: 'joined', width: 14, type: 'date' },
    { header: 'Status', key: 'status', width: 10 },
    { header: 'Classes', key: 'total', width: 10, type: 'int', sum: true },
    { header: 'Attended', key: 'attended', width: 10, type: 'int', sum: true },
    { header: 'Absent', key: 'absent', width: 10, type: 'int', sum: true },
    { header: 'Cancelled', key: 'cancelled', width: 10, type: 'int', sum: true },
    { header: 'Attendance %', key: 'pct', width: 12, type: 'pct' },
    { header: 'Fees expected', key: 'expected', width: 14, type: 'money', sum: true },
    { header: 'Fees received', key: 'received', width: 14, type: 'money', sum: true },
    { header: 'Outstanding', key: 'outstanding', width: 13, type: 'money', sum: true },
  ], report.perStudent.map(({ student: s, stats, expected, received, outstanding }) => ({
    id: s.id, name: s.name, course: s.course, feeType: s.feeType === 'monthly' ? 'Monthly' : 'Per-class',
    fee: s.fee, perWeek: s.classesPerWeek, joined: s.joiningDate, status: s.status,
    total: stats.total, attended: stats.attended, absent: stats.absent, cancelled: stats.cancelled,
    pct: stats.pct, expected, received, outstanding,
  })), { totals: { pct: t.stats.pct } })

  const sessionRows = report.yearSessions.filter((s) => inRange(s.date, from, to)).map((s) => sessionRow(s, report.byId[s.studentId]))
  addTable(newSheet(wb, 'Class Sessions', 1), 1, SESSION_COLUMNS(true), sessionRows)

  const payRows = report.paymentsInYear
    .filter((p) => inRange(p.date, from, to))
    .map((p) => paymentRow(p, report.byId[p.studentId]))
  addTable(newSheet(wb, 'Payments', 1), 1, PAYMENT_COLUMNS(true), payRows, { totals: {} })
  return wb
}

// ---------- Individual student report ----------
export function buildStudentWorkbook(ExcelJS, report, { from, to } = {}) {
  const wb = newWorkbook(ExcelJS)
  const s = report.student

  const summary = newSheet(wb, 'Summary')
  const r = addTitle(summary, `${s.name}: student report`, [
    `Student ID: ${s.id}`,
    `Generated: ${formatDate(todayISO())}`,
    ...rangeLine(from, to),
  ])
  addKeyValues(summary, r, [
    ['Course', s.course],
    ['Status', s.status],
    ['Joined', s.joiningDate, 'date'],
    ['Classes per week', s.classesPerWeek, 'int'],
    ['Fee type', s.feeType === 'monthly' ? 'Monthly' : 'Per-class'],
    ['Fee', s.fee, 'money'],
    ['Contact number', s.phone],
    ['Email', s.email || ''],
    ...attendanceLines(report.stats),
    ['Total fees expected', report.expected, 'money'],
    ['Total fees received', report.received, 'money'],
    ['Outstanding', report.outstanding, 'money'],
  ])

  const sessionRows = report.sessions.filter((x) => inRange(x.date, from, to)).map((x) => sessionRow(x, s))
  addTable(newSheet(wb, 'Class History', 1), 1, SESSION_COLUMNS(false), sessionRows)

  addTable(newSheet(wb, 'Fee Ledger', 1), 1, [
    { header: 'Fee period', key: 'period', width: 14 },
    { header: 'Expected', key: 'expected', width: 12, type: 'money', sum: true },
    { header: 'Carried forward', key: 'carried', width: 15, type: 'money' },
    { header: 'Paid', key: 'paid', width: 12, type: 'money', sum: true },
    { header: 'Pending', key: 'pending', width: 12, type: 'money' },
    { header: 'Status', key: 'status', width: 12 },
  ], report.ledger.map((l) => ({ ...l, period: monthLabel(l.key) })), { totals: { pending: report.outstanding } })

  const payRows = report.payments.filter((p) => inRange(p.date, from, to)).map((p) => paymentRow(p, s))
  addTable(newSheet(wb, 'Payments', 1), 1, PAYMENT_COLUMNS(false), payRows, { totals: {} })
  return wb
}