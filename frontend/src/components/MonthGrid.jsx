import { WEEKDAYS } from '../lib/dates.js'

/**
 * MonthGrid Component
 * Renders a calendar month grid containing weekday headers and individual day cells.
 * Supports both interactive (clickable days/events) and static/read-only views.
 */
export default function MonthGrid({ 
  cells,          // Array of day cell objects representing the grid days
  label,          // Accessible label for the grid (aria-label)
  interactive = false, // Boolean flag to enable click interactions
  onSelectDay,    // Callback function when a day is clicked
  onSelectEvent,  // Callback function when an event chip is clicked
  selectedDay     // The key of currently selected day
}) {
  return (
    <div 
      className={`cal-grid ${interactive ? 'app-grid' : ''}`} 
      role="grid" 
      aria-label={label}
    >
      {/* 1. Render the weekday header row (e.g., Mon, Tue, Wed...) */}
      {WEEKDAYS.map((day) => (
        <span key={day} role="columnheader">
          {day}
        </span>
      ))}

      {/* 2. Render each day cell in the grid */}
      {cells.map((cell) => {
        // Determine if this specific cell is currently selected (only active if interactive and not muted)
        const selected = interactive && !cell.muted && selectedDay === cell.key
        
        // Construct dynamic CSS classes based on cell state
        const className = `cal-cell ${cell.muted ? 'muted' : ''} ${selected ? 'selected' : ''}`

        return (
          <div key={cell.key} className={className} role="gridcell">
            {/* 3. Render day number: interactive button vs. static text span */}
            {interactive && !cell.muted ? (
              <button 
                type="button" 
                className="day-num" 
                onClick={() => onSelectDay?.(cell.key)}
              >
                {cell.day}
              </button>
            ) : (
              <span className="day-num">{cell.day}</span>
            )}

            {/* 4. Render up to the first 3 events for the day */}
            {cell.events.slice(0, 3).map((event) =>
              interactive ? (
                <button 
                  key={event.event_id} 
                  type="button" 
                  className="chip" 
                  onClick={() => onSelectEvent?.(event)}
                >
                  {event.title}
                </button>
              ) : (
                <span key={event.event_id} className="chip">
                  {event.title}
                </span>
              ),
            )}

            {/* 5. Showoverflow indicator if there are more than 3 events */}
            {cell.events.length > 3 && (
              <span className="more">+{cell.events.length - 3} more</span>
            )}
          </div>
        )
      })}
    </div>
  )
}
