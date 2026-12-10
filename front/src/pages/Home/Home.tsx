import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { ConfirmModal } from '../../components/ConfirmModal/ConfirmModal'
import { DataTable } from '../../components/DataTable/DataTable'
import { Input } from '../../components/Input/Input'
import { Modal } from '../../components/Modal/Modal'
import { QueryParameters } from '../../components/QueryParameters/QueryParameters'
import { QueryTabs } from '../../components/QueryTabs/QueryTabs'
import { Select } from '../../components/Select/Select'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import {
  DB_ENVIRONMENTS,
  DB_SOURCES,
  KEY_CODES,
  PARAMETER_TYPES,
} from '../../constants'
import { useQueryTabs, useSidebar } from '../../hooks'
import {
  createParameter,
  createQuery,
  createVersion,
  executeQuery,
  updateQuery,
} from '../../services'
import type { ParameterType, QueryParameter } from '../../types'
import './Home.css'

interface TabResult {
  columns: string[]
  rows: Record<string, string | number | null>[]
  debugLog: string
}

function Home() {
  const { sidebarOpen, toggleSidebar } = useSidebar()
  const {
    tabs,
    activeTab,
    setActiveTabId,
    addTab,
    closeTab,
    updateActiveTab,
    addParameter,
    updateParameter,
    deleteParameter,
    clearParameters,
  } = useQueryTabs()

  const [savedIds, setSavedIds] = useState<Record<string, number>>({})
  const [resultsByTab, setResultsByTab] = useState<Record<string, TabResult>>(
    {},
  )
  const [busyAction, setBusyAction] = useState<'save' | 'run' | null>(null)

  const [paramModal, setParamModal] = useState<{
    mode: 'create' | 'edit'
    targetId?: string
  } | null>(null)
  const [paramLabel, setParamLabel] = useState('')
  const [paramType, setParamType] = useState<ParameterType>('text')
  const [paramDefaultValue, setParamDefaultValue] = useState('')
  const [paramUseKeyCode, setParamUseKeyCode] = useState(false)
  const [paramKeyCode, setParamKeyCode] = useState<string>(KEY_CODES[0].value)

  const [deleteTarget, setDeleteTarget] = useState<
    { kind: 'one'; param: QueryParameter } | { kind: 'all' } | null
  >(null)

  const currentResult = resultsByTab[activeTab.id]

  const setTabDebug = (message: string) => {
    setResultsByTab((prev) => ({
      ...prev,
      [activeTab.id]: {
        columns: prev[activeTab.id]?.columns ?? ['Résultats'],
        rows: prev[activeTab.id]?.rows ?? [],
        debugLog: message,
      },
    }))
  }

  const handleSave = async () => {
    setBusyAction('save')
    try {
      let queryId = savedIds[activeTab.id]
      if (!queryId) {
        const res = await createQuery({
          title: activeTab.title,
          source: activeTab.source,
          environment: activeTab.environment,
          rowLimit: Number(activeTab.rowLimit) || 1000,
          sqlContent: activeTab.sql,
        })
        queryId = res.query.id
        setSavedIds((prev) => ({ ...prev, [activeTab.id]: queryId }))
        for (const p of activeTab.parameters) {
          await createParameter(queryId, {
            label: p.label,
            fieldType: p.type,
            defaultValue: p.value,
            useKeyCode: p.useKeyCode,
            keyCode: p.keyCode,
          })
        }
      } else {
        await updateQuery(queryId, {
          title: activeTab.title,
          source: activeTab.source,
          environment: activeTab.environment,
          rowLimit: Number(activeTab.rowLimit) || 1000,
        })
        await createVersion(queryId, {
          versionNumber: `v${new Date().toLocaleTimeString('fr-FR')}`,
          sqlContent: activeTab.sql,
        })
      }
      setTabDebug(`Requête "${activeTab.title}" enregistrée (ID #${queryId}).`)
    } catch (err) {
      setTabDebug(
        err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.',
      )
      updateActiveTab({ viewMode: 'debug' })
    } finally {
      setBusyAction(null)
    }
  }

  const handleExecute = async () => {
    setBusyAction('run')
    try {
      const payload: Parameters<typeof executeQuery>[0] = {
        sql: activeTab.sql,
        source: activeTab.source,
        rowLimit: Number(activeTab.rowLimit) || 1000,
      }
      const existingId = savedIds[activeTab.id]
      if (existingId) payload.queryId = existingId

      const res = await executeQuery(payload)
      setResultsByTab((prev) => ({
        ...prev,
        [activeTab.id]: {
          columns: res.columns,
          rows: res.rows,
          debugLog: res.message,
        },
      }))
      updateActiveTab({ viewMode: 'visualisation' })
    } catch (err) {
      setTabDebug(
        err instanceof Error ? err.message : "Erreur lors de l'exécution.",
      )
      updateActiveTab({ viewMode: 'debug' })
    } finally {
      setBusyAction(null)
    }
  }

  const openCreateParam = () => {
    setParamLabel('')
    setParamType('text')
    setParamDefaultValue('')
    setParamUseKeyCode(false)
    setParamKeyCode(KEY_CODES[0].value)
    setParamModal({ mode: 'create' })
  }

  const openEditParam = (param: QueryParameter) => {
    setParamLabel(param.label)
    setParamType(param.type)
    setParamDefaultValue(param.value)
    setParamUseKeyCode(param.useKeyCode)
    setParamKeyCode(param.keyCode)
    setParamModal({ mode: 'edit', targetId: param.id })
  }

  const handleParamSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = paramLabel.trim()
    if (!trimmed || !paramModal) return

    if (paramModal.mode === 'create') {
      addParameter({
        id: `param-${Date.now()}`,
        label: trimmed,
        type: paramType,
        value: paramDefaultValue,
        useKeyCode: paramUseKeyCode,
        keyCode: paramKeyCode,
      })
    } else if (paramModal.targetId) {
      updateParameter(paramModal.targetId, {
        label: trimmed,
        type: paramType,
        value: paramDefaultValue,
        useKeyCode: paramUseKeyCode,
        keyCode: paramKeyCode,
      })
    }

    setParamModal(null)
  }

  const handleConfirmDeleteParam = () => {
    if (!deleteTarget) return
    if (deleteTarget.kind === 'all') {
      clearParameters()
    } else {
      deleteParameter(deleteTarget.param.id)
    }
    setDeleteTarget(null)
  }

  return (
    <div className="workspace">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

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
                {DB_SOURCES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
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
                {DB_ENVIRONMENTS.map((env) => (
                  <option key={env.value} value={env.value}>
                    {env.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <QueryParameters
          parameters={activeTab.parameters}
          onAdd={openCreateParam}
          onEdit={openEditParam}
          onDelete={(param) => setDeleteTarget({ kind: 'one', param })}
          onDeleteAll={() => setDeleteTarget({ kind: 'all' })}
          onChangeValue={(id, value) => updateParameter(id, { value })}
          onChangeKeyCode={(id, keyCode) => updateParameter(id, { keyCode })}
          onToggleKeyCode={(id) => {
            const target = activeTab.parameters.find((p) => p.id === id)
            if (target) updateParameter(id, { useKeyCode: !target.useKeyCode })
          }}
        />

        <section className="viewer-card">
          {activeTab.viewMode === 'visualisation' && (
            <DataTable
              columns={currentResult?.columns}
              rows={currentResult?.rows}
            />
          )}

          {activeTab.viewMode === 'sql' && (
            <textarea
              className="sql-editor"
              placeholder="Saisissez votre requête SQL ici..."
              value={activeTab.sql}
              onChange={(e) => updateActiveTab({ sql: e.target.value })}
            />
          )}

          {activeTab.viewMode === 'debug' && (
            <div className="empty-state">
              {currentResult?.debugLog || "Journal d'exécution vide."}
            </div>
          )}
        </section>

        <footer className="bottom-bar">
          <div className="view-tabs" role="tablist" aria-label="Mode d'affichage">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab.viewMode === 'visualisation'}
              className={`view-tab ${activeTab.viewMode === 'visualisation' ? 'active' : ''}`}
              onClick={() => updateActiveTab({ viewMode: 'visualisation' })}
            >
              Visualisation
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab.viewMode === 'sql'}
              className={`view-tab ${activeTab.viewMode === 'sql' ? 'active' : ''}`}
              onClick={() => updateActiveTab({ viewMode: 'sql' })}
            >
              SQL
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab.viewMode === 'debug'}
              className={`view-tab ${activeTab.viewMode === 'debug' ? 'active' : ''}`}
              onClick={() => updateActiveTab({ viewMode: 'debug' })}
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
                value={activeTab.rowLimit}
                onChange={(e) => updateActiveTab({ rowLimit: e.target.value })}
              />
            </label>

            <Button
              variant="secondary"
              disabled={busyAction !== null}
              onClick={handleSave}
            >
              {busyAction === 'save' ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
            <Button
              variant="primary"
              disabled={busyAction !== null}
              onClick={handleExecute}
            >
              {busyAction === 'run' ? 'Exécution...' : 'Exécuter Requête'}
            </Button>
          </div>
        </footer>
      </main>

      <Modal
        isOpen={paramModal !== null}
        title={
          paramModal?.mode === 'create'
            ? 'Ajouter un paramètre'
            : 'Modifier le paramètre'
        }
        onClose={() => setParamModal(null)}
        size="sm"
      >
        <form className="auth-form" onSubmit={handleParamSubmit}>
          <Input
            id="param-label"
            label="Libellé"
            type="text"
            placeholder="ex: Date début"
            value={paramLabel}
            onChange={(e) => setParamLabel(e.target.value)}
          />

          <Select
            id="param-type"
            label="Type de champ"
            value={paramType}
            onChange={(e) => setParamType(e.target.value as ParameterType)}
            options={PARAMETER_TYPES}
          />

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={paramUseKeyCode}
              onChange={(e) => setParamUseKeyCode(e.target.checked)}
            />
            <span>Utiliser un code clé</span>
          </label>

          {paramUseKeyCode ? (
            <Select
              id="param-keycode"
              label="Code clé"
              value={paramKeyCode}
              onChange={(e) => setParamKeyCode(e.target.value)}
              options={KEY_CODES}
            />
          ) : (
            <Input
              id="param-default"
              label="Valeur"
              type={
                paramType === 'decimal' || paramType === 'currency'
                  ? 'number'
                  : paramType
              }
              step={
                paramType === 'decimal'
                  ? 'any'
                  : paramType === 'currency'
                    ? '0.01'
                    : undefined
              }
              placeholder="Valeur par défaut..."
              value={paramDefaultValue}
              onChange={(e) => setParamDefaultValue(e.target.value)}
            />
          )}

          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setParamModal(null)}>
              Annuler
            </Button>
            <Button type="submit" variant="primary">
              {paramModal?.mode === 'create' ? 'Ajouter' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Confirmer la suppression"
        message={
          deleteTarget?.kind === 'all'
            ? 'Voulez-vous vraiment supprimer tous les paramètres de cet onglet ?'
            : deleteTarget?.kind === 'one'
              ? `Voulez-vous vraiment supprimer le paramètre « ${deleteTarget.param.label} » ?`
              : ''
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDeleteParam}
      />
    </div>
  )
}

export default Home
