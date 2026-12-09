import { useState } from 'react'
import { DataTable } from '../../components/DataTable/DataTable'
import { Input } from '../../components/Input/Input'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import '../Home/Home.css'

const LOG_COLUMNS = ['Utilisateur', 'Action', 'Requête', 'Date', 'Heure']

function Log() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')

  return (
    <div className="workspace">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <main className="main-content">
        <section className="log-card">
          <div className="log-header">
            <div>
              <h2 className="auth-heading">Log</h2>
              <p className="auth-subheading">
                Suivi des actions effectuées sur la requête de l&apos;onglet
                actif.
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

          <div className="viewer-card">
            <DataTable
              columns={LOG_COLUMNS}
              rows={[]}
              emptyMessage="Aucune activité enregistrée pour le moment."
            />
          </div>
        </section>
      </main>
    </div>
  )
}

export default Log
