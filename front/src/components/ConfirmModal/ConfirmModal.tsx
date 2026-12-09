import { Button } from '../Button/Button'
import { Modal } from '../Modal/Modal'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} size="sm">
      <p className="confirm-message">{message}</p>
      <div className="modal-actions">
        <Button variant="secondary" onClick={onCancel}>
          Non
        </Button>
        <Button variant="primary" onClick={onConfirm}>
          Oui, supprimer
        </Button>
      </div>
    </Modal>
  )
}
