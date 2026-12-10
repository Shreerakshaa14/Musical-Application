import { createContext, useContext, useEffect, useState } from 'react'

const KEY = 'bmc_sessions'

const mk = (n, studentId, date, start, end, status, attendance = '', remarks = '') => ({
  id: `S-${String(n).padStart(4, '0')}`, studentId, date, start, end, status, attendance, remarks, linkedTo: '',
})

// Sample data so the screens are not empty. Replaced by the database later.
const SEED = [
  mk(1, 'BMC-001', '2026-12-01', '17:00', '18:00', 'Completed', 'Attended'),
  mk(2, 'BMC-001', '2026-12-03', '17:00', '18:00', 'Completed', 'Attended'),
  mk(3, 'BMC-002', '2026-12-02', '18:00', '19:00', 'Completed', 'Absent'),
  mk(4, 'BMC-004', '2026-12-05', '10:00', '11:00', 'Completed', 'Attended'),
  mk(5, 'BMC-003', '2026-12-04', '16:30', '17:30', 'Cancelled', '', 'Teacher unavailable'),
  mk(6, 'BMC-001', '2026-12-08', '17:00', '18:00', 'Completed', 'Attended'),
  mk(7, 'BMC-001', '2026-12-09', '17:00', '18:00', 'Scheduled'),
  mk(8, 'BMC-002', '2026-12-09', '18:00', '19:00', 'Scheduled'),
  mk(9, 'BMC-001', '2026-12-10', '17:00', '18:00', 'Scheduled'),
  mk(10, 'BMC-002', '2026-12-10', '18:00', '19:00', 'Scheduled'),
  mk(11, 'BMC-003', '2026-12-11', '16:30', '17:30', 'Scheduled'),
  mk(12, 'BMC-004', '2026-12-12', '10:00', '11:00', 'Scheduled'),
]

const SessionsContext = createContext(null)

export function SessionsProvider({ children }) {
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY))
      return Array.isArray(saved) ? saved : SEED
    } catch {
      return SEED
    }
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(sessions))
  }, [sessions])

  const nextId = () => {
    const n = sessions.reduce((max, s) => Math.max(max, parseInt(s.id.split('-')[1], 10) || 0), 0) + 1
    return `S-${String(n).padStart(4, '0')}`
  }

  const addSession = (data) => {
    const session = { ...data, id: nextId(), status: 'Scheduled', attendance: '', linkedTo: data.linkedTo || '' }
    setSessions((prev) => [...prev, session])
    return session
  }

  const updateSession = (id, data) =>
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)))

  const cancelSession = (id, remarks) =>
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'Cancelled', attendance: '', remarks: remarks || s.remarks } : s))
    )

  // Creates a linked makeup class. The original stays in the history:
  // a still-scheduled original becomes "Rescheduled", a missed or cancelled one keeps its status.
  const createMakeup = (originalId, data) => {
    const makeup = { ...data, id: nextId(), status: 'Scheduled', attendance: '', linkedTo: originalId }
    setSessions((prev) => [
      ...prev.map((s) => (s.id === originalId && s.status === 'Scheduled' ? { ...s, status: 'Rescheduled' } : s)),
      makeup,
    ])
    return makeup
  }

  // marks = { sessionId: 'Attended' | 'Absent' | 'Cancelled' | 'Rescheduled' }
  const recordAttendance = (marks) =>
    setSessions((prev) =>
      prev.map((s) => {
        const m = marks[s.id]
        if (m === 'Attended') return { ...s, status: 'Completed', attendance: 'Attended' }
        if (m === 'Absent') return { ...s, status: 'Completed', attendance: 'Absent' }
        if (m === 'Cancelled') return { ...s, status: 'Cancelled', attendance: '' }
        if (m === 'Rescheduled') return { ...s, status: 'Rescheduled', attendance: '' }
        return s
      })
    )

  return (
    <SessionsContext.Provider value={{ sessions, addSession, updateSession, cancelSession, createMakeup, recordAttendance }}>
      {children}
    </SessionsContext.Provider>
  )
}

export const useSessions = () => useContext(SessionsContext)