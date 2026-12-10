import Icon from './Icon'
import { cardClass, inputClass } from './formStyles'

const TYPES = [
  { value: 'annual', label: 'Academy annual report', sheets: 'Summary, Monthly summary, Students, Class sessions, Payments' },
  { value: 'monthly', label: 'Monthly report', sheets: 'Summary, Student-wise' },
  { value: 'individual', label: 'Individual student report', sheets: 'Summary, Class history, Fee ledger, Payments' },
]

export default function ExportPanel({ type, onType, fields, from, to, onFrom, onTo, onExport, busy, error, message, fileName }) {
  const current = TYPES.find((t) => t.value === type)

  return (
    <aside className={`${cardClass} p-6 flex flex-col gap-5 lg:sticky lg:top-24`} aria-label="Export to Excel">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">Export to Excel</h2>
        <p className="font-body text-body-sm text-light-on-surface-variant mt-1">Download a report as an .xlsx file.</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-label text-label-lg text-light-on-surface mb-2">Report</legend>
        {TYPES.map((t) => (
          <label
            key={t.value}
            className={`flex items-start gap-3 rounded border p-3 cursor-pointer ${
              type === t.value ? 'border-light-primary bg-light-primary-container' : 'border-light-outline-variant'
            }`}
          >
            <input type="radio" name="report-type" value={t.value} checked={type === t.value} onChange={() => onType(t.value)} className="mt-1 accent-[#7A2E1D]" />
            <span className="font-body text-body-md text-light-on-surface">{t.label}</span>
          </label>
        ))}
        <p className="font-body text-body-sm text-light-on-surface-variant">Sheets: {current.sheets}</p>
      </fieldset>

      {fields.length > 0 && <div className="flex flex-col gap-4">{fields}</div>}

      {type !== 'monthly' && (
        <fieldset className="flex flex-col gap-2">
          <legend className="font-label text-label-lg text-light-on-surface mb-2">Date range (optional)</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant">
              From
              <input type="date" value={from} onChange={(e) => onFrom(e.target.value)} className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 font-body text-body-sm text-light-on-surface-variant">
              To
              <input type="date" value={to} onChange={(e) => onTo(e.target.value)} className={inputClass} />
            </label>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant">Limits the class and payment lists. The totals always cover the whole period.</p>
        </fieldset>
      )}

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

      <div>
        <button
          onClick={onExport}
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60"
        >
          <Icon name="download" size={20} />
          {busy ? 'Preparing file…' : 'Download Excel'}
        </button>
        <p className="font-body text-body-sm text-light-on-surface-variant mt-2 break-all">{fileName}</p>
      </div>
    </aside>
  )
}