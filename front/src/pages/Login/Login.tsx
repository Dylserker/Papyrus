import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout'
import { login } from '../../services'
import type { FeedbackMessage } from '../../types'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setFeedback({
        type: 'error',
        message: 'Veuillez renseigner votre email et votre mot de passe.',
      })
      return
    }

    setLoading(true)
    setFeedback(null)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Erreur lors de la connexion.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="auth-heading">Connexion</h2>
      <p className="auth-subheading">Accédez à votre espace Papyrus.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="nom@entreprise.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
          />
        </div>

        <div className="form-field">
          <label htmlFor="login-password">Mot de passe</label>
          <div className="input-wrapper">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Masquer' : 'Afficher'}
            </button>
          </div>
        </div>

        {feedback && (
          <div className={`feedback-banner ${feedback.type}`} role="status">
            {feedback.message}
          </div>
        )}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default Login
