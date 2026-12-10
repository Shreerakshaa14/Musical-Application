import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { useAuth } from '../context/AuthContext'

const inputClass =
  'w-full rounded border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-gold'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const isStudent = params.get('role') === 'student'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  // Already signed in? Go straight to the right place
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    const result = login(email, password)
    if (!result.ok) {
      setError('Invalid credentials. Please check your email and password.')
      return
    }
    navigate(result.user.role === 'admin' ? '/admin' : '/student', { replace: true })
  }

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left panel (hidden on phones) */}
      <div className="relative hidden md:flex flex-col justify-between p-10 overflow-hidden">
        <img src="/images/hero.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-maroon/85" aria-hidden="true" />
        <Link to="/" className="relative flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center border border-gold/60">
            <Icon name="music_note" size={20} />
          </span>
          <span className="font-headline text-headline-sm text-light-on-primary">Banavari Music Class</span>
        </Link>
        <div className="relative">
          <h2 className="font-display text-display-lg text-light-on-primary">Where Tradition Meets Melody</h2>
          <p className="font-body text-body-lg text-cream mt-3 max-w-sm">
            Classes, attendance and fees, all in one place.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit} noValidate className="w-full max-w-md bg-light-surface rounded-lg border border-light-outline-variant p-8 shadow-[0_4px_20px_rgba(43,27,23,0.06)] flex flex-col gap-5">
          <div>
            <h1 className="font-headline text-headline-lg text-light-primary">
              {isStudent ? 'Student sign in' : 'Sign in'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Admin and student accounts sign in here.
            </p>
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded bg-error-container text-error px-4 py-3 font-body text-body-md">
              <Icon name="error" size={20} />
              <span>{error}</span>
            </div>
          )}

          <label className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-light-on-surface">Email or username</span>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              placeholder="you@example.com"
              className={inputClass}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-light-on-surface">Password</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-primary"
              >
                <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={22} />
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="w-full rounded bg-light-primary text-light-on-primary font-label text-label-lg py-3 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          >
            Sign in
          </button>

          <div className="flex items-center justify-between font-body text-body-md">
            <a href="#" className="text-light-primary hover:underline">Forgot password?</a>
            <Link to="/" className="text-light-on-surface-variant hover:underline">Back to home</Link>
          </div>

          
        </form>
      </div>
    </div>
  )
}