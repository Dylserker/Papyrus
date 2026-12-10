import { KEY_CODES } from '../../constants'
import type { ParameterType, QueryParameter } from '../../types'
import { Button } from '../Button/Button'

interface QueryParametersProps {
  parameters: QueryParameter[]
  onAdd: () => void
  onEdit: (param: QueryParameter) => void
  onDelete: (param: QueryParameter) => void
  onDeleteAll: () => void
  onChangeValue: (id: string, value: string) => void
  onChangeKeyCode: (id: string, keyCode: string) => void
  onToggleKeyCode: (id: string) => void
}

function getInputProps(type: ParameterType) {
  switch (type) {
    case 'number':
      return { inputType: 'number', step: '1', placeholder: '0' }
    case 'decimal':
      return { inputType: 'number', step: 'any', placeholder: '0.00' }
    case 'currency':
      return { inputType: 'number', step: '0.01', placeholder: '0.00 €' }
    case 'date':
      return { inputType: 'date', step: undefined, placeholder: '' }
    default:
      return { inputType: 'text', step: undefined, placeholder: 'Valeur...' }
  }
}

export function QueryParameters({
  parameters,
  onAdd,
  onEdit,
  onDelete,
  onDeleteAll,
  onChangeValue,
  onChangeKeyCode,
  onToggleKeyCode,
}: QueryParametersProps) {
  return (
    <section className="params-card" aria-label="Paramètres de la requête">
      <div className="params-toolbar">
        <div className="params-title-group">
          <span className="params-title">Paramètres</span>
          {parameters.length === 0 && (
            <span className="params-empty">
              Aucun paramètre défini pour cet onglet.
            </span>
          )}
        </div>

        <div className="icon-actions">
          <Button
            variant="icon"
            onClick={onAdd}
            title="Ajouter un paramètre"
            aria-label="Ajouter un paramètre"
          >
            +
          </Button>
          <Button
            variant="icon-danger"
            disabled={parameters.length === 0}
            onClick={onDeleteAll}
            title="Supprimer tous les paramètres"
            aria-label="Supprimer tous les paramètres"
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
      </div>

      {parameters.length > 0 && (
        <div className="params-grid">
          {parameters.map((param) => {
            const { inputType, step, placeholder } = getInputProps(param.type)
            return (
              <div key={param.id} className="param-item">
                <div className="param-item-header">
                  <span className="param-label" title={param.label}>
                    {param.label}
                  </span>
                  <label
                    className="checkbox-label"
                    title="Utiliser un code clé"
                  >
                    <input
                      type="checkbox"
                      checked={param.useKeyCode}
                      onChange={() => onToggleKeyCode(param.id)}
                      aria-label={`Code clé pour ${param.label}`}
                    />
                    <span className="param-keycode-label">Code clé</span>
                  </label>
                </div>

                <div className="param-item-body">
                  {param.useKeyCode ? (
                    <select
                      className="param-value-input"
                      value={param.keyCode}
                      onChange={(e) => onChangeKeyCode(param.id, e.target.value)}
                      aria-label={`Code clé de ${param.label}`}
                    >
                      {KEY_CODES.map((code) => (
                        <option key={code.value} value={code.value}>
                          {code.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={inputType}
                      step={step}
                      className="param-value-input"
                      placeholder={placeholder}
                      value={param.value}
                      onChange={(e) => onChangeValue(param.id, e.target.value)}
                    />
                  )}
                  <Button
                    variant="icon"
                    onClick={() => onEdit(param)}
                    title={`Modifier ${param.label}`}
                    aria-label={`Modifier ${param.label}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Button>
                  <Button
                    variant="icon-danger"
                    onClick={() => onDelete(param)}
                    title={`Supprimer ${param.label}`}
                    aria-label={`Supprimer ${param.label}`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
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
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
