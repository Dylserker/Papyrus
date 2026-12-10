import { useEffect, useState } from 'react'
import { Button } from '../../components/Button/Button'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { DataTable } from '../../components/DataTable/DataTable'
import { Input } from '../../components/Input/Input'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import { RUNNING_REPORT_COLUMNS } from '../../constants'
import { useSidebar } from '../../hooks'
import { listRunningReports, stopReport, type ApiReport } from '../../services'
import '../Home/Home.css'

function RunningReports() {
  const { sidebarOpen, toggleSidebar } = useSidebar()
  const [search, setSearch] = useState('')
  const [reports, setReports] = useState<ApiReport[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [confirmStopOpen, setConfirmStopOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listRunningReports()
      .then((res) => setReports(res.reports))
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger les rapports en cours.',
        ),
      )
  }, [])

  const query = search.trim().toLowerCase()
  const filteredReports = reports.filter(
    (r) =>
      !query ||
      r.name.toLowerCase().includes(query) ||
      r.destination.toLowerCase().includes(query) ||
      r.status.toLowerCase().includes(query),
  )

  const selectedIndex = selectedId
    ? filteredReports.findIndex((r) => r.id === selectedId)
    : -1

  const handleConfirmStop = async () => {
    if (!selectedId) return
    try {
      await stopReport(selectedId)
      setReports((prev) => prev.filter((r) => r.id !== selectedId))
      setSelectedId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’arrêt.')
    } finally {
      setConfirmStopOpen(false)
    }
  }

  return (
    <div className="workspace">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

      <main className="main-content">
        <section className="log-card">
          <div className="log-header">
            <div>
              <h2 className="auth-heading">Rapports en cours</h2>
              <p className="auth-subheading">
                Suivez uniquement les rapports planifiés ou en cours qui vous
                concernent.
              </p>
            </div>

            <div className="running-reports-actions">
              <div className="log-search">
                <Input
                  id="running-reports-search"
                  label="Rechercher"
                  type="search"
                  placeholder="Filtrer par nom, destination, statut..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Button
                variant="secondary"
                disabled={selectedIndex < 0}
                onClick={() => setConfirmStopOpen(true)}
              >
                Arrêter
              </Button>
            </div>
          </div>

          {error && (
            <div className="feedback-banner error" role="status">
              {error}
            </div>
          )}

          <div className="viewer-card">
            <DataTable
              columns={RUNNING_REPORT_COLUMNS}
              rows={filteredReports.map((r) => ({
                Nom: r.name,
                Destination: r.destination,
                Périodicité: r.periodicity,
                Format: r.format,
                'Prochaine exécution': r.next_run
                  ? new Date(r.next_run).toLocaleString('fr-FR')
                  : '-',
                Statut: r.status,
              }))}
              selectedRowIndex={selectedIndex >= 0 ? selectedIndex : null}
              onRowClick={(index) => {
                const target = filteredReports[index]
                if (!target) return
                setSelectedId((prev) => (prev === target.id ? null : target.id))
              }}
              emptyMessage="Aucun rapport en cours vous concernant pour le moment."
            />
          </div>
        </section>
      </main>

      <ConfirmModal
        isOpen={confirmStopOpen}
        title="Arrêter le rapport"
        message="Voulez-vous vraiment arrêter ce rapport en cours ?"
        onCancel={() => setConfirmStopOpen(false)}
        onConfirm={handleConfirmStop}
      />
    </div>
  )
}

export default RunningReports
