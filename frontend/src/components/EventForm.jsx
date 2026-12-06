import { useState } from 'react'
import { combineDateTime, dateKey, parseDateTime, splitDateTime } from '../lib/dates.js'

function reminderTimeValue(date, time, minutes) {
  if (!minutes) return null 
  // Returns null if there is no specified time for a reminder, indicated a disabled reminder
  const start = parseDateTime(`${date}T${time}`)
  // sets the input time into a datetime object, parseing the values as necessary
  if (!start || Number.isNaN(start.getTime())) return null
  // Safety conditional for parsing fail or invalid dates being returned
  start.setMinutes(start.getMinutes() - Number(minutes))
  // Deducts minute count from start time, to indicate when a reminder should trigger relative to event start time. 
  const pad = (value) => String(value).padStart(2, '0')
  // Removes leading zeroes from given time values
  return `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())} ${pad(start.getHours())}:${pad(start.getMinutes())}:00`
  // returns date-time string usable in our SQL database
}

function reminderMinutes(event) {
  const reminder = event?.reminders?.[0]
  // Extracts the first reminder from the event, if it exists
  if (!reminder) return ''
  // If it does not exist, returns empty string
  const start = new Date(String(event.start_time).replace(' ', 'T')).getTime()
  const when = new Date(String(reminder.reminder_time).replace(' ', 'T')).getTime()
  // Convert start and endtimes into timestamps, in milliseconds
  const minutes = Math.round((start - when) / 60000)
  // Calculated minutes difference, for helping identify reminder trigger times
  return [15, 60, 1440].includes(minutes) ? String(minutes) : ''
  // checks if timestamp is matching the default, returns either it or empty string depending on results of comparison
}

// Export the EventForm component as default, accepting props for the picked day, callbacks, and an optional event to edit
export default function EventForm({ pickedDay, onClose, onSave, editingEvent = null }) {
  // Generate today's date key string as a fallback
  const today = dateKey(new Date())
  // Parse start date/time: split from existing event if editing, or default to picked day / current time slot
  const start = editingEvent ? splitDateTime(editingEvent.start_time) : { date: pickedDay || today, time: '18:00' }
  // Parse end date/time: split from existing event if editing, or default to picked day / 1 hour later
  const end = editingEvent ? splitDateTime(editingEvent.end_time) : { date: pickedDay || today, time: '19:00' }
  // State hook to track form submission error messages
  const [error, setError] = useState('')
  // State hook to track whether the form is currently saving/submitting
  const [saving, setSaving] = useState(false)
  
  // Asynchronous handler executed when the form is submitted
  async function handleSubmit(event) {
    // Prevent default browser form submission page reload
    event.preventDefault()
    // Extract native form elements into a FormData object
    const formData = new FormData(event.currentTarget)
    // Get the selected reminder offset minutes value
    const minutes = formData.get('reminder_minutes_before')
    // Compute exact reminder timestamp based on start date, time, and offset minutes
    const reminderTime = reminderTimeValue(formData.get('start_date'), formData.get('start_clock'), minutes)
    // Parse invite emails: split comma-separated input string, trim whitespace, and filter out empty entries
    const invites = String(formData.get('invite_emails') || '')
      .split(',')
      .map((email) => email.trim())
      .filter(Boolean)

    // Construct the structured payload object to send to the save handler
    const payload = {
      title: formData.get('title'),
      description: formData.get('description'),
      location: formData.get('location'),
      start_time: combineDateTime(formData.get('start_date'), formData.get('start_clock')),
      end_time: combineDateTime(formData.get('end_date'), formData.get('end_clock')),
      recurrence_rule: formData.get('recurrence_rule') || null,
      reminder_time: reminderTime,
      reminder_type: reminderTime ? formData.get('reminder_type') : null,
      invite_emails: invites,
    }

    // Set saving state to true and clear any prior error messages
    setSaving(true)
    setError('')
    try {
      // Await saving callback execution passed via props
      await onSave?.(payload)
      // Close the form modal on successful save
      onClose?.()
    } catch (saveError) {
      // Capture and display error message if saving fails
      setError(saveError.message)
    } finally {
      // Reset saving state back to false once complete
      setSaving(false)
    }
  }
  
  return (
    // Modal backdrop container that closes the form when clicked outside
    <div className="dialog-backdrop" role="presentation" onClick={onClose}>
      {/* Form dialog box: stops click propagation so clicking inside doesn't close the modal */}
      <form className="dialog dialog-wide" onClick={(event) => event.stopPropagation()} onSubmit={handleSubmit}>
        {/* Dynamic header title depending on whether we are editing an existing event or creating a new one */}
        <h2>{editingEvent ? 'Edit event' : 'New event'}</h2>
        {/* Conditionally render error banner if an error occurs */}
        {error && <p className="banner">{error}</p>}
        {/* Event Title input field */}
        <label className="field">
          Title
          <input required name="title" maxLength={255} placeholder="Title" defaultValue={editingEvent?.title || ''} />
        </label>
        {/* Row for Start Date and Start Time inputs */}
        <div className="field-row">
          <label className="field">
            Start date
            <input type="date" name="start_date" required defaultValue={start.date} />
          </label>
          <label className="field">
            Start time
            <input type="time" name="start_clock" required defaultValue={start.time || '18:00'} />
          </label>
        </div>
        {/* Row for End Date and End Time inputs */}
        <div className="field-row">
          <label className="field">
            End date
            <input type="date" name="end_date" required defaultValue={end.date} />
          </label>
          <label className="field">
            End time
            <input type="time" name="end_clock" required defaultValue={end.time || '19:00'} />
          </label>
        </div>
        {/* Location input field */}
        <label className="field">
          Location
          <input name="location" maxLength={255} placeholder="Address, link, or room" defaultValue={editingEvent?.location || ''} />
        </label>
        {/* Description textarea field */}
        <label className="field">
          Description
          <textarea name="description" rows="3" placeholder="Details for this event" defaultValue={editingEvent?.description || ''} />
        </label>
        {/* Row for Recurrence rule and Reminder timing selections */}
        <div className="field-row">
          <label className="field">
            Repeats
            <select name="recurrence_rule" defaultValue={editingEvent?.recurrence_rule || ''}>
              <option value="">Does not repeat</option>
              <option value="FREQ=WEEKLY">Weekly</option>
              <option value="FREQ=MONTHLY">Monthly</option>
            </select>
          </label>
          <label className="field">
            Remind me
            <select name="reminder_minutes_before" defaultValue={reminderMinutes(editingEvent)}>
              <option value="">No reminder</option>
              <option value="15">15 minutes before</option>
              <option value="60">1 hour before</option>
              <option value="1440">1 day before</option>
            </select>
          </label>
        </div>
        {/* Reminder type selection (in-app vs email) */}
        <label className="field">
          Reminder type
          <select name="reminder_type" defaultValue={editingEvent?.reminders?.[0]?.reminder_type || 'in-app'}>
            <option value="in-app">In-app</option>
            <option value="email">Email</option>
          </select>
        </label>
        {/* Email invitations input field */}
        <label className="field">
          Invite people by email
          <input name="invite_emails" placeholder="name@email.com, name@email.com" />
        </label>
        {/* Explanatory note regarding invite accounts */}
        <p className="fine tight">Invites are saved only for people who already have an account.</p>
        {/* Modal action buttons container */}
        <div className="dialog-actions">
          {/* Cancel button that triggers onClose */}
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          {/* Submit button that shows loading text while saving */}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  )
}
