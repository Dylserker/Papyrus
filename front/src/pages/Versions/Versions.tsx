import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { DataTable } from '../../components/DataTable/DataTable'
import { Input } from '../../components/Input/Input'
import { Modal } from '../../components/Modal/Modal'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import { VERSION_COLUMNS, VERSION_REQUEST_COLUMNS } from '../../constants'
import { useSidebar } from '../../hooks'
import {
  createCategory,
  deleteCategory,
  deleteQuery,
  deleteVersion,
  listCategories,
  listQueries,
  listVersions,
  updateCategory,
  updateQuery,
  updateVersion,
  type ApiCategory,
  type ApiQuery,
  type ApiVersion,
} from '../../services'
import type { FormMode, VersionEntityType } from '../../types'
import '../Home/Home.css'

const ENTITY_LABELS: Record<VersionEntityType, string> = {
  category: 'catégorie',
  request: 'requête',
  version: 'version',
}

function Versions() {
  const { sidebarOpen, toggleSidebar } = useSidebar()
  const [search, setSearch] = useState('')

  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [requests, setRequests] = useState<ApiQuery[]>([])
  const [versions, setVersions] = useState<ApiVersion[]>([])

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  )
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(
    null,
  )
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(
    null,
  )

  const [formModal, setFormModal] = useState<{
    entity: VersionEntityType
    mode: FormMode
  } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<VersionEntityType | null>(
    null,
  )
  const [error, setError] = useState<string | null>(null)

  const [fieldTitle, setFieldTitle] = useState('')
  const [fieldSql, setFieldSql] = useState('')

  useEffect(() => {
    Promise.all([listCategories(), listQueries()])
      .then(([catRes, qRes]) => {
        setCategories(catRes.categories)
        setRequests(qRes.queries)
      })
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger les données.',
        ),
      )
  }, [])

  useEffect(() => {
    if (!selectedRequestId) return
    listVersions(selectedRequestId)
      .then((res) => setVersions(res.versions))
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger les versions.',
        ),
      )
  }, [selectedRequestId])

  const query = search.trim().toLowerCase()

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(query),
  )

  const filteredRequests = requests.filter((r) => {
    const matchesCategory =
      !selectedCategoryId || r.category_id === selectedCategoryId
    const matchesSearch =
      !query ||
      r.title.toLowerCase().includes(query) ||
      r.author_name.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  })

  const filteredVersions = (selectedRequestId ? versions : []).filter(
    (v) =>
      !query ||
      v.version_number.toLowerCase().includes(query) ||
      v.author_name.toLowerCase().includes(query),
  )

  const selectedCategory =
    categories.find((c) => c.id === selectedCategoryId) ?? null
  const selectedRequest =
    filteredRequests.find((r) => r.id === selectedRequestId) ?? null
  const selectedVersion =
    filteredVersions.find((v) => v.id === selectedVersionId) ?? null

  const selectedRequestIndex = selectedRequest
    ? filteredRequests.findIndex((r) => r.id === selectedRequest.id)
    : null
  const selectedVersionIndex = selectedVersion
    ? filteredVersions.findIndex((v) => v.id === selectedVersion.id)
    : null

  const openFormModal = (entity: VersionEntityType, mode: FormMode) => {
    if (entity === 'category') {
      if (mode === 'edit') {
        if (!selectedCategory) return
        setFieldTitle(selectedCategory.name)
      } else {
        setFieldTitle('')
      }
      setFieldSql('')
    } else if (entity === 'request') {
      if (!selectedRequest) return
      setFieldTitle(selectedRequest.title)
      setFieldSql('')
    } else if (entity === 'version') {
      if (!selectedVersion) return
      setFieldTitle(selectedVersion.version_number)
      setFieldSql(selectedVersion.sql_content)
    }
    setFormModal({ entity, mode })
  }

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!formModal) return

    const trimmedTitle = fieldTitle.trim()
    if (!trimmedTitle) return

    setError(null)
    try {
      if (formModal.entity === 'category') {
        if (formModal.mode === 'create') {
          const res = await createCategory(trimmedTitle)
          setCategories((prev) => [...prev, res.category])
          setSelectedCategoryId(res.category.id)
        } else if (selectedCategory) {
          const res = await updateCategory(selectedCategory.id, trimmedTitle)
          setCategories((prev) =>
            prev.map((c) =>
              c.id === selectedCategory.id ? res.category : c,
            ),
          )
        }
      } else if (formModal.entity === 'request' && selectedRequest) {
        await updateQuery(selectedRequest.id, { title: trimmedTitle })
        setRequests((prev) =>
          prev.map((r) =>
            r.id === selectedRequest.id ? { ...r, title: trimmedTitle } : r,
          ),
        )
      } else if (formModal.entity === 'version' && selectedVersion) {
        await updateVersion(selectedVersion.id, {
          versionNumber: trimmedTitle,
          sqlContent: fieldSql,
        })
        setVersions((prev) =>
          prev.map((v) =>
            v.id === selectedVersion.id
              ? { ...v, version_number: trimmedTitle, sql_content: fieldSql }
              : v,
          ),
        )
      }
      setFormModal(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.')
    }
  }

  const handleConfirmDelete = async () => {
    setError(null)
    try {
      if (deleteTarget === 'category' && selectedCategory) {
        await deleteCategory(selectedCategory.id)
        setCategories((prev) =>
          prev.filter((c) => c.id !== selectedCategory.id),
        )
        setSelectedCategoryId(null)
      } else if (deleteTarget === 'request' && selectedRequest) {
        await deleteQuery(selectedRequest.id)
        setRequests((prev) => prev.filter((r) => r.id !== selectedRequest.id))
        setSelectedRequestId(null)
      } else if (deleteTarget === 'version' && selectedVersion) {
        await deleteVersion(selectedVersion.id)
        setVersions((prev) => prev.filter((v) => v.id !== selectedVersion.id))
        setSelectedVersionId(null)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de la suppression.',
      )
    } finally {
      setDeleteTarget(null)
    }
  }

  const getDeleteMessage = () => {
    if (deleteTarget === 'category' && selectedCategory) {
      return `Voulez-vous vraiment supprimer la catégorie « ${selectedCategory.name} » ?`
    }
    if (deleteTarget === 'request' && selectedRequest) {
      return `Voulez-vous vraiment supprimer la requête « ${selectedRequest.title} » ?`
    }
    if (deleteTarget === 'version' && selectedVersion) {
      return `Voulez-vous vraiment supprimer la version « ${selectedVersion.version_number} » ?`
    }
    return ''
  }

  return (
    <div className="workspace">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

      <main className="main-content">
        <section className="versions-card">
          <div className="versions-header">
            <div>
              <h2 className="auth-heading">Liste des Versions</h2>
              <p className="auth-subheading">
                Gérez les catégories, les requêtes qui vous concernent et leurs
                versions.
              </p>
            </div>
            <div className="log-search">
              <Input
                id="versions-search"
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

          <div className="versions-layout">
            <div className="versions-panel">
              <div className="permissions-list-header">
                <span>Catégories</span>
              </div>
              <div className="permissions-list-body">
                {filteredCategories.length === 0 ? (
                  <div className="empty-state">Aucune catégorie.</div>
                ) : (
                  filteredCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`permissions-user-row ${selectedCategoryId === cat.id ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedCategoryId((prev) =>
                          prev === cat.id ? null : cat.id,
                        )
                        setSelectedRequestId(null)
                        setSelectedVersionId(null)
                      }}
                    >
                      {cat.name}
                    </button>
                  ))
                )}
              </div>
              <div className="panel-actions">
                <Button
                  variant="primary"
                  onClick={() => openFormModal('category', 'create')}
                >
                  Créer
                </Button>
                <Button
                  variant="secondary"
                  disabled={!selectedCategory}
                  onClick={() => openFormModal('category', 'edit')}
                >
                  Modifier
                </Button>
                <Button
                  variant="icon-danger"
                  disabled={!selectedCategory}
                  title="Supprimer catégorie"
                  onClick={() => setDeleteTarget('category')}
                >
                  ×
                </Button>
              </div>
            </div>

            <div className="versions-panel">
              <div className="permissions-list-header">
                <span>Requêtes</span>
              </div>
              <DataTable
                columns={VERSION_REQUEST_COLUMNS}
                rows={filteredRequests.map((r) => ({
                  Titre: r.title,
                  Auteur: r.author_name,
                  Date: new Date(r.created_at).toLocaleDateString('fr-FR'),
                }))}
                selectedRowIndex={selectedRequestIndex}
                onRowClick={(index) => {
                  const target = filteredRequests[index]
                  if (!target) return
                  setSelectedRequestId((prev) =>
                    prev === target.id ? null : target.id,
                  )
                  setSelectedVersionId(null)
                }}
                emptyMessage="Aucune requête."
              />
              <div className="panel-actions">
                <Button
                  variant="secondary"
                  disabled={!selectedRequest}
                  onClick={() => openFormModal('request', 'edit')}
                >
                  Modifier
                </Button>
                <Button
                  variant="icon-danger"
                  disabled={!selectedRequest}
                  title="Supprimer requête"
                  onClick={() => setDeleteTarget('request')}
                >
                  ×
                </Button>
              </div>
            </div>

            <div className="versions-panel">
              <div className="permissions-list-header">
                <span>Versions</span>
              </div>
              <DataTable
                columns={VERSION_COLUMNS}
                rows={filteredVersions.map((v) => ({
                  Version: v.version_number,
                  Date: new Date(v.created_at).toLocaleDateString('fr-FR'),
                  Auteur: v.author_name,
                }))}
                selectedRowIndex={selectedVersionIndex}
                onRowClick={(index) => {
                  const target = filteredVersions[index]
                  if (!target) return
                  setSelectedVersionId((prev) =>
                    prev === target.id ? null : target.id,
                  )
                }}
                emptyMessage="Aucune version."
              />
              <div className="panel-actions">
                <Button
                  variant="secondary"
                  disabled={!selectedVersion}
                  onClick={() => openFormModal('version', 'edit')}
                >
                  Modifier
                </Button>
                <Button
                  variant="icon-danger"
                  disabled={!selectedVersion}
                  title="Supprimer version"
                  onClick={() => setDeleteTarget('version')}
                >
                  ×
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Modal
        isOpen={formModal !== null}
        title={
          formModal
            ? `${formModal.mode === 'create' ? 'Créer' : 'Modifier'} une ${ENTITY_LABELS[formModal.entity]}`
            : ''
        }
        onClose={() => setFormModal(null)}
      >
        <form className="auth-form" onSubmit={handleFormSubmit}>
          <Input
            id="modal-title"
            label={
              formModal?.entity === 'version'
                ? 'Numéro de version'
                : 'Nom / Titre'
            }
            type="text"
            placeholder={
              formModal?.entity === 'version' ? 'ex: v1.0' : 'Saisir...'
            }
            value={fieldTitle}
            onChange={(e) => setFieldTitle(e.target.value)}
          />

          {formModal?.entity === 'version' && (
            <div className="form-field">
              <label htmlFor="modal-sql">Contenu SQL</label>
              <textarea
                id="modal-sql"
                className="report-textarea"
                placeholder="SELECT ..."
                value={fieldSql}
                onChange={(e) => setFieldSql(e.target.value)}
              />
            </div>
          )}

          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setFormModal(null)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary">
              {formModal?.mode === 'create' ? 'Créer' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Confirmer la suppression"
        message={getDeleteMessage()}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

export default Versions
