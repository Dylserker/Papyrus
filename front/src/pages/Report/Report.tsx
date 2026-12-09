import { useState, type FormEvent } from 'react'
import { Button } from '../../components/Button/Button'
import { Input } from '../../components/Input/Input'
import { Select } from '../../components/Select/Select'
import { Sidebar } from '../../components/Sidebar/Sidebar'
import '../Home/Home.css'

type Destination = 'email' | 'directory'
type Periodicity = 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly'
type EndMode = 'never' | 'after' | 'date'
type ReportFormat = 'HTML' | 'Excel' | 'CSV' | 'PDF' | 'XML'

const DESTINATIONS = [
  { value: 'email', label: 'Email' },
  { value: 'directory', label: 'Répertoire' },
]

const DAYS = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
]

const MONTHS = [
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

const ORDINALS = [
  { value: '1', label: 'Premier' },
  { value: '2', label: 'Deuxième' },
  { value: '3', label: 'Troisième' },
  { value: '4', label: 'Quatrième' },
  { value: 'last', label: 'Dernier' },
]

const WEEKDAY_OPTIONS = DAYS.map((d) => ({ value: d, label: d }))

const FORMATS: ReportFormat[] = ['HTML', 'Excel', 'CSV', 'PDF', 'XML']

function Report() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [destination, setDestination] = useState<Destination>('email')
  const [periodicity, setPeriodicity] = useState<Periodicity>('weekly')
  const [interval, setInterval] = useState('1')
  const [selectedDays, setSelectedDays] = useState<string[]>(['Lundi'])
  const [monthlyMode, setMonthlyMode] = useState<'dayNumber' | 'weekday'>(
    'dayNumber',
  )
  const [monthDay, setMonthDay] = useState('1')
  const [monthOrdinal, setMonthOrdinal] = useState('1')
  const [monthWeekday, setMonthWeekday] = useState('Lundi')
  const [yearMonth, setYearMonth] = useState('1')
  const [yearDay, setYearDay] = useState('1')
  const [time, setTime] = useState('08:00')
  const [startDate, setStartDate] = useState('')
  const [endMode, setEndMode] = useState<EndMode>('never')
  const [occurrences, setOccurrences] = useState('10')
  const [endDate, setEndDate] = useState('')
  const [format, setFormat] = useState<ReportFormat>('Excel')

  // Email
  const [skipEmptyAttachment, setSkipEmptyAttachment] = useState(false)
  const [emailTo, setEmailTo] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')

  // Répertoire
  const [directoryPath, setDirectoryPath] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    )
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setFeedback(
      `Paramétrage du rapport (${format}, ${periodicity}) enregistré en local (non relié au backend).`,
    )
  }

  return (
    <div className="workspace">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <main className="main-content">
        <form className="report-card" onSubmit={handleSubmit} noValidate>
          <div className="report-header">
            <div>
              <h2 className="auth-heading">Envoi du Rapport</h2>
              <p className="auth-subheading">
                Configurez la destination, la périodicité et le format
                d&apos;export.
              </p>
            </div>

            <div className="report-dest">
              <Select
                id="report-destination"
                label="Destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value as Destination)}
                options={DESTINATIONS}
              />
            </div>
          </div>

          <div className="report-grid">
            <div className="report-section">
              <h3 className="section-title">Périodicité</h3>
              <div className="radio-list">
                {(
                  [
                    ['once', 'Une fois'],
                    ['daily', 'Quotidienne'],
                    ['weekly', 'Hebdomadaire'],
                    ['monthly', 'Mensuelle'],
                    ['yearly', 'Annuelle'],
                  ] as const
                ).map(([value, label]) => (
                  <label key={value} className="radio-item">
                    <input
                      type="radio"
                      name="periodicity"
                      checked={periodicity === value}
                      onChange={() => setPeriodicity(value)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="periodicity-details">
                {periodicity !== 'once' && (
                  <Input
                    id="report-interval"
                    label={
                      periodicity === 'daily'
                        ? 'Tous les (jours)'
                        : periodicity === 'weekly'
                          ? 'Toutes les (semaines)'
                          : periodicity === 'monthly'
                            ? 'Tous les (mois)'
                            : 'Tous les (ans)'
                    }
                    type="number"
                    min="1"
                    value={interval}
                    onChange={(e) => setInterval(e.target.value)}
                  />
                )}

                {periodicity === 'weekly' && (
                  <div className="days-grid">
                    {DAYS.map((day) => (
                      <label key={day} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={selectedDays.includes(day)}
                          onChange={() => toggleDay(day)}
                        />
                        <span>{day}</span>
                      </label>
                    ))}
                  </div>
                )}

                {periodicity === 'monthly' && (
                  <div className="monthly-options">
                    <div className="radio-list">
                      <label className="radio-item">
                        <input
                          type="radio"
                          name="monthlyMode"
                          checked={monthlyMode === 'dayNumber'}
                          onChange={() => setMonthlyMode('dayNumber')}
                        />
                        <span>Par numéro du jour</span>
                      </label>

                      <label className="radio-item">
                        <input
                          type="radio"
                          name="monthlyMode"
                          checked={monthlyMode === 'weekday'}
                          onChange={() => setMonthlyMode('weekday')}
                        />
                        <span>Par jour de la semaine</span>
                      </label>
                    </div>

                    <div className="monthly-fields">
                      {monthlyMode === 'dayNumber' ? (
                        <Input
                          id="month-day"
                          label="Jour du mois (1-31)"
                          type="number"
                          min="1"
                          max="31"
                          value={monthDay}
                          onChange={(e) => setMonthDay(e.target.value)}
                        />
                      ) : (
                        <>
                          <Select
                            id="month-ordinal"
                            label="Occurrence"
                            value={monthOrdinal}
                            onChange={(e) => setMonthOrdinal(e.target.value)}
                            options={ORDINALS}
                          />
                          <Select
                            id="month-weekday"
                            label="Jour"
                            value={monthWeekday}
                            onChange={(e) => setMonthWeekday(e.target.value)}
                            options={WEEKDAY_OPTIONS}
                          />
                        </>
                      )}
                    </div>
                  </div>
                )}

                {periodicity === 'yearly' && (
                  <>
                    <Input
                      id="year-day"
                      label="Jour (1-31)"
                      type="number"
                      min="1"
                      max="31"
                      value={yearDay}
                      onChange={(e) => setYearDay(e.target.value)}
                    />
                    <Select
                      id="year-month"
                      label="Mois"
                      value={yearMonth}
                      onChange={(e) => setYearMonth(e.target.value)}
                      options={MONTHS}
                    />
                  </>
                )}

                <Input
                  id="report-time"
                  label="À (heure)"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Plage périodique</h3>
              <Input
                id="report-start"
                label="Début"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />

              <div className="radio-list">
                <label className="radio-item">
                  <input
                    type="radio"
                    name="endMode"
                    checked={endMode === 'never'}
                    onChange={() => setEndMode('never')}
                  />
                  <span>Pas de fin</span>
                </label>

                <label className="radio-item">
                  <input
                    type="radio"
                    name="endMode"
                    checked={endMode === 'after'}
                    onChange={() => setEndMode('after')}
                  />
                  <span>Fin après (occurrences)</span>
                </label>

                <label className="radio-item">
                  <input
                    type="radio"
                    name="endMode"
                    checked={endMode === 'date'}
                    onChange={() => setEndMode('date')}
                  />
                  <span>Fin le</span>
                </label>
              </div>

              <div className="end-mode-details">
                {endMode === 'after' && (
                  <Input
                    id="report-occurrences"
                    label="Nombre d'occurrences"
                    type="number"
                    min="1"
                    value={occurrences}
                    onChange={(e) => setOccurrences(e.target.value)}
                  />
                )}
                {endMode === 'date' && (
                  <Input
                    id="report-end-date"
                    label="Date de fin"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                )}
              </div>
            </div>

            <div className="report-section">
              <h3 className="section-title">Format</h3>
              <div className="radio-list">
                {FORMATS.map((fmt) => (
                  <label key={fmt} className="radio-item">
                    <input
                      type="radio"
                      name="format"
                      checked={format === fmt}
                      onChange={() => setFormat(fmt)}
                    />
                    <span>{fmt}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {destination === 'email' ? (
            <div className="report-section report-destination-box">
              <div className="email-header-row">
                <h3 className="section-title">Paramètres Email</h3>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={skipEmptyAttachment}
                    onChange={(e) => setSkipEmptyAttachment(e.target.checked)}
                  />
                  <span>Ne pas envoyer de PJ si aucun résultat</span>
                </label>
              </div>

              <div className="import-grid">
                <Input
                  id="email-to"
                  label="À"
                  type="email"
                  placeholder="destinataire@entreprise.com"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                />
                <Input
                  id="email-subject"
                  label="Objet"
                  type="text"
                  placeholder="Rapport SQL"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="email-body">Message</label>
                <textarea
                  id="email-body"
                  className="report-textarea"
                  placeholder="Contenu du message..."
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="report-section report-destination-box">
              <h3 className="section-title">Paramètres Répertoire</h3>
              <Input
                id="dir-path"
                label="Chemin du répertoire"
                type="text"
                placeholder="/chemin/vers/rapports"
                value={directoryPath}
                onChange={(e) => setDirectoryPath(e.target.value)}
              />
            </div>
          )}

          {feedback && (
            <div className="feedback-banner success" role="status">
              {feedback}
            </div>
          )}

          <div className="import-actions">
            <Button type="submit" variant="primary">
              Envoyer
            </Button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default Report
