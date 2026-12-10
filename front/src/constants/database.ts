export const DB_SOURCES = [
  { value: 'Oracle', label: 'Oracle' },
  { value: 'SQL Server', label: 'SQL Server' },
  { value: 'MariaDB', label: 'MariaDB' },
]

export const DB_ENVIRONMENTS = [
  { value: 'Production', label: 'Production' },
  { value: 'Test', label: 'Test' },
  { value: 'Développement', label: 'Développement' },
]

export const DB_TYPES = [
  ...DB_SOURCES,
  { value: 'PostgreSQL', label: 'PostgreSQL' },
]
