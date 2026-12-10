import { useRef, useState } from 'react'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { useStudents } from '../../context/StudentsContext'
import { useSessions } from '../../context/SessionsContext'
import { usePayments } from '../../context/PaymentsContext'
import { todayISO, formatDate } from '../../utils/format'
import { cardClass, inputClass } from '../../components/formStyles'

const KEYS = { students: 'bmc_students', sessions: 'bmc_sessions', payments: 'bmc_payments' }

const isBackup = (b) =>
  b && b.app === 'banavari-music-class' && Array.isArray(b.students) && Array.isArray(b.sessions) && Array.isArray(b.payments)

export default function Settings() {
  const { students } = useStudents()
  const { sessions } = useSessions()
  const { payments } = usePayments()
  const fileRef = useRef(null)

  const [dialog, setDialog] = useState(null) // { type: 'restore' | 'fresh' | 'sample', backup? }
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const closeDialog = () => {
    setDialog(null)
    setTyped('')
  }

  const writeAndReload = (data) => {
    try {
      Object.entries(KEYS).forEach(([name, key]) => {
        if (data) localStorage.setItem(key, JSON.stringify(data[name]))
        else localStorage.removeItem(key)
      })
      window.location.reload()
    } catch {
      setError('Your browser would not let the app save this. Please try again.')
      closeDialog()
    }
  }

  const downloadBackup = () => {
    setError('')
    const backup = {
      app: 'banavari-music-class',
      version: 1,
      exportedAt: new Date().toISOString(),
      students,
      sessions,
      payments,
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Banavari_Backup_${todayISO()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage(`Backup downloaded: ${students.length} students, ${sessions.length} classes, ${payments.length} payments.`)
  }

  const pickFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setMessage('')
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const backup = JSON.parse(reader.result)
        if (!isBackup(backup)) throw new Error('not a backup')
        setDialog({ type: 'restore', backup })
      } catch {
        setError('That file is not a Banavari backup. Choose a file that was downloaded from this screen.')
      }
    }
    reader.onerror = () => setError('The file could not be read.')
    reader.readAsText(file)
  }

  const counts = [
    ['Students', students.length],
    ['Classes', sessions.length],
    ['Payments', payments.length],
  ]

  return (
    <div className="max-w-[800px] mx-auto flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">Settings</h1>
        <p className="font-body text-body-md text-light-on-surface-variant">Your data, backups and a fresh start</p>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded bg-error-container text-error px-4 py-3 font-body text-body-md">
          <Icon name="error" size={20} /> <span>{error}</span>
        </div>
      )}
      {message && (
        <div role="status" className="flex items-start gap-2 rounded bg-success-container text-success px-4 py-3 font-body text-body-md">
          <Icon name="check_circle" size={20} /> <span>{message}</span>
        </div>
      )}

      <section className={`${cardClass} p-6 flex flex-col gap-4`}>
        <h2 className="font-headline text-headline-md">Where your data is kept</h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Everything you enter is saved <strong>on this device only</strong>, in this browser or installed app. It is not sent anywhere,
          and other devices cannot see it. If you clear the browser's data, delete the app or change phones, the data is lost,
          so download a backup regularly.
        </p>
        <dl className="grid grid-cols-3 gap-4">
          {counts.map(([k, v]) => (
            <div key={k}>
              <dd className="font-headline text-headline-md text-light-on-surface">{v}</dd>
              <dt className="font-body text-body-sm text-light-on-surface-variant">{k}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${cardClass} p-6 flex flex-col gap-4`}>
        <h2 className="font-headline text-headline-md">Backup and restore</h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={downloadBackup} className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90">
            <Icon name="download" size={20} /> Download backup
          </button>
          <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-light-primary">
            <Icon name="upload_file" size={20} /> Restore from backup
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={pickFile} className="hidden" aria-label="Choose a backup file" />
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Keep the backup file somewhere safe, for example in your email or cloud drive. You can also use it to move your data to another phone.
        </p>
      </section>

      <section className={`${cardClass} p-6 flex flex-col gap-4`}>
        <h2 className="font-headline text-headline-md">Start fresh</h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          The app comes with sample students, classes and payments. Clear them before you enter your real data.
        </p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setDialog({ type: 'fresh' })} className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-error text-error font-label text-label-lg">
            <Icon name="delete_sweep" size={20} /> Clear all data
          </button>
          <button onClick={() => setDialog({ type: 'sample' })} className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface">
            <Icon name="science" size={20} /> Load sample data
          </button>
        </div>
      </section>

      {dialog?.type === 'restore' && (
        <Modal title="Restore this backup?" onClose={closeDialog}>
          <p className="font-body text-body-md text-light-on-surface">
            Backup from {formatDate(dialog.backup.exportedAt?.slice(0, 10))}: {dialog.backup.students.length} students,{' '}
            {dialog.backup.sessions.length} classes, {dialog.backup.payments.length} payments.
          </p>
          <p className="font-body text-body-sm text-error mt-3">This replaces everything currently in the app.</p>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={closeDialog} className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg">Cancel</button>
            <button onClick={() => writeAndReload(dialog.backup)} className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg">Restore</button>
          </div>
        </Modal>
      )}

      {dialog?.type === 'fresh' && (
        <Modal title="Clear all data?" onClose={closeDialog}>
          <p className="font-body text-body-md text-light-on-surface">
            This deletes all {students.length} students, {sessions.length} classes and {payments.length} payments from this device.
            Download a backup first if you might need them.
          </p>
          <label className="flex flex-col gap-2 mt-4">
            <span className="font-label text-label-lg">Type DELETE to confirm</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} className={inputClass} autoComplete="off" />
          </label>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={closeDialog} className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg">Cancel</button>
            <button
              disabled={typed.trim() !== 'DELETE'}
              onClick={() => writeAndReload({ students: [], sessions: [], payments: [] })}
              className="px-5 py-2.5 rounded bg-error text-white font-label text-label-lg disabled:opacity-40"
            >
              Clear all data
            </button>
          </div>
        </Modal>
      )}

      {dialog?.type === 'sample' && (
        <Modal title="Load the sample data?" onClose={closeDialog}>
          <p className="font-body text-body-md text-light-on-surface">
            This replaces everything in the app with the demo students, classes and payments.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={closeDialog} className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg">Cancel</button>
            <button onClick={() => writeAndReload(null)} className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg">Load sample data</button>
          </div>
        </Modal>
      )}
    </div>
  )
}