import { useEffect } from 'react'
import Icon from './Icon'

export default function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-espresso/50"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto bg-light-surface rounded-lg shadow-xl p-6`}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <h2 className="font-headline text-headline-md text-light-on-surface">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-light-on-surface-variant hover:text-light-primary">
            <Icon name="close" size={24} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}