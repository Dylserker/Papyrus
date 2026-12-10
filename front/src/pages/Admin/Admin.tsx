import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { DataTable } from '../../components/DataTable/DataTable'
import { Input } from '../../components/Input/Input'
import { Modal } from '../../components/Modal/Modal'
import { Select } from '../../components/Select/Select'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import {
  ADMIN_REPORT_COLUMNS,
  ADMIN_REQUEST_COLUMNS,
  DB_ENVIRONMENTS,
  DB_SOURCES,
  DESTINATION_OPTIONS,
  FORMAT_OPTIONS,
  PERIODICITY_OPTIONS,
  USER_COLUMNS,
} from '../../constants'
import { useSidebar } from '../../hooks'
import {
  createQuery,
  createReport,
  createUser,
  deleteQuery,
  deleteReport,
  deleteUser,
  listQueries,
  listReports,
  listUsers,
  updateQuery,
  updateReport,
  updateUser,
  type ApiQuery,
  type ApiReport,
  type ApiUser,
} from '../../services'
import type { AdminTab, FormMode } from '../../types'
import '../Home/Home.css'

const API_ROLE_OPTIONS = [
  { value: 'user', label: 'Utilisateur' },
  { value: 'admin', label: 'Admin' },
  { value: 'super_admin', label: 'Super Admin' },
]

const API_STATUS_OPTIONS = [
  { value: 'active', label: 'Actif' },
  { value: 'inactive', label: 'Inactif' },
]

function Admin() {
  const { sidebarOpen, toggleSidebar } = useSidebar()
  const [activeTab, setActiveTab] = useState<AdminTab>('users')
  const [search, setSearch] = useState('')
  const [error, setError] = useState<string | null>(null)

  const [users, setUsers] = useState<ApiUser[]>([])
  const [requests, setRequests] = useState<ApiQuery[]>([])
  const [reports, setReports] = useState<ApiReport[]>([])

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [formMode, setFormMode] = useState<FormMode | null>(null)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  // Champs modale Utilisateur
  const [userName, setUserName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [userPassword, setUserPassword] = useState('')
  const [userRole, setUserRole] = useState('user')
  const [userStatus, setUserStatus] = useState('active')

  // Champs modale Requête
  const [reqTitle, setReqTitle] = useState('')
  const [reqSource, setReqSource] = useState('Oracle')
  const [reqEnv, setReqEnv] = useState('Production')

  // Champs modale Rapport
  const [repName, setRepName] = useState('')
  const [repDest, setRepDest] = useState('email')
  const [repPeriod, setRepPeriod] = useState('weekly')
  const [repFormat, setRepFormat] = useState('Excel')

  const loadAll = async () => {
    setError(null)
    try {
      const [uRes, qRes, rRes] = await Promise.all([
        listUsers(),
        listQueries(),
        listReports(),
      ])
      setUsers(uRes.users)
      setRequests(qRes.queries)
      setReports(rRes.reports)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger les données.',
      )
    }
  }

  useEffect(() => {
    Promise.all([listUsers(), listQueries(), listReports()])
      .then(([uRes, qRes, rRes]) => {
        setUsers(uRes.users)
        setRequests(qRes.queries)
        setReports(rRes.reports)
      })
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger les données.',
        ),
      )
  }, [])

  const query = search.trim().toLowerCase()

  const filteredUsers = users.filter(
    (u) =>
      !query ||
      u.full_name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.role.toLowerCase().includes(query),
  )

  const filteredRequests = requests.filter(
    (r) =>
      !query ||
      r.title.toLowerCase().includes(query) ||
      r.source.toLowerCase().includes(query) ||
      r.author_name.toLowerCase().includes(query),
  )

  const filteredReports = reports.filter(
    (r) =>
      !query ||
      r.name.toLowerCase().includes(query) ||
      r.destination.toLowerCase().includes(query) ||
      r.format.toLowerCase().includes(query),
  )

  const switchTab = (tab: AdminTab) => {
    setActiveTab(tab)
    setSelectedId(null)
    setSearch('')
  }

  const getSelectedIndex = () => {
    if (!selectedId) return null
    if (activeTab === 'users') {
      const idx = filteredUsers.findIndex((u) => u.id === selectedId)
      return idx >= 0 ? idx : null
    }
    if (activeTab === 'requests') {
      const idx = filteredRequests.findIndex((r) => r.id === selectedId)
      return idx >= 0 ? idx : null
    }
    const idx = filteredReports.findIndex((r) => r.id === selectedId)
    return idx >= 0 ? idx : null
  }

  const selectedIndex = getSelectedIndex()
  const hasSelection = selectedIndex !== null

  const openModal = (mode: FormMode) => {
    if (activeTab === 'users') {
      if (mode === 'edit') {
        const target = users.find((u) => u.id === selectedId)
        if (!target) return
        setUserName(target.full_name)
        setUserEmail(target.email)
        setUserPassword('')
        setUserRole(target.role)
        setUserStatus(target.status)
      } else {
        setUserName('')
        setUserEmail('')
        setUserPassword('')
        setUserRole('user')
        setUserStatus('active')
      }
    } else if (activeTab === 'requests') {
      if (mode === 'edit') {
        const target = requests.find((r) => r.id === selectedId)
        if (!target) return
        setReqTitle(target.title)
        setReqSource(target.source)
        setReqEnv(target.environment)
      } else {
        setReqTitle('')
        setReqSource('Oracle')
        setReqEnv('Production')
      }
    } else if (mode === 'edit') {
      const target = reports.find((r) => r.id === selectedId)
      if (!target) return
      setRepName(target.name)
      setRepDest(target.destination)
      setRepPeriod(target.periodicity)
      setRepFormat(target.format)
    } else {
      setRepName('')
      setRepDest('email')
      setRepPeriod('weekly')
      setRepFormat('Excel')
    }
    setFormMode(mode)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!formMode) return
    setError(null)

    try {
      if (activeTab === 'users') {
        if (!userName.trim() || !userEmail.trim()) return
        if (formMode === 'create') {
          if (!userPassword) return
          await createUser({
            fullName: userName.trim(),
            email: userEmail.trim(),
            password: userPassword,
            role: userRole,
            status: userStatus,
          })
        } else if (selectedId) {
          await updateUser(selectedId, {
            fullName: userName.trim(),
            email: userEmail.trim(),
            role: userRole,
            status: userStatus,
          })
        }
      } else if (activeTab === 'requests') {
        if (!reqTitle.trim()) return
        if (formMode === 'create') {
          await createQuery({
            title: reqTitle.trim(),
            source: reqSource,
            environment: reqEnv,
          })
        } else if (selectedId) {
          await updateQuery(selectedId, {
            title: reqTitle.trim(),
            source: reqSource,
            environment: reqEnv,
          })
        }
      } else {
        if (!repName.trim()) return
        if (formMode === 'create') {
          await createReport({
            name: repName.trim(),
            destination: repDest,
            periodicity: repPeriod,
            format: repFormat,
          })
        } else if (selectedId) {
          await updateReport(selectedId, {
            name: repName.trim(),
            destination: repDest,
            periodicity: repPeriod,
            format: repFormat,
          })
        }
      }

      setFormMode(null)
      await loadAll()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.',
      )
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedId) return
    setError(null)
    try {
      if (activeTab === 'users') {
        await deleteUser(selectedId)
      } else if (activeTab === 'requests') {
        await deleteQuery(selectedId)
      } else {
        await deleteReport(selectedId)
      }
      setSelectedId(null)
      await loadAll()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la suppression.',
      )
    } finally {
      setConfirmDeleteOpen(false)
    }
  }

  const entityLabel =
    activeTab === 'users'
      ? 'utilisateur'
      : activeTab === 'requests'
        ? 'requête'
        : 'rapport'

  return (
    <div className="workspace">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

      <main className="main-content">
        <section className="admin-card">
          <div className="versions-header">
            <div>
              <h2 className="auth-heading">Super Admin</h2>
              <p className="auth-subheading">
                Administration globale des utilisateurs, requêtes et rapports.
              </p>
            </div>
            <div className="log-search">
              <Input
                id="admin-search"
                label="Rechercher"
                type="search"
                placeholder="Filtrer..."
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

          <div className="admin-toolbar">
            <div className="view-tabs" role="tablist" aria-label="Gestion">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'users'}
                className={`view-tab ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => switchTab('users')}
              >
                Utilisateurs
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'requests'}
                className={`view-tab ${activeTab === 'requests' ? 'active' : ''}`}
                onClick={() => switchTab('requests')}
              >
                Requêtes
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reports'}
                className={`view-tab ${activeTab === 'reports' ? 'active' : ''}`}
                onClick={() => switchTab('reports')}
              >
                Rapports
              </button>
            </div>

            <div className="icon-actions">
              <Button variant="primary" onClick={() => openModal('create')}>
                Créer
              </Button>
              <Button
                variant="secondary"
                disabled={!hasSelection}
                onClick={() => openModal('edit')}
              >
                Modifier
              </Button>
              <Button
                variant="icon-danger"
                disabled={!hasSelection}
                onClick={() => setConfirmDeleteOpen(true)}
                title={`Supprimer ${entityLabel}`}
                aria-label={`Supprimer ${entityLabel}`}
              >
                ×
              </Button>
            </div>
          </div>

          <div className="viewer-card">
            {activeTab === 'users' && (
              <DataTable
                columns={USER_COLUMNS}
                rows={filteredUsers.map((u) => ({
                  Nom: u.full_name,
                  Email: u.email,
                  Rôle: u.role,
                  Statut: u.status,
                }))}
                selectedRowIndex={selectedIndex}
                onRowClick={(index) => {
                  const target = filteredUsers[index]
                  if (!target) return
                  setSelectedId((prev) =>
                    prev === target.id ? null : target.id,
                  )
                }}
                emptyMessage="Aucun utilisateur enregistré."
              />
            )}

            {activeTab === 'requests' && (
              <DataTable
                columns={ADMIN_REQUEST_COLUMNS}
                rows={filteredRequests.map((r) => ({
                  Titre: r.title,
                  Source: r.source,
                  Environnement: r.environment,
                  Auteur: r.author_name,
                }))}
                selectedRowIndex={selectedIndex}
                onRowClick={(index) => {
                  const target = filteredRequests[index]
                  if (!target) return
                  setSelectedId((prev) =>
                    prev === target.id ? null : target.id,
                  )
                }}
                emptyMessage="Aucune requête enregistrée."
              />
            )}

            {activeTab === 'reports' && (
              <DataTable
                columns={ADMIN_REPORT_COLUMNS}
                rows={filteredReports.map((r) => ({
                  Nom: r.name,
                  Destination: r.destination,
                  Périodicité: r.periodicity,
                  Format: r.format,
                }))}
                selectedRowIndex={selectedIndex}
                onRowClick={(index) => {
                  const target = filteredReports[index]
                  if (!target) return
                  setSelectedId((prev) =>
                    prev === target.id ? null : target.id,
                  )
                }}
                emptyMessage="Aucun rapport configuré."
              />
            )}
          </div>
        </section>
      </main>

      <Modal
        isOpen={formMode !== null}
        title={
          formMode
            ? `${formMode === 'create' ? 'Créer' : 'Modifier'} un ${entityLabel}`
            : ''
        }
        onClose={() => setFormMode(null)}
      >
        <form className="auth-form" onSubmit={handleSubmit}>
          {activeTab === 'users' && (
            <>
              <Input
                id="admin-user-name"
                label="Nom complet"
                type="text"
                placeholder="Jean Dupont"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
              <Input
                id="admin-user-email"
                label="Email"
                type="email"
                placeholder="nom@entreprise.com"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
              />
              {formMode === 'create' && (
                <Input
                  id="admin-user-password"
                  label="Mot de passe"
                  type="password"
                  placeholder="••••••••"
                  value={userPassword}
                  onChange={(e) => setUserPassword(e.target.value)}
                />
              )}
              <Select
                id="admin-user-role"
                label="Rôle"
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                options={API_ROLE_OPTIONS}
              />
              <Select
                id="admin-user-status"
                label="Statut"
                value={userStatus}
                onChange={(e) => setUserStatus(e.target.value)}
                options={API_STATUS_OPTIONS}
              />
            </>
          )}

          {activeTab === 'requests' && (
            <>
              <Input
                id="admin-req-title"
                label="Titre"
                type="text"
                placeholder="Titre de la requête"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
              />
              <Select
                id="admin-req-source"
                label="Source"
                value={reqSource}
                onChange={(e) => setReqSource(e.target.value)}
                options={DB_SOURCES}
              />
              <Select
                id="admin-req-env"
                label="Environnement"
                value={reqEnv}
                onChange={(e) => setReqEnv(e.target.value)}
                options={DB_ENVIRONMENTS}
              />
            </>
          )}

          {activeTab === 'reports' && (
            <>
              <Input
                id="admin-rep-name"
                label="Nom du rapport"
                type="text"
                placeholder="ex: Export mensuel"
                value={repName}
                onChange={(e) => setRepName(e.target.value)}
              />
              <Select
                id="admin-rep-dest"
                label="Destination"
                value={repDest}
                onChange={(e) => setRepDest(e.target.value)}
                options={DESTINATION_OPTIONS}
              />
              <Select
                id="admin-rep-period"
                label="Périodicité"
                value={repPeriod}
                onChange={(e) => setRepPeriod(e.target.value)}
                options={PERIODICITY_OPTIONS}
              />
              <Select
                id="admin-rep-format"
                label="Format"
                value={repFormat}
                onChange={(e) => setRepFormat(e.target.value)}
                options={FORMAT_OPTIONS}
              />
            </>
          )}

          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setFormMode(null)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary">
              {formMode === 'create' ? 'Créer' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmDeleteOpen}
        title="Confirmer la suppression"
        message={`Voulez-vous vraiment supprimer cet élément (${entityLabel}) ?`}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

export default Admin
