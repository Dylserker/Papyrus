export interface QueryTabItem {
  id: string
  title: string
}

interface QueryTabsProps {
  tabs: QueryTabItem[]
  activeTabId: string
  onSelect: (id: string) => void
  onClose: (id: string) => void
  onAdd: () => void
}

export function QueryTabs({
  tabs,
  activeTabId,
  onSelect,
  onClose,
  onAdd,
}: QueryTabsProps) {
  return (
    <div className="tabs-bar" role="tablist" aria-label="Onglets de requêtes">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tab"
          aria-selected={tab.id === activeTabId}
          className={`query-tab ${tab.id === activeTabId ? 'active' : ''}`}
          onClick={() => onSelect(tab.id)}
        >
          <span>{tab.title}</span>
          {tabs.length > 1 && (
            <button
              type="button"
              className="tab-close"
              aria-label={`Fermer ${tab.title}`}
              onClick={(e) => {
                e.stopPropagation()
                onClose(tab.id)
              }}
            >
              ×
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="add-tab-btn"
        onClick={onAdd}
        aria-label="Nouvel onglet"
        title="Nouvel onglet"
      >
        +
      </button>
    </div>
  )
}
