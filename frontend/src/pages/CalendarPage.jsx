import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSession } from '../auth.jsx'
import AppShell from '../components/AppShell.jsx'
import EventDetail from '../components/EventDetail.jsx'
import EventForm from '../components/EventForm.jsx'
import MonthGrid from '../components/MonthGrid.jsx'
import { api } from '../lib/api.js'
import { buildMonthCells, dateKey, eventOccursOn, formatDateTime, formatDayLabel, formatMonthLabel, parseDateTime } from '../lib/dates.js'

export default function CalendarPage() {
  const { getToken } = useSession()
  const getTokenRef = useRef(getToken)
  getTokenRef.current = getToken
  const today = new Date()
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [openForm, setOpenForm] = useState(false)
  const [pickedDay, setPickedDay] = useState(dateKey(today))
  const [editingEvent, setEditingEvent] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [user, setUser] = useState(null)
  const [events, setEvents] = useState([])
  const [reminders, setReminders] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const token = await getTokenRef.current()
    const [eventData, reminderData] = await Promise.all([
      api('/api/events', { token }),
      api('/api/reminders', { token }),
    ])
    setUser(eventData.user)
    setEvents(eventData.events.filter((event) => event.owner_id === eventData.user.user_id))
    setReminders(reminderData.reminders)
    setError('')
  }, [])

  useEffect(() => {
    load().catch((loadError) => setError(loadError.message))
  }, [load])

  const cells = useMemo(
    () => buildMonthCells(cursor.year, cursor.month, events),
    [cursor.month, cursor.year, events],
  )
  const monthLabel = formatMonthLabel(cursor.year, cursor.month)
  const pickedDate = parseDateTime(`${pickedDay} 00:00:00`)
  const dayEvents = events.filter((event) => eventOccursOn(event, pickedDate))
  const selected = events.find((event) => event.event_id === selectedId) || null

  function shiftMonth(amount) {
    const next = new Date(cursor.year, cursor.month + amount, 1)
    setCursor({ year: next.getFullYear(), month: next.getMonth() })
    setPickedDay(dateKey(next))
    setSelectedId(null)
  }

  async function handleSaveEvent(payload) {
    const token = await getToken()
    const path = editingEvent ? `/api/events/${editingEvent.event_id}` : '/api/events'
    await api(path, { token, method: editingEvent ? 'PUT' : 'POST', body: payload })
    setEditingEvent(null)
    setSelectedId(null)
    await load()
  }

  async function handleDeleteEvent(eventId) {
    const token = await getToken()
    await api(`/api/events/${eventId}`, { token, method: 'DELETE' })
    setSelectedId(null)
    await load()
  }

  const rail = (
    <aside className="rail">
      {selected ? (
        <EventDetail
          event={selected}
          currentUserId={user?.user_id}
          onClose={() => setSelectedId(null)}
          onDelete={handleDeleteEvent}
          onEdit={(event) => {
            setEditingEvent(event)
            setSelectedId(null)
            setOpenForm(true)
          }}
        />
      ) : (
        <>
          <h2 className="rail-title">{formatDayLabel(pickedDay)}</h2>
          {dayEvents.length === 0 ? (
            <div className="empty">Nothing on this day.</div>
          ) : (
            dayEvents.map((item) => (
              <button key={item.event_id} type="button" className="reminder clickable" onClick={() => setSelectedId(item.event_id)}>
                <time>{formatDateTime(item.start_time)}</time>
                <strong>{item.title}</strong>
                <span className="fine tight">{item.location || item.owner_name}</span>
              </button>
            ))
          )}
        </>
      )}
      <h2 className="rail-title spaced">Reminders</h2>
      {reminders.length === 0 ? (
        <div className="empty">No reminders yet.</div>
      ) : (
        reminders.map((item) => (
          <article key={item.reminder_id} className="reminder">
            <time>{formatDateTime(item.reminder_time)}</time>
            <strong>{item.title}</strong>
            <span className="fine tight">
              {item.reminder_type} · {item.status}
            </span>
          </article>
        ))
      )}
    </aside>
  )

  return (
    <AppShell rail={rail}>
      <main className="main-cal">
        {error && <p className="banner">{error}</p>}
        <div className="month-head">
          <div className="month-nav">
            <button type="button" className="btn btn-outline" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              ←
            </button>
            <h1>{monthLabel}</h1>
            <button type="button" className="btn btn-outline" onClick={() => shiftMonth(1)} aria-label="Next month">
              →
            </button>
          </div>
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => {
              setEditingEvent(null)
              setOpenForm(true)
            }}
          >
            New event
          </button>
        </div>
        <div className="preview">
          <MonthGrid
            cells={cells}
            label={monthLabel}
            interactive
            selectedDay={pickedDay}
            onSelectDay={(day) => {
              setPickedDay(day)
              setSelectedId(null)
            }}
            onSelectEvent={(event) => {
              setPickedDay(dateKey(parseDateTime(event.start_time)))
              setSelectedId(event.event_id)
            }}
          />
        </div>
      </main>
      {openForm && (
        <EventForm
          key={editingEvent?.event_id ?? 'new-event'}
          pickedDay={pickedDay}
          editingEvent={editingEvent}
          onClose={() => {
            setOpenForm(false)
            setEditingEvent(null)
          }}
          onSave={handleSaveEvent}
        />
      )}
    </AppShell>
  )
}
