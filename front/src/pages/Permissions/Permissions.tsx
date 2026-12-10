import { useEffect, useState } from 'react'
import { Button } from '../../components/Button/Button'
import { Input } from '../../components/Input/Input'
import { Select } from '../../components/Select/Select'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import { useSidebar } from '../../hooks'
import {
  listPermissions,
  listQueries,
  listUsers,
  savePermissions,
  type ApiQuery,
  type ApiUser,
} from '../../services'
import type { FeedbackMessage } from '../../types'
import '../Home/Home.css'

interface AuthorizedUser {
  userId: number
  name: string
  read: boolean
  write: boolean
}

function Permissions() {
  const { sidebarOpen, toggleSidebar } = useSidebar()
  const [search, setSearch] = useState('')
  const [queries, setQueries] = useState<ApiQuery[]>([])
  const [selectedQueryId, setSelectedQueryId] = useState<string>('')
  const [allUsers, setAllUsers] = useState<ApiUser[]>([])
  const [authorizedUsers, setAuthorizedUsers] = useState<AuthorizedUser[]>([])
  const [selectedAvailableId, setSelectedAvailableId] = useState<number | null>(
    null,
  )
  const [selectedAuthorizedId, setSelectedAuthorizedId] = useState<
    number | null
  >(null)
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null)

  useEffect(() => {
    Promise.all([listQueries(), listUsers()])
      .then(([qRes, uRes]) => {
        setQueries(qRes.queries)
        setAllUsers(uRes.users)
        if (qRes.queries[0]) {
          setSelectedQueryId(String(qRes.queries[0].id))
        }
      })
      .catch((err) =>
        setFeedback({
          type: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Erreur lors du chargement initial.',
        }),
      )
  }, [])

  useEffect(() => {
    if (!selectedQueryId) return
    listPermissions(Number(selectedQueryId))
      .then((res) => {
        setAuthorizedUsers(
          res.permissions.map((p) => ({
            userId: p.user_id,
            name: p.full_name,
            read: Boolean(p.can_read),
            write: Boolean(p.can_write),
          })),
        )
      })
      .catch((err) =>
        setFeedback({
          type: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Impossible de charger les droits.',
        }),
      )
  }, [selectedQueryId])

  const availableUsers = allUsers.filter(
    (u) => !authorizedUsers.some((auth) => auth.userId === u.id),
  )

  const filteredAvailable = availableUsers.filter((u) =>
    u.full_name.toLowerCase().includes(search.toLowerCase()),
  )

  const handleAdd = () => {
    if (!selectedAvailableId) return
    const user = availableUsers.find((u) => u.id === selectedAvailableId)
    if (!user) return
    setAuthorizedUsers((prev) => [
      ...prev,
      { userId: user.id, name: user.full_name, read: true, write: false },
    ])
    setSelectedAvailableId(null)
  }

  const handleRemove = () => {
    if (!selectedAuthorizedId) return
    setAuthorizedUsers((prev) =>
      prev.filter((u) => u.userId !== selectedAuthorizedId),
    )
    setSelectedAuthorizedId(null)
  }

  const handleRemoveAll = () => {
    setAuthorizedUsers([])
    setSelectedAuthorizedId(null)
  }

  const togglePermission = (userId: number, key: 'read' | 'write') => {
    setAuthorizedUsers((prev) =>
      prev.map((u) => (u.userId === userId ? { ...u, [key]: !u[key] } : u)),
    )
  }

  const handleSave = async () => {
    if (!selectedQueryId) return
    setFeedback(null)
    try {
      await savePermissions(
        Number(selectedQueryId),
        authorizedUsers.map((u) => ({
          userId: u.userId,
          canRead: u.read,
          canWrite: u.write,
        })),
      )
      setFeedback({
        type: 'success',
        message: 'Droits enregistrés dans la base de données.',
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.',
      })
    }
  }

  return (
    <div className="workspace">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

      <main className="main-content">
        <section className="permissions-card">
          <div className="permissions-header">
            <div>
              <h2 className="auth-heading">Gestion des Droits</h2>
              <p className="auth-subheading">
                Sélectionnez les utilisateurs et définissez leurs droits de
                lecture et d&apos;écriture.
              </p>
            </div>

            <div className="running-reports-actions">
              <div className="report-dest">
                <Select
                  id="permissions-query"
                  label="Requête"
                  value={selectedQueryId}
                  onChange={(e) => setSelectedQueryId(e.target.value)}
                  options={
                    queries.length > 0
                      ? queries.map((q) => ({
                          value: String(q.id),
                          label: q.title,
                        }))
                      : [{ value: '', label: 'Aucune requête' }]
                  }
                />
              </div>

              <div className="log-search">
                <Input
                  id="permissions-search"
                  label="Rechercher"
                  type="search"
                  placeholder="Filtrer un utilisateur..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="permissions-transfer">
            <div className="permissions-list-box">
              <div className="permissions-list-header">
                <span>Utilisateurs disponibles</span>
              </div>
              <div className="permissions-list-body">
                {filteredAvailable.length === 0 ? (
                  <div className="empty-state">
                    Aucun utilisateur disponible.
                  </div>
                ) : (
                  filteredAvailable.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className={`permissions-user-row ${selectedAvailableId === user.id ? 'selected' : ''}`}
                      onClick={() => setSelectedAvailableId(user.id)}
                    >
                      {user.full_name}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="transfer-controls">
              <Button
                variant="secondary"
                onClick={handleAdd}
                disabled={!selectedAvailableId}
                title="Ajouter"
                aria-label="Ajouter l'utilisateur sélectionné"
              >
                &gt;
              </Button>
              <Button
                variant="secondary"
                onClick={handleRemove}
                disabled={!selectedAuthorizedId}
                title="Retirer"
                aria-label="Retirer l'utilisateur sélectionné"
              >
                &lt;
              </Button>
              <Button
                variant="secondary"
                onClick={handleRemoveAll}
                disabled={authorizedUsers.length === 0}
                title="Tout retirer"
                aria-label="Retirer tous les utilisateurs"
              >
                &lt;&lt;
              </Button>
            </div>

            <div className="permissions-list-box">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Utilisateur</th>
                    <th>Lecture</th>
                    <th>Écriture</th>
                  </tr>
                </thead>
                {authorizedUsers.length > 0 && (
                  <tbody>
                    {authorizedUsers.map((user) => (
                      <tr
                        key={user.userId}
                        className={
                          selectedAuthorizedId === user.userId
                            ? 'selected-row'
                            : ''
                        }
                        onClick={() => setSelectedAuthorizedId(user.userId)}
                      >
                        <td>{user.name}</td>
                        <td>
                          <input
                            type="checkbox"
                            checked={user.read}
                            onChange={() =>
                              togglePermission(user.userId, 'read')
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            checked={user.write}
                            onChange={() =>
                              togglePermission(user.userId, 'write')
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                )}
              </table>
              {authorizedUsers.length === 0 && (
                <div className="empty-state">
                  Aucun utilisateur autorisé pour le moment.
                </div>
              )}
            </div>
          </div>

          {feedback && (
            <div className={`feedback-banner ${feedback.type}`} role="status">
              {feedback.message}
            </div>
          )}

          <div className="import-actions">
            <Button
              variant="primary"
              disabled={!selectedQueryId}
              onClick={handleSave}
            >
              Enregistrer
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Permissions
