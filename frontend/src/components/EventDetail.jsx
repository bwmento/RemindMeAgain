import { formatDateTime, recurrenceLabel } from '../lib/dates.js'

const RSVP_OPTIONS = [
  { id: 'attending', label: 'Attending' },
  { id: 'maybe', label: 'Maybe' },
  { id: 'declined', label: 'Declined' },
]

// Forms list of RSVP options, defining IDs and labels for each. 

export default function EventDetail({ event, currentUserId, onClose, onEdit, onDelete, onRsvp }) {
  if (!event) return null // Null Safety exit, in case of the event not existing yet

  const owned = event.owner_id === currentUserId
  // Checks whether event owner is the current user, helps identify shared events from others, sets results to owned
  const invitation = event.invitations?.find((item) => item.user_id === currentUserId)
  // Finds user invites from a given event invites list, if the user is among them
  const reminder = event.reminders?.[0]
  // Sets reminder to the first reminder of a given event

  return (
    <section className="detail-card">
      <header className="detail-head">
        <div>
          <p className="kicker">{owned ? 'Your event' : 'Shared event'}</p>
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

      {invitation && (
        <>
          <h3>Your RSVP</h3>
          <div className="filters">
            {RSVP_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`filter ${(event.rsvp?.status || invitation.status) === option.id ? 'on' : ''}`}
                onClick={() => onRsvp?.(event.event_id, option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}

      {event.invitations?.length > 0 && (
        <>
          <h3>Invitations</h3>
          <ul className="invite-list">
            {event.invitations.map((person) => (
              <li key={person.invitation_id}>
                <span>{person.name}</span>
                <span className="pill">{person.status}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

// Remaining code renders the event details UI element on the right side of the overall UI
