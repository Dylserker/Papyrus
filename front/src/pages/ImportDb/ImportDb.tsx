import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { Input } from '../../components/Input/Input'
import { Select } from '../../components/Select/Select'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import '../Home/Home.css'

const DB_TYPES = [
  { value: 'Oracle', label: 'Oracle' },
  { value: 'SQL Server', label: 'SQL Server' },
  { value: 'MariaDB', label: 'MariaDB' },
  { value: 'PostgreSQL', label: 'PostgreSQL' },
]

function ImportDb() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [dbType, setDbType] = useState('Oracle')
  const [name, setName] = useState('')
  const [host, setHost] = useState('')
  const [port, setPort] = useState('1521')
  const [database, setDatabase] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !host.trim() || !database.trim()) {
      setFeedback('Veuillez renseigner le nom, l’hôte et la base de données.')
      return
    }
    setFeedback(
      `Connexion "${name}" (${dbType}) prête à être importée (non reliée au backend).`,
    )
  }

  return (
    <div className="workspace">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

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

              <Input
                id="db-file"
                label="Ou importer un fichier (.sql / .json)"
                type="file"
                accept=".sql,.json"
              />
            </div>

            {feedback && (
              <div className="feedback-banner success" role="status">
                {feedback}
              </div>
            )}

            <div className="import-actions">
              <Button type="button" variant="secondary">
                Tester la connexion
              </Button>
              <Button type="submit" variant="primary">
                Importer la BDD
              </Button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default ImportDb
