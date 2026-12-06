import { formatDateTime, recurrenceLabel } from '../lib/dates.js'

export default function EventDetail({ event, currentUserId, onClose, onEdit, onDelete }) {
  if (!event) return null // Null Safety exit, in case of the event not existing yet

  const owned = event.owner_id === currentUserId
  // Checks whether the current user owns this event
  const reminder = event.reminders?.[0]
  // Sets reminder to the first reminder of a given event

  return (
    <section className="detail-card">
      <header className="detail-head">
        <div>
          <p className="kicker">Your event</p>
          <h2>{event.title}</h2>
        </div>
        <button type="button" className="btn btn-outline" onClick={onClose}>
          Close
        </button>
        {owned && (
          <button type="button" className="btn btn-primary" onClick={() => onEdit?.(event)}>
            Edit event
          </button>
        )}
        {owned && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              if (window.confirm('Delete this event?')) onDelete?.(event.event_id)
            }}
          >
            Delete event
          </button>
        )}
      </header>
      <p>
        <strong>
          {formatDateTime(event.start_time)} – {formatDateTime(event.end_time)}
        </strong>
      </p>
      <dl className="meta">
        <div>
          <dt>Location</dt>
          <dd>{event.location || '—'}</dd>
        </div>
        <div>
          <dt>Owner</dt>
          <dd>{event.owner_name}</dd>
        </div>
        <div>
          <dt>Repeats</dt>
          <dd>{recurrenceLabel(event.recurrence_rule)}</dd>
        </div>
        <div>
          <dt>Reminder</dt>
          <dd>{reminder ? `${formatDateTime(reminder.reminder_time)} · ${reminder.reminder_type}` : '—'}</dd>
        </div>
      </dl>
      {event.description && <p className="notes">{event.description}</p>}
    </section>
  )
}

// Remaining code renders the event details UI element on the right side of the overall UI
