import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { AuthLayout } from '../../components/AuthLayout/AuthLayout'
import { register } from '../../services'
import type { FeedbackMessage } from '../../types'

function Register() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim() || !password) {
      setFeedback({
        type: 'error',
        message: 'Veuillez remplir tous les champs.',
      })
      return
    }
    if (password !== confirmPassword) {
      setFeedback({
        type: 'error',
        message: 'Les mots de passe ne correspondent pas.',
      })
      return
    }

    setLoading(true)
    setFeedback(null)
    try {
      await register(fullName, email, password)
      setFeedback({
        type: 'success',
        message: 'Compte créé avec succès. Redirection vers la connexion...',
      })
      setTimeout(() => navigate('/login'), 1000)
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : "Erreur lors de l'inscription.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h2 className="auth-heading">Inscription</h2>
      <p className="auth-subheading">Créez votre compte Papyrus.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="register-name">Nom complet</label>
          <input
            id="register-name"
            type="text"
            placeholder="Jean Dupont"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
          />
        </div>

        <div className="form-field">
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            placeholder="nom@entreprise.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>

        <div className="form-field">
          <label htmlFor="register-password">Mot de passe</label>
          <div className="input-wrapper">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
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

        <div className="form-field">
          <label htmlFor="register-confirm">Confirmer le mot de passe</label>
          <input
            id="register-confirm"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>

        {feedback && (
          <div className={`feedback-banner ${feedback.type}`} role="status">
            {feedback.message}
          </div>
        )}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Création...' : 'Créer un compte'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default Register
