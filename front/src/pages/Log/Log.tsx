import { useEffect, useState } from 'react'
import { DataTable } from '../../components/DataTable/DataTable'
import { Input } from '../../components/Input/Input'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import { LOG_COLUMNS } from '../../constants'
import { useSidebar } from '../../hooks'
import { listLogs, type ApiLog } from '../../services'
import '../Home/Home.css'

function Log() {
  const { sidebarOpen, toggleSidebar } = useSidebar()
  const [search, setSearch] = useState('')
  const [logs, setLogs] = useState<ApiLog[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listLogs()
      .then((res) => setLogs(res.logs))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Impossible de charger les logs.',
        ),
      )
  }, [])

  const query = search.trim().toLowerCase()
  const filteredLogs = logs.filter((entry) => {
    const title = entry.query_title ?? ''
    return (
      !query ||
      entry.user_name.toLowerCase().includes(query) ||
      entry.action.toLowerCase().includes(query) ||
      title.toLowerCase().includes(query)
    )
  })

  return (
    <div className="workspace">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

      <main className="main-content">
        <section className="log-card">
          <div className="log-header">
            <div>
              <h2 className="auth-heading">Log</h2>
              <p className="auth-subheading">
                Suivi des actions effectuées sur les requêtes et rapports qui
                vous concernent.
              </p>
            </div>

            <div className="log-search">
              <Input
                id="log-search"
                label="Rechercher"
                type="search"
                placeholder="Filtrer par utilisateur, action, requête..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="feedback-banner error" role="status">
              {error}
            </div>
          )}

          <div className="viewer-card">
            <DataTable
              columns={LOG_COLUMNS}
              rows={filteredLogs.map((l) => {
                const dt = new Date(l.created_at)
                return {
                  Utilisateur: l.user_name,
                  Action: l.action,
                  Requête: l.query_title ?? '-',
                  Date: dt.toLocaleDateString('fr-FR'),
                  Heure: dt.toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                }
              })}
              emptyMessage="Aucune activité vous concernant pour le moment."
            />
          </div>
        </section>
      </main>
    </div>
  )
}

export default Log
