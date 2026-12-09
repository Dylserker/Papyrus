import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'

interface AuthLayoutProps {
  children: ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isRegister = pathname === '/register'

  return (
    <main className="auth-page">
      <div className="auth-header">
        <div className="auth-logo" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 4h9l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M9 12h6M9 16h4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <h1 className="auth-brand-title">Papyrus</h1>
          <p className="auth-brand-subtitle">Gestion de requêtes SQL</p>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Authentification">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`auth-tab ${!isRegister ? 'active' : ''}`}
            onClick={() => navigate('/login')}
          >
            Connexion
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`auth-tab ${isRegister ? 'active' : ''}`}
            onClick={() => navigate('/register')}
          >
            Inscription
          </button>
        </div>

        {children}
      </div>
    </main>
  )
}
