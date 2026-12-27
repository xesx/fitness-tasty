import './EntryActions.css'

type EntryActionsProps = {
  disabled: boolean
  editLabel?: string
  deleteLabel?: string
  onEdit: () => void
  onDelete: () => void
}

export function EntryActions({
  disabled,
  editLabel = 'Редактировать',
  deleteLabel = 'Удалить',
  onEdit,
  onDelete,
}: EntryActionsProps) {
  return (
    <div className="entry-actions">
      <button
        aria-label={editLabel}
        title="Редактировать"
        type="button"
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={onEdit}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
        </svg>
      </button>
      <button
        aria-label={deleteLabel}
        title="Удалить"
        type="button"
        aria-haspopup="dialog"
        disabled={disabled}
        className="entry-actions__delete"
        onClick={onDelete}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 6h18M9 6V3h6v3M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />
        </svg>
      </button>
    </div>
  )
}
