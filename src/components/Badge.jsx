const tones = {
  green: 'bg-success-container text-success',
  amber: 'bg-warning-container text-warning',
  red: 'bg-error-container text-error',
  blue: 'bg-info-container text-info',
  grey: 'bg-neutral-container text-light-on-surface-variant',
}

export default function Badge({ tone = 'grey', children }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full font-label text-label-md ${tones[tone]}`}>
      {children}
    </span>
  )
}