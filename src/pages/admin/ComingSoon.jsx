import Icon from '../../components/Icon'

export default function ComingSoon({ title }) {
  return (
    <div className="max-w-[1200px] mx-auto">
      <h1 className="font-headline text-headline-lg text-light-on-surface">{title}</h1>
      <div className="mt-6 bg-light-surface rounded-lg border border-light-outline-variant p-10 text-center">
        <Icon name="construction" size={40} className="text-gold" />
        <p className="font-body text-body-lg text-light-on-surface-variant mt-3">
          This screen will be built next.
        </p>
      </div>
    </div>
  )
}