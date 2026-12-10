import { createContext, useContext, useEffect, useState } from 'react'

const KEY = 'bmc_students'

// Sample data so the screens are not empty. Replaced by the database later.
const SEED = [
  { id: 'BMC-001', name: 'Ananya Rao', phone: '9840012345', email: 'ananya@example.com', joiningDate: '2026-11-03', course: 'Carnatic Classical', classesPerWeek: 2, feeType: 'monthly', fee: 1500, loginEmail: 'ananya@example.com', status: 'Active', balance: 0 },
  { id: 'BMC-002', name: 'Rohan Iyer', phone: '9841122334', email: '', joiningDate: '2026-11-10', course: 'Sugama Sangeetha', classesPerWeek: 1, feeType: 'per-class', fee: 400, loginEmail: '', status: 'Active', balance: 800 },
  { id: 'BMC-003', name: 'Meera Krishnan', phone: '9843344556', email: 'meera@example.com', joiningDate: '2026-12-01', course: 'Bhakthi Geethe', classesPerWeek: 1, feeType: 'monthly', fee: 1000, loginEmail: 'meera@example.com', status: 'Active', balance: 1000 },
  { id: 'BMC-004', name: 'Karthik Subramanian', phone: '9845566778', email: '', joiningDate: '2026-11-15', course: 'Carnatic Classical', classesPerWeek: 2, feeType: 'monthly', fee: 1800, loginEmail: '', status: 'Active', balance: 0 },
  { id: 'BMC-005', name: 'Divya Nair', phone: '9847788990', email: 'divya@example.com', joiningDate: '2026-11-20', course: 'Sugama Sangeetha', classesPerWeek: 1, feeType: 'monthly', fee: 1200, loginEmail: '', status: 'Inactive', balance: 0 },
]

const StudentsContext = createContext(null)

export function StudentsProvider({ children }) {
  const [students, setStudents] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY))
      return Array.isArray(saved) ? saved : SEED
    } catch {
      return SEED
    }
  })

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(students))
  }, [students])

  const nextId = () => {
    const n = students.reduce((max, s) => Math.max(max, parseInt(s.id.split('-')[1], 10) || 0), 0) + 1
    return `BMC-${String(n).padStart(3, '0')}`
  }

  const addStudent = (data) => {
    const student = { ...data, id: nextId(), balance: 0 }
    setStudents((prev) => [...prev, student])
    return student
  }

  const updateStudent = (id, data) =>
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)))

  const setStatus = (id, status) => updateStudent(id, { status })

  const getStudent = (id) => students.find((s) => s.id === id)

  return (
    <StudentsContext.Provider value={{ students, addStudent, updateStudent, setStatus, getStudent }}>
      {children}
    </StudentsContext.Provider>
  )
}

export const useStudents = () => useContext(StudentsContext)