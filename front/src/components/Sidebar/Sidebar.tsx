import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { REPORT_FORMATS } from '../../constants'
import { clearAuthSession, getAuthUser } from '../../services'
import type { ReportFormat } from '../../types'
import { Button } from '../Button/Button'
import { Modal } from '../Modal/Modal'

interface SidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const currentUser = getAuthUser()
  const [exportOpen, setExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<ReportFormat>('HTML')

  const handleLogout = () => {
    clearAuthSession()
    navigate('/login')
  }
  return (
    <aside className={`sidebar ${isOpen ? '' : 'collapsed'}`}>
      <div className="sidebar-top">
        <div className="sidebar-header">
          {isOpen && (
            <div className="sidebar-brand">
              <div className="sidebar-logo" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 4h9l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 12h6M9 16h4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <span className="sidebar-title">Papyrus</span>
            </div>
          )}
          <button
            type="button"
            className="hamburger-btn"
            onClick={onToggle}
            aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            title={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 6h16M4 12h16M4 18h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Navigation principale">
          <button
            type="button"
            className={`nav-item ${pathname === '/' ? 'active' : ''}`}
            onClick={() => navigate('/')}
            title="Requêtes"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 6h16M4 12h10M4 18h7"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            {isOpen && <span>Requêtes</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${pathname === '/import-bdd' ? 'active' : ''}`}
            onClick={() => navigate('/import-bdd')}
            title="Import BDD"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <ellipse
                cx="12"
                cy="6"
                rx="7"
                ry="3"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
            {isOpen && <span>Import BDD</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${pathname === '/log' ? 'active' : ''}`}
            onClick={() => navigate('/log')}
            title="Log"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="12"
                r="8"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M12 8v4l3 2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            {isOpen && <span>Log</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${pathname === '/droits' ? 'active' : ''}`}
            onClick={() => navigate('/droits')}
            title="Gestion des Droits"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            {isOpen && <span>Gestion des Droits</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${pathname === '/rapport' ? 'active' : ''}`}
            onClick={() => navigate('/rapport')}
            title="Envoi du Rapport"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <rect
                x="3"
                y="5"
                width="18"
                height="14"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="m4 7 8 6 8-6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            {isOpen && <span>Envoi du Rapport</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${pathname === '/rapports-en-cours' ? 'active' : ''}`}
            onClick={() => navigate('/rapports-en-cours')}
            title="Rapports en cours"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 6v6l4 2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M21 12a9 9 0 1 1-2.64-6.36"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            {isOpen && <span>Rapports en cours</span>}
          </button>

          <button
            type="button"
            className="nav-item"
            onClick={() => setExportOpen(true)}
            title="Exporter"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isOpen && <span>Exporter</span>}
          </button>

          <button
            type="button"
            className={`nav-item ${pathname === '/versions' ? 'active' : ''}`}
            onClick={() => navigate('/versions')}
            title="Liste des Versions"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            {isOpen && <span>Liste des Versions</span>}
          </button>

          {currentUser?.role === 'super_admin' && (
            <button
              type="button"
              className={`nav-item ${pathname === '/admin' ? 'active' : ''}`}
              onClick={() => navigate('/admin')}
              title="Super Admin"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle
                  cx="12"
                  cy="8"
                  r="4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M4 20a8 8 0 0 1 16 0"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              {isOpen && <span>Super Admin</span>}
            </button>
          )}
        </nav>
      </div>

      <div className="sidebar-footer">
        <button
          type="button"
          className="nav-item logout"
          onClick={handleLogout}
          title="Se déconnecter"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {isOpen && <span>Se déconnecter</span>}
        </button>
      </div>
      <Modal
        isOpen={exportOpen}
        title="Exporter"
        onClose={() => setExportOpen(false)}
        size="sm"
      >
        <p className="confirm-message">
          En quel format voulez-vous l&apos;export de votre requête ?
        </p>
        <div className="radio-list">
          {REPORT_FORMATS.map((fmt) => (
            <label key={fmt} className="radio-item">
              <input
                type="radio"
                name="exportFormat"
                checked={exportFormat === fmt}
                onChange={() => setExportFormat(fmt)}
              />
              <span>{fmt}</span>
            </label>
          ))}
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={() => setExportOpen(false)}>
            Annuler
          </Button>
          <Button variant="primary" onClick={() => setExportOpen(false)}>
            Exporter
          </Button>
        </div>
      </Modal>
    </aside>
  )
}
