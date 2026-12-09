interface DataTableProps {
  columns?: string[]
  rows?: Record<string, string | number | null>[]
  emptyMessage?: string
}

export function DataTable({
  columns = ['Résultats'],
  rows = [],
  emptyMessage = 'Aucune donnée à afficher pour le moment. Exécutez une requête SQL pour visualiser les résultats.',
}: DataTableProps) {
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        {rows.length > 0 && (
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {columns.map((col) => (
                  <td key={col}>{row[col] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        )}
      </table>
      {rows.length === 0 && <div className="empty-state">{emptyMessage}</div>}
    </div>
  )
}
