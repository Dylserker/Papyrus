import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { DataTable } from '../../components/DataTable/DataTable'
import { Input } from '../../components/Input/Input'
import { Modal } from '../../components/Modal/Modal'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import '../Home/Home.css'

const REQUEST_COLUMNS = ['Titre', 'Auteur', 'Date']
const VERSION_COLUMNS = ['Version', 'Date', 'Auteur']

type EntityType = 'category' | 'request' | 'version'
type FormMode = 'create' | 'edit'

const ENTITY_LABELS: Record<EntityType, string> = {
  category: 'catégorie',
  request: 'requête',
  version: 'version',
}

function Versions() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [categories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const [formModal, setFormModal] = useState<{
    entity: EntityType
    mode: FormMode
  } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<EntityType | null>(null)

  // Champs de la modale Créer / Modifier
  const [fieldTitle, setFieldTitle] = useState('')
  const [fieldAuthor, setFieldAuthor] = useState('')
  const [fieldSql, setFieldSql] = useState('')

  const filteredCategories = categories.filter((c) =>
    c.toLowerCase().includes(search.toLowerCase()),
  )

  const openFormModal = (entity: EntityType, mode: FormMode) => {
    setFieldTitle('')
    setFieldAuthor('')
    setFieldSql('')
    setFormModal({ entity, mode })
  }

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFormModal(null)
  }

  const handleConfirmDelete = () => {
    setDeleteTarget(null)
  }

  return (
    <div className="workspace">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <main className="main-content">
        <section className="versions-card">
          <div className="versions-header">
            <div>
              <h2 className="auth-heading">Liste des Versions</h2>
              <p className="auth-subheading">
                Gérez les catégories, les requêtes et leurs différentes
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
                      key={cat}
                      type="button"
                      className={`permissions-user-row ${selectedCategory === cat ? 'selected' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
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
                  onClick={() => openFormModal('category', 'edit')}
                >
                  Modifier
                </Button>
                <Button
                  variant="icon-danger"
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
                columns={REQUEST_COLUMNS}
                rows={[]}
                emptyMessage="Aucune requête."
              />
              <div className="panel-actions">
                <Button
                  variant="primary"
                  onClick={() => openFormModal('request', 'create')}
                >
                  Créer
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => openFormModal('request', 'edit')}
                >
                  Modifier
                </Button>
                <Button
                  variant="icon-danger"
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
                rows={[]}
                emptyMessage="Aucune version."
              />
              <div className="panel-actions">
                <Button
                  variant="primary"
                  onClick={() => openFormModal('version', 'create')}
                >
                  Créer
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => openFormModal('version', 'edit')}
                >
                  Modifier
                </Button>
                <Button
                  variant="icon-danger"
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
              formModal?.entity === 'version' ? 'Numéro de version' : 'Nom / Titre'
            }
            type="text"
            placeholder={
              formModal?.entity === 'version' ? 'ex: v1.0' : 'Saisir...'
            }
            value={fieldTitle}
            onChange={(e) => setFieldTitle(e.target.value)}
          />

          {formModal?.entity !== 'category' && (
            <Input
              id="modal-author"
              label="Auteur"
              type="text"
              placeholder="Nom de l'auteur"
              value={fieldAuthor}
              onChange={(e) => setFieldAuthor(e.target.value)}
            />
          )}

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
        message={
          deleteTarget
            ? `Voulez-vous vraiment supprimer cette ${ENTITY_LABELS[deleteTarget]} ?`
            : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}

export default Versions
