import { Link } from 'react-router-dom'
import Icon from './Icon'

export default function Navbar() {
  return (
    <header className="relative z-10 w-full bg-gradient-to-b from-maroon/85 via-maroon/55 to-transparent">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-3">
        <a href="#top" className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0 shadow-sm border border-gold/40">
            <Icon name="music_note" size={20} />
          </span>
          <span className="font-headline text-headline-sm text-light-on-primary truncate">
            Banavari Music Class
          </span>
        </a>

        <nav aria-label="Site navigation" className="flex items-center gap-4 sm:gap-8 shrink-0">
          <a href="#about" className="hidden sm:inline font-label text-label-lg text-light-on-primary hover:text-gold transition-colors duration-state-change">About</a>
          <a href="#courses" className="hidden sm:inline font-label text-label-lg text-light-on-primary hover:text-gold transition-colors duration-state-change">Courses</a>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-4 sm:px-5 py-2.5 rounded bg-gold text-on-accent shadow-sm hover:opacity-90 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-2"
          >
            <span className="font-label text-label-lg">Sign in</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}