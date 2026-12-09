import { useState } from 'react'
import { Button } from '../../components/Button/Button'
import { Input } from '../../components/Input/Input'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import '../Home/Home.css'

interface UserPermission {
  id: string
  name: string
  read: boolean
  write: boolean
}

function Permissions() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [availableUsers] = useState<{ id: string; name: string }[]>([])
  const [authorizedUsers, setAuthorizedUsers] = useState<UserPermission[]>([])
  const [selectedAvailableId, setSelectedAvailableId] = useState<string | null>(
    null,
  )
  const [selectedAuthorizedId, setSelectedAuthorizedId] = useState<
    string | null
  >(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const filteredAvailable = availableUsers.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  )

  const handleAdd = () => {
    if (!selectedAvailableId) return
    const user = availableUsers.find((u) => u.id === selectedAvailableId)
    if (!user || authorizedUsers.some((u) => u.id === user.id)) return
    setAuthorizedUsers((prev) => [
      ...prev,
      { id: user.id, name: user.name, read: true, write: false },
    ])
    setSelectedAvailableId(null)
  }

  const handleRemove = () => {
    if (!selectedAuthorizedId) return
    setAuthorizedUsers((prev) =>
      prev.filter((u) => u.id !== selectedAuthorizedId),
    )
    setSelectedAuthorizedId(null)
  }

  const handleRemoveAll = () => {
    setAuthorizedUsers([])
    setSelectedAuthorizedId(null)
  }

  const togglePermission = (id: string, key: 'read' | 'write') => {
    setAuthorizedUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [key]: !u[key] } : u)),
    )
  }

  const handleSave = () => {
    setFeedback(
      'Droits enregistrés en local (non reliés au backend).',
    )
  }

  return (
    <div className="workspace">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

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
                      {user.name}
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
                        key={user.id}
                        className={
                          selectedAuthorizedId === user.id ? 'selected-row' : ''
                        }
                        onClick={() => setSelectedAuthorizedId(user.id)}
                      >
                        <td>{user.name}</td>
                        <td>
                          <input
                            type="checkbox"
                            checked={user.read}
                            onChange={() => togglePermission(user.id, 'read')}
                          />
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            checked={user.write}
                            onChange={() => togglePermission(user.id, 'write')}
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
            <div className="feedback-banner success" role="status">
              {feedback}
            </div>
          )}

          <div className="import-actions">
            <Button variant="primary" onClick={handleSave}>
              Enregistrer
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default Permissions
