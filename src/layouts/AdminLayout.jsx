import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/admin/students', label: 'Students', icon: 'group' },
  { to: '/admin/classes', label: 'Classes', icon: 'calendar_month' },
  { to: '/admin/attendance', label: 'Attendance', icon: 'fact_check' },
  { to: '/admin/fees', label: 'Fees', icon: 'payments' },
  { to: '/admin/reports', label: 'Reports', icon: 'bar_chart' },
  { to: '/admin/settings', label: 'Settings', icon: 'settings' },
]

// On phones: four tabs plus a "More" sheet for the rest
const TAB_PATHS = ['/admin', '/admin/students', '/admin/attendance', '/admin/fees']
const tabItems = navItems.filter((i) => TAB_PATHS.includes(i.to))
const moreItems = navItems.filter((i) => !TAB_PATHS.includes(i.to))

const tabBase = 'flex-1 flex flex-col items-center gap-0.5 px-1 py-1.5 font-label text-label-md min-w-0'

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)

  const moreActive = moreItems.some((i) => pathname.startsWith(i.to))

  const handleLogout = () => {
    setMoreOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh md:flex">
      {/* Sidebar (tablet and desktop) */}
      <aside className="hidden md:flex md:flex-col w-64 shrink-0 bg-light-primary text-light-on-primary sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-6 py-6">
          <span className="w-10 h-10 rounded-full bg-maroon border border-gold/60 flex items-center justify-center">
            <Icon name="music_note" size={20} />
          </span>
          <span className="font-headline text-headline-sm leading-tight">Banavari<br />Music Class</span>
        </div>
        <nav className="flex-1 px-3 flex flex-col gap-1" aria-label="Admin navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded font-label text-label-lg transition-colors duration-state-change ${
                  isActive ? 'bg-gold text-on-accent' : 'text-cream hover:bg-white/10'
                }`
              }
            >
              <Icon name={item.icon} size={22} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="m-3 flex items-center gap-3 px-4 py-3 rounded text-cream hover:bg-white/10 font-label text-label-lg"
        >
          <Icon name="logout" size={22} />
          Sign out
        </button>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant px-4 sm:px-6 py-3 md:py-4 flex items-center justify-between gap-3">
          <span className="font-headline text-headline-sm text-light-primary truncate md:hidden">Banavari Music Class</span>
          <span className="hidden md:block font-body text-body-md text-light-on-surface-variant">
            Academic year: Nov 2026 – Oct 2027
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <span className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-lg">
              {user?.name?.[0] ?? 'A'}
            </span>
            <span className="hidden sm:block font-label text-label-lg text-light-on-surface">{user?.name}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 pb-28 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Bottom tab bar (phones) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-light-surface border-t border-light-outline-variant flex px-1 pb-[env(safe-area-inset-bottom)]"
        aria-label="Main navigation"
      >
        {tabItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `${tabBase} ${isActive ? 'text-light-primary' : 'text-light-on-surface-variant'}`
            }
          >
            <Icon name={item.icon} size={24} />
            <span className="truncate max-w-full">{item.label}</span>
          </NavLink>
        ))}
        <button
          onClick={() => setMoreOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          className={`${tabBase} ${moreActive ? 'text-light-primary' : 'text-light-on-surface-variant'}`}
        >
          <Icon name="menu" size={24} />
          <span>More</span>
        </button>
      </nav>

      {/* "More" sheet (phones) */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-30" role="dialog" aria-modal="true" aria-label="More">
          <button className="absolute inset-0 bg-espresso/50" aria-label="Close menu" onClick={() => setMoreOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 bg-light-surface rounded-t-xl p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] flex flex-col gap-1">
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="font-headline text-headline-sm text-light-on-surface">More</span>
              <button onClick={() => setMoreOpen(false)} aria-label="Close" className="p-2 -mr-2 text-light-on-surface-variant">
                <Icon name="close" size={24} />
              </button>
            </div>
            {moreItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-4 px-4 py-3.5 rounded font-label text-label-lg ${
                    isActive ? 'bg-light-primary-container text-light-primary' : 'text-light-on-surface'
                  }`
                }
              >
                <Icon name={item.icon} size={24} />
                {item.label}
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center gap-4 px-4 py-3.5 rounded font-label text-label-lg text-error text-left"
            >
              <Icon name="logout" size={24} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}