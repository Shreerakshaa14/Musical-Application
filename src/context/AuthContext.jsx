import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

// DEMO ONLY: these will be replaced by a real back end later
const DEMO_USERS = [
  { email: 'admin@banavari.com', password: 'admin123', role: 'admin', name: 'Teacher' },
  { email: 'student@banavari.com', password: 'student123', role: 'student', name: 'Ananya' },
]

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bmc_user'))
    } catch {
      return null
    }
  })

  const login = (email, password) => {
    const found = DEMO_USERS.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    )
    if (!found) return { ok: false }
    const safeUser = { email: found.email, role: found.role, name: found.name }
    localStorage.setItem('bmc_user', JSON.stringify(safeUser))
    setUser(safeUser)
    return { ok: true, user: safeUser }
  }

  const logout = () => {
    localStorage.removeItem('bmc_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)