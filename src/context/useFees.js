import { useStudents } from './StudentsContext'
import { useSessions } from './SessionsContext'
import { usePayments } from './PaymentsContext'
import { buildLedger, outstandingAt } from '../utils/fees'

export function useFees() {
  const { students } = useStudents()
  const { sessions } = useSessions()
  const { payments } = usePayments()

  const ledgerOf = (student, endKey) => buildLedger(student, sessions, payments, endKey)

  const outstandingFor = (studentId) => {
    const student = students.find((s) => s.id === studentId)
    return student ? outstandingAt(ledgerOf(student)) : 0
  }

  const totalOutstanding = students.reduce((n, s) => n + outstandingAt(ledgerOf(s)), 0)

  return { ledgerOf, outstandingFor, totalOutstanding }
}