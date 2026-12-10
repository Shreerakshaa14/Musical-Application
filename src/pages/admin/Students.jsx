import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from '../../components/Icon'
import Badge from '../../components/Badge'
import { useStudents } from '../../context/StudentsContext'
import { COURSES } from '../../data/courses'
import { feeLabel, formatDate, rupees } from '../../utils/format'
import { cardClass, inputClass } from '../../components/formStyles'
import { useFees } from '../../context/useFees'

const PAGE_SIZE = 8

export default function Students() {
  const { students, setStatus } = useStudents()
    const { outstandingFor } = useFees()
  const location = useLocation()
  const message = location.state?.message

  const [search, setSearch] = useState('')
  const [course, setCourse] = useState('')
  const [status, setStatusFilter] = useState('')
  const [feeType, setFeeType] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return students.filter(
      (s) =>
        (!q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)) &&
        (!course || s.course === course) &&
        (!status || s.status === status) &&
        (!feeType || s.feeType === feeType)
    )
  }, [students, search, course, status, feeType])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const toggleStatus = (s) => {
    const next = s.status === 'Active' ? 'Inactive' : 'Active'
    const ok = window.confirm(
      next === 'Inactive'
        ? `Deactivate ${s.name}? Their history is kept, and they can be activated again later.`
        : `Activate ${s.name} again?`
    )
    if (ok) setStatus(s.id, next)
  }

  const onFilter = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  const statusBadge = (s) => <Badge tone={s.status === 'Active' ? 'green' : 'grey'}>{s.status}</Badge>
    const balance = (s) => {
    const due = outstandingFor(s.id)
    return due > 0
      ? <span className="text-error font-label text-label-lg">{rupees(due)}</span>
      : <span className="text-light-on-surface-variant">₹0</span>
  }
  return (
    <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Students</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">{students.length} students in total</p>
        </div>
        <Link
          to="/admin/students/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
        >
          <Icon name="person_add" size={20} />
          Add student
        </Link>
      </div>

      {message && (
        <div role="status" className="flex items-center gap-2 rounded bg-success-container text-success px-4 py-3 font-body text-body-md">
          <Icon name="check_circle" size={20} />
          {message}
        </div>
      )}

      {/* Search and filters */}
      <div className={`${cardClass} p-4 grid gap-3 md:grid-cols-4`}>
        <div className="relative md:col-span-1">
          <Icon name="search" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
          <input
            value={search}
            onChange={onFilter(setSearch)}
            placeholder="Search name or ID"
            aria-label="Search students"
            className={`${inputClass} pl-10`}
          />
        </div>
        <select value={course} onChange={onFilter(setCourse)} aria-label="Filter by course" className={inputClass}>
          <option value="">All courses</option>
          {COURSES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={status} onChange={onFilter(setStatusFilter)} aria-label="Filter by status" className={inputClass}>
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>
        <select value={feeType} onChange={onFilter(setFeeType)} aria-label="Filter by fee type" className={inputClass}>
          <option value="">All fee types</option>
          <option value="monthly">Monthly</option>
          <option value="per-class">Per-class</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className={`${cardClass} p-10 text-center`}>
          <Icon name="group_off" size={40} className="text-gold" />
          <p className="font-body text-body-lg text-light-on-surface-variant mt-3">
            No students match your search.
          </p>
        </div>
      ) : (
        <>
          {/* Table (desktop) */}
          <div className={`${cardClass} hidden md:block overflow-x-auto`}>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant uppercase tracking-wide">
                  {['ID', 'Name', 'Course', 'Classes/week', 'Fee', 'Joined', 'Outstanding', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id} className="border-b border-light-outline-variant last:border-0 hover:bg-light-background font-body text-body-md">
                    <td className="px-4 py-3 whitespace-nowrap">{s.id}</td>
                    <td className="px-4 py-3 font-title text-title-sm">
                      <Link to={`/admin/students/${s.id}`} className="text-light-primary hover:underline">{s.name}</Link>
                    </td>
                    <td className="px-4 py-3">{s.course}</td>
                    <td className="px-4 py-3 text-center">{s.classesPerWeek}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{feeLabel(s)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(s.joiningDate)}</td>
                    <td className="px-4 py-3">{balance(s)}</td>
                    <td className="px-4 py-3">{statusBadge(s)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link to={`/admin/students/${s.id}`} aria-label={`View ${s.name}`} className="p-2 rounded text-light-primary hover:bg-light-primary-container"><Icon name="visibility" size={20} /></Link>
                        <Link to={`/admin/students/${s.id}/edit`} aria-label={`Edit ${s.name}`} className="p-2 rounded text-light-primary hover:bg-light-primary-container"><Icon name="edit" size={20} /></Link>
                        <button onClick={() => toggleStatus(s)} aria-label={`${s.status === 'Active' ? 'Deactivate' : 'Activate'} ${s.name}`} className="p-2 rounded text-light-on-surface-variant hover:bg-neutral-container">
                          <Icon name={s.status === 'Active' ? 'block' : 'check_circle'} size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards (phones) */}
          <div className="md:hidden flex flex-col gap-3">
            {rows.map((s) => (
              <div key={s.id} className={`${cardClass} p-4 flex flex-col gap-3`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to={`/admin/students/${s.id}`} className="font-title text-title-md text-light-primary">{s.name}</Link>
                    <div className="font-body text-body-sm text-light-on-surface-variant">{s.id} · {s.course}</div>
                  </div>
                  {statusBadge(s)}
                </div>
                <div className="flex items-center justify-between font-body text-body-md">
                  <span>{feeLabel(s)}</span>
                  <span>Due: {balance(s)}</span>
                </div>
                <div className="flex gap-2">
                  <Link to={`/admin/students/${s.id}`} className="flex-1 text-center py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-primary">View</Link>
                  <Link to={`/admin/students/${s.id}/edit`} className="flex-1 text-center py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-primary">Edit</Link>
                  <button onClick={() => toggleStatus(s)} className="flex-1 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface-variant">
                    {s.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between font-body text-body-md">
              <span className="text-light-on-surface-variant">Page {current} of {pages}</span>
              <div className="flex gap-2">
                <button disabled={current === 1} onClick={() => setPage(current - 1)} className="px-4 py-2 rounded border border-light-outline-variant disabled:opacity-40">Previous</button>
                <button disabled={current === pages} onClick={() => setPage(current + 1)} className="px-4 py-2 rounded border border-light-outline-variant disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}