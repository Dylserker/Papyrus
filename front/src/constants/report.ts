import type { ReportFormat } from '../types'

export const REPORT_DESTINATIONS = [
  { value: 'email', label: 'Email' },
  { value: 'directory', label: 'Répertoire' },
]

export const REPORT_DAYS = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
]

export const REPORT_MONTHS = [
  { value: '1', label: 'Janvier' },
  { value: '2', label: 'Février' },
  { value: '3', label: 'Mars' },
  { value: '4', label: 'Avril' },
  { value: '5', label: 'Mai' },
  { value: '6', label: 'Juin' },
  { value: '7', label: 'Juillet' },
  { value: '8', label: 'Août' },
  { value: '9', label: 'Septembre' },
  { value: '10', label: 'Octobre' },
  { value: '11', label: 'Novembre' },
  { value: '12', label: 'Décembre' },
]

export const REPORT_ORDINALS = [
  { value: '1', label: 'Premier' },
  { value: '2', label: 'Deuxième' },
  { value: '3', label: 'Troisième' },
  { value: '4', label: 'Quatrième' },
  { value: 'last', label: 'Dernier' },
]

export const REPORT_WEEKDAY_OPTIONS = REPORT_DAYS.map((d) => ({
  value: d,
  label: d,
}))

export const REPORT_FORMATS: ReportFormat[] = [
  'HTML',
  'Excel',
  'CSV',
  'PDF',
  'XML',
]
