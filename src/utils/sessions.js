export const STATUS_TONE = { Scheduled: 'blue', Completed: 'green', Cancelled: 'grey', Rescheduled: 'amber' }
export const ATT_TONE = { Attended: 'green', Absent: 'red' }

export const chipClass = {
  blue: 'bg-info-container text-info',
  green: 'bg-success-container text-success',
  grey: 'bg-neutral-container text-light-on-surface-variant',
  amber: 'bg-warning-container text-warning',
}

const toMinutes = (t) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

// Same student, same day, overlapping times (cancelled/rescheduled classes are ignored)
export function hasOverlap(sessions, { studentId, date, start, end, ignoreId }) {
  return sessions.some(
    (s) =>
      s.id !== ignoreId &&
      s.studentId === studentId &&
      s.date === date &&
      s.status !== 'Cancelled' &&
      s.status !== 'Rescheduled' &&
      toMinutes(start) < toMinutes(s.end) &&
      toMinutes(end) > toMinutes(s.start)
  )
}

export const compareSessions = (a, b) => (a.date + a.start).localeCompare(b.date + b.start)

// A makeup can be arranged for a class that was missed, cancelled or rescheduled,
// and only once.
export function canMakeup(s, sessions) {
  const missed = s.status === 'Scheduled' || s.status === 'Cancelled' || s.status === 'Rescheduled' || s.attendance === 'Absent'
  return missed && !sessions.some((x) => x.linkedTo === s.id)
}