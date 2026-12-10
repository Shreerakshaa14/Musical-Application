import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-light-surface rounded-lg border border-light-outline-variant p-8 max-w-md w-full text-center">
        <h1 className="font-headline text-headline-lg text-light-primary">Welcome, {user?.name}</h1>
        <p className="font-body text-body-md text-light-on-surface-variant mt-3">
          The student dashboard will be built next.
        </p>
        <button
          onClick={() => { logout(); navigate('/login', { replace: true }) }}
          className="mt-6 px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}