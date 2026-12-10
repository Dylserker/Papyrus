import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { Input } from '../../components/Input/Input'
import { Select } from '../../components/Select/Select'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import { DB_ENVIRONMENTS, DB_TYPES } from '../../constants'
import { useSidebar } from '../../hooks'
import { createConnection } from '../../services'
import type { FeedbackMessage } from '../../types'
import '../Home/Home.css'

function ImportDb() {
  const { sidebarOpen, toggleSidebar } = useSidebar()
  const [dbType, setDbType] = useState('Oracle')
  const [environment, setEnvironment] = useState('Production')
  const [name, setName] = useState('')
  const [host, setHost] = useState('')
  const [port, setPort] = useState('1521')
  const [database, setDatabase] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !host.trim() || !database.trim()) {
      setFeedback({
        type: 'error',
        message: 'Veuillez renseigner le nom, l’hôte et la base de données.',
      })
      return
    }

    setLoading(true)
    setFeedback(null)
    try {
      await createConnection({
        name,
        dbType,
        host,
        port: Number(port) || 1521,
        databaseName: database,
        username,
        password,
        environment,
      })
      setFeedback({
        type: 'success',
        message: `Connexion "${name}" (${dbType}) importée et enregistrée.`,
      })
      setName('')
      setHost('')
      setDatabase('')
      setUsername('')
      setPassword('')
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : "Erreur lors de l'import.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="workspace">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

      <main className="main-content import-page-center">
        <section className="import-card">
          <h2 className="auth-heading">Import BDD</h2>
          <p className="auth-subheading">
            Ajoutez ou importez une configuration de base de données.
          </p>

          <form className="import-form" onSubmit={handleSubmit} noValidate>
            <div className="import-grid">
              <Select
                id="db-type"
                label="Type de base"
                value={dbType}
                onChange={(e) => setDbType(e.target.value)}
                options={DB_TYPES}
              />

              <Select
                id="db-env"
                label="Environnement"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                options={DB_ENVIRONMENTS}
              />

              <Input
                id="db-name"
                label="Nom de la connexion"
                type="text"
                placeholder="ex: Production_Oracle"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Input
                id="db-host"
                label="Hôte / Serveur"
                type="text"
                placeholder="ex: 192.168.1.10"
                value={host}
                onChange={(e) => setHost(e.target.value)}
              />

              <Input
                id="db-port"
                label="Port"
                type="text"
                placeholder="1521"
                value={port}
                onChange={(e) => setPort(e.target.value)}
              />

              <Input
                id="db-database"
                label="Base / SID"
                type="text"
                placeholder="ex: ORCL"
                value={database}
                onChange={(e) => setDatabase(e.target.value)}
              />

              <Input
                id="db-user"
                label="Utilisateur"
                type="text"
                placeholder="utilisateur"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <Input
                id="db-password"
                label="Mot de passe"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {feedback && (
              <div
                className={`feedback-banner ${feedback.type}`}
                role="status"
              >
                {feedback.message}
              </div>
            )}

            <div className="import-actions">
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Import...' : 'Importer la BDD'}
              </Button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default ImportDb
