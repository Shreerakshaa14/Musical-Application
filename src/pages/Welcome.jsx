import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const courses = [
  {
    icon: 'music_note',
    title: 'Carnatic Classical',
    text: 'Foundations in swaras, ragas and thalas, taught step by step.',
    tint: 'bg-light-primary-container text-light-on-primary-container',
  },
  {
    icon: 'library_music',
    title: 'Sugama Sangeetha',
    text: 'Light classical and popular compositions, sung with ease.',
    tint: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  {
    icon: 'spa',
    title: 'Bhakthi Geethe',
    text: 'Devotional songs for every occasion and every age.',
    tint: 'bg-light-primary-container text-light-on-primary-container',
  },
]

const features = [
  { icon: 'calendar_month', label: 'Classes' },
  { icon: 'fact_check', label: 'Attendance' },
  { icon: 'payments', label: 'Fees' },
  { icon: 'trending_up', label: 'Progress' },
]

const goldBtn =
  'inline-flex items-center justify-center px-5 py-2.5 rounded bg-gold text-on-accent shadow-sm hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-2'
const outlineBtn =
  'inline-flex items-center justify-center px-5 py-2.5 rounded border border-light-on-primary text-light-on-primary bg-maroon/40 hover:bg-maroon/60 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2'
const cardShadow = 'shadow-[0_4px_20px_rgba(43,27,23,0.06)]'

export default function Welcome() {
  return (
    <div id="top" className="min-h-screen flex flex-col justify-between">
      {/* Hero */}
      <section className="relative w-full min-h-[640px] flex flex-col justify-between overflow-hidden">
        <img
          src="/images/hero.jpg"
          alt="Tanpura beside a harmonium, music sheets and marigolds in warm window light"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon/90 via-maroon/65 to-transparent" aria-hidden="true" />

        <Navbar />

        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-8 py-20 flex-1 flex items-center">
          <div className="max-w-[560px] flex flex-col items-start gap-5">
            <span className="font-label text-label-md px-3 py-1 rounded-full bg-gold text-on-accent uppercase tracking-widest">
              Music academy management
            </span>
            <h1 className="font-display text-display-lg text-light-on-primary text-balance">
              Where Tradition Meets Melody
            </h1>
            <p className="font-body text-body-lg text-cream max-w-prose text-pretty">
              Manage classes, attendance and fees for your music academy in one place.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link to="/login" className={goldBtn}>
                <span className="font-label text-label-lg">Sign in</span>
              </Link>
              <Link to="/login?role=student" className={outlineBtn}>
                <span className="font-label text-label-lg">Student login</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1">
        {/* Courses */}
        <section id="courses" aria-label="Courses we offer" className="max-w-[1200px] mx-auto px-8 py-16">
          <h2 className="font-headline text-headline-md text-light-on-surface mb-8">Courses we offer</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {courses.map((c) => (
              <article
                key={c.title}
                className={`h-full bg-light-surface rounded-lg border border-light-outline-variant p-6 flex flex-col gap-4 ${cardShadow}`}
              >
                <span className={`w-11 h-11 rounded-md flex items-center justify-center ${c.tint}`}>
                  <Icon name={c.icon} />
                </span>
                <div>
                  <h3 className="font-headline text-headline-sm text-light-primary">{c.title}</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-2 text-pretty">{c.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* What you can do */}
        <section id="about" aria-label="What you can do" className="max-w-[1200px] mx-auto px-8 pb-20 pt-4">
          <div className={`bg-light-surface rounded-lg border border-light-outline-variant p-8 ${cardShadow}`}>
            <h2 className="font-headline text-headline-md text-light-on-surface mb-8">What you can do</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {features.map((f) => (
                <div key={f.label} className="flex flex-col items-center text-center gap-3">
                  <span className="w-14 h-14 rounded-full bg-gold text-on-accent flex items-center justify-center shadow-sm">
                    <Icon name={f.icon} size={24} />
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}