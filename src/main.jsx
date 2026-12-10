import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { StudentsProvider } from './context/StudentsContext.jsx'
import { SessionsProvider } from './context/SessionsContext.jsx'
import { PaymentsProvider } from './context/PaymentsContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <StudentsProvider>
          <SessionsProvider>
            <PaymentsProvider>
              <App />
            </PaymentsProvider>
          </SessionsProvider>
        </StudentsProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}