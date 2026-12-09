import { useState } from 'react'
import { Button } from '../../components/Button/Button'
import { DataTable } from '../../components/DataTable/DataTable'
import { QueryTabs } from '../../components/QueryTabs/QueryTabs'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import './Home.css'

type ViewMode = 'visualisation' | 'sql' | 'debug'

interface QueryTab {
  id: string
  title: string
  source: string
  environment: string
  sql: string
}

const INITIAL_TABS: QueryTab[] = [
  {
    id: 'tab-1',
    title: 'Requête 1',
    source: 'Oracle',
    environment: 'Production',
    sql: '',
  },
]

function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [tabs, setTabs] = useState<QueryTab[]>(INITIAL_TABS)
  const [activeTabId, setActiveTabId] = useState<string>(INITIAL_TABS[0].id)
  const [viewMode, setViewMode] = useState<ViewMode>('visualisation')
  const [rowLimit, setRowLimit] = useState('1000')

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0]

  const addTab = () => {
    const nextIndex = tabs.length + 1
    const newTab: QueryTab = {
      id: `tab-${Date.now()}`,
      title: `Requête ${nextIndex}`,
      source: 'Oracle',
      environment: 'Production',
      sql: '',
    }
    setTabs((prev) => [...prev, newTab])
    setActiveTabId(newTab.id)
  }

  const closeTab = (id: string) => {
    if (tabs.length === 1) return
    const filtered = tabs.filter((t) => t.id !== id)
    setTabs(filtered)
    if (activeTabId === id) {
      setActiveTabId(filtered[filtered.length - 1].id)
    }
  }

  const updateActiveTab = (patch: Partial<QueryTab>) => {
    setTabs((prev) =>
      prev.map((tab) => (tab.id === activeTab.id ? { ...tab, ...patch } : tab)),
    )
  }

  return (
    <div className="workspace">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <main className="main-content">
        <QueryTabs
          tabs={tabs}
          activeTabId={activeTab.id}
          onSelect={setActiveTabId}
          onClose={closeTab}
          onAdd={addTab}
        />

        <section className="controls-card">
          <div className="controls-left">
            <div className="control-group">
              <label htmlFor="select-source">Sélectionnez la source</label>
              <select
                id="select-source"
                value={activeTab.source}
                onChange={(e) => updateActiveTab({ source: e.target.value })}
              >
                <option value="Oracle">Oracle</option>
                <option value="SQL Server">SQL Server</option>
                <option value="MariaDB">MariaDB</option>
              </select>
            </div>

            <div className="control-group">
              <label htmlFor="select-env">Sélectionnez l&apos;environnement</label>
              <select
                id="select-env"
                value={activeTab.environment}
                onChange={(e) =>
                  updateActiveTab({ environment: e.target.value })
                }
              >
                <option value="Production">Production</option>
                <option value="Test">Test</option>
                <option value="Développement">Développement</option>
              </select>
            </div>
          </div>

          <div className="icon-actions">
            <Button
              variant="icon"
              onClick={addTab}
              title="Ajouter une requête"
              aria-label="Ajouter une requête"
            >
              +
            </Button>
            <Button
              variant="icon-danger"
              onClick={() => closeTab(activeTab.id)}
              title="Supprimer la requête"
              aria-label="Supprimer la requête"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Button>
          </div>
        </section>

        <section className="viewer-card">
          {viewMode === 'visualisation' && <DataTable />}

          {viewMode === 'sql' && (
            <textarea
              className="sql-editor"
              placeholder="Saisissez votre requête SQL ici..."
              value={activeTab.sql}
              onChange={(e) => updateActiveTab({ sql: e.target.value })}
            />
          )}

          {viewMode === 'debug' && (
            <div className="empty-state">Journal d&apos;exécution vide.</div>
          )}
        </section>

        <footer className="bottom-bar">
          <div className="view-tabs" role="tablist" aria-label="Mode d'affichage">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'visualisation'}
              className={`view-tab ${viewMode === 'visualisation' ? 'active' : ''}`}
              onClick={() => setViewMode('visualisation')}
            >
              Visualisation
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'sql'}
              className={`view-tab ${viewMode === 'sql' ? 'active' : ''}`}
              onClick={() => setViewMode('sql')}
            >
              SQL
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'debug'}
              className={`view-tab ${viewMode === 'debug' ? 'active' : ''}`}
              onClick={() => setViewMode('debug')}
            >
              Débug
            </button>
          </div>

          <div className="bottom-actions">
            <label className="lines-group">
              <span>Nombre de lignes</span>
              <input
                type="number"
                min="1"
                className="lines-input"
                value={rowLimit}
                onChange={(e) => setRowLimit(e.target.value)}
              />
            </label>

            <Button variant="secondary">Enregistrer</Button>
            <Button variant="primary">Exécuter Requête</Button>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default Home
