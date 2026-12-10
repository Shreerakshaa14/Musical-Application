import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import { useStudents } from '../../context/StudentsContext'
import { COURSES } from '../../data/courses'
import { cardClass, inputClass } from '../../components/formStyles'

const EMPTY = {
  name: '', phone: '', email: '', joiningDate: '', course: '',
  classesPerWeek: 1, feeType: 'monthly', fee: '', loginEmail: '', status: 'Active',
}

function Field({ label, error, hint, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-label text-label-lg text-light-on-surface">{label}</span>
      {children}
      {hint && !error && <span className="font-body text-body-sm text-light-on-surface-variant">{hint}</span>}
      {error && <span role="alert" className="font-body text-body-sm text-error">{error}</span>}
    </label>
  )
}

export default function StudentForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const { getStudent, addStudent, updateStudent } = useStudents()
  const existing = editing ? getStudent(id) : null

  const [form, setForm] = useState(existing ? { ...EMPTY, ...existing } : EMPTY)
  const [errors, setErrors] = useState({})

  if (editing && !existing) {
    return (
      <div className="max-w-[800px] mx-auto text-center">
        <p className="font-body text-body-lg">Student not found.</p>
        <Link to="/admin/students" className="text-light-primary underline">Back to students</Link>
      </div>
    )
  }

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Student name is required.'
    if (!/^[0-9+\s-]{10,15}$/.test(form.phone.trim())) e.phone = 'Enter a valid contact number (10 digits).'
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address.'
    if (!form.joiningDate) e.joiningDate = 'Joining date is required.'
    if (!form.course) e.course = 'Please choose a course.'
    if (!(Number(form.fee) > 0)) e.fee = 'Enter a fee amount greater than 0.'
    if (form.loginEmail.trim() && !/^\S+@\S+\.\S+$/.test(form.loginEmail.trim())) e.loginEmail = 'Enter a valid email address.'
    return e
  }

  const handleSubmit = (ev) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return

    const data = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      loginEmail: form.loginEmail.trim(),
      classesPerWeek: Number(form.classesPerWeek),
      fee: Number(form.fee),
    }
    if (editing) {
      updateStudent(id, data)
      navigate('/admin/students', { state: { message: `${data.name} was updated.` } })
    } else {
      const saved = addStudent(data)
      navigate('/admin/students', { state: { message: `${saved.name} was added as ${saved.id}.` } })
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-[800px] mx-auto flex flex-col gap-6">
      <div>
        <Link to="/admin/students" className="inline-flex items-center gap-1 font-body text-body-md text-light-primary hover:underline">
          <Icon name="arrow_back" size={18} /> Students
        </Link>
        <h1 className="font-headline text-headline-lg text-light-on-surface mt-2">
          {editing ? 'Edit student' : 'Add student'}
        </h1>
      </div>

      {/* Personal */}
      <section className={`${cardClass} p-6 grid gap-5 md:grid-cols-2`}>
        <h2 className="font-headline text-headline-md md:col-span-2">Personal details</h2>
        <div className="md:col-span-2">
          <Field label="Student name" error={errors.name}>
            <input value={form.name} onChange={set('name')} className={inputClass} placeholder="Full name" />
          </Field>
        </div>
        <Field label="Contact number" error={errors.phone}>
          <input value={form.phone} onChange={set('phone')} className={inputClass} inputMode="tel" placeholder="10-digit mobile number" />
        </Field>
        <Field label="Email (optional)" error={errors.email}>
          <input value={form.email} onChange={set('email')} className={inputClass} type="email" placeholder="name@example.com" />
        </Field>
      </section>

      {/* Enrolment */}
      <section className={`${cardClass} p-6 grid gap-5 md:grid-cols-2`}>
        <h2 className="font-headline text-headline-md md:col-span-2">Enrolment</h2>
        <Field label="Student ID" hint={editing ? undefined : 'Generated automatically when you save.'}>
          <input value={editing ? existing.id : 'Auto-generated'} readOnly className={`${inputClass} bg-neutral-container text-light-on-surface-variant`} />
        </Field>
        <Field label="Joining date" error={errors.joiningDate}>
          <input type="date" value={form.joiningDate} onChange={set('joiningDate')} className={inputClass} />
        </Field>
        <Field label="Course" error={errors.course}>
          <select value={form.course} onChange={set('course')} className={inputClass}>
            <option value="">Select a course</option>
            {COURSES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Classes per week">
          <select value={form.classesPerWeek} onChange={set('classesPerWeek')} className={inputClass}>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </Field>

        <fieldset className="flex flex-col gap-2">
          <legend className="font-label text-label-lg text-light-on-surface mb-2">Fee type</legend>
          <div className="flex rounded border border-light-outline-variant overflow-hidden">
            {[['monthly', 'Monthly'], ['per-class', 'Per-class']].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={form.feeType === value}
                onClick={() => setForm((f) => ({ ...f, feeType: value }))}
                className={`flex-1 py-3 font-label text-label-lg ${
                  form.feeType === value ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface text-light-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <Field label={form.feeType === 'monthly' ? 'Fee per month (₹)' : 'Fee per class (₹)'} error={errors.fee}>
          <input type="number" min="0" value={form.fee} onChange={set('fee')} className={inputClass} placeholder="e.g. 1500" />
        </Field>
      </section>

      {/* Account */}
      <section className={`${cardClass} p-6 grid gap-5 md:grid-cols-2`}>
        <h2 className="font-headline text-headline-md md:col-span-2">Account</h2>
        <Field label="Student login email (optional)" error={errors.loginEmail} hint="Login passwords will be created once the back end is added.">
          <input type="email" value={form.loginEmail} onChange={set('loginEmail')} className={inputClass} placeholder="name@example.com" />
        </Field>
        <Field label="Account status">
          <select value={form.status} onChange={set('status')} className={inputClass}>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </Field>
      </section>

      <div className="flex justify-end gap-3">
        <Link to="/admin/students" className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface">
          Cancel
        </Link>
        <button type="submit" className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">
          Save student
        </button>
      </div>
    </form>
  )
}