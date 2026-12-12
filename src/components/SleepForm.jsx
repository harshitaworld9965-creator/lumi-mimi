import { useState } from 'react'
import { useStore } from '../lib/store'
import { addDays, dayKey, formatDuration, hoursBetween, overlapsAny, parseDay, timeLabel } from '../lib/dates'

// Log one chunk of sleep in two steps: which day you woke up, then two times.
// If "fell asleep" is later than "woke up" (like 11 pm → 7 am), it means the night before.
export default function SleepForm({ day: fixedDay, onDone, onCancel }) {
  const { sleep, addSleep } = useStore()
  const today = dayKey()
  const [day, setDay] = useState(fixedDay || today)
  const [picking, setPicking] = useState(false)
  const [from, setFrom] = useState('23:00')
  const [to, setTo] = useState('07:00')
  const [error, setError] = useState('')

  const quick = [
    { key: today, label: 'Today' },
    { key: addDays(today, -1), label: 'Yesterday' },
    { key: addDays(today, -2), label: '2 days ago' },
  ]

  // Work out the real start and end times.
  const end = atTime(day, to)
  let start = atTime(day, from)
  if (start >= end) start = new Date(start.getTime() - 864e5)
  const hours = hoursBetween(start, end)

  function save() {
    if (!from || !to) return setError('Pick both times.')
    if (end > new Date(Date.now() + 60000)) return setError("Wake-up time can't be in the future.")
    if (overlapsAny(sleep, start, end)) return setError('This overlaps sleep you already logged. Change the times or remove the old one.')
    addSleep(start, end)
    setError('')
    onDone?.()
  }

  return (
    <div className="form sleep-form">
      {!fixedDay && (
        <div className="field">
          <span className="field-label">Day you woke up</span>
          <div className="chip-row">
            {quick.map((q) => (
              <button
                key={q.key}
                type="button"
                className={`chip-btn ${day === q.key && !picking ? 'on' : ''}`}
                onClick={() => (setDay(q.key), setPicking(false), setError(''))}
              >
                {q.label}
              </button>
            ))}
            <button type="button" className={`chip-btn ${picking ? 'on' : ''}`} onClick={() => setPicking(true)}>
              Pick a date
            </button>
          </div>
          {picking && (
            <input
              type="date"
              value={day}
              max={today}
              onChange={(e) => (e.target.value && setDay(e.target.value), setError(''))}
              aria-label="Day you woke up"
            />
          )}
        </div>
      )}

      <div className="time-pair">
        <label>
          Fell asleep
          <input type="time" value={from} onChange={(e) => (setFrom(e.target.value), setError(''))} />
        </label>
        <span className="arrow" aria-hidden="true">→</span>
        <label>
          Woke up
          <input type="time" value={to} onChange={(e) => (setTo(e.target.value), setError(''))} />
        </label>
      </div>

      {from && to && (
        <p className="sleep-summary">
          {timeLabel(start)} {dayKey(start) !== day ? `(${short(dayKey(start))})` : ''} → {timeLabel(end)} ({short(day)}) ·{' '}
          <b>{formatDuration(hours)}</b>
        </p>
      )}
      {error && <p className="error">{error}</p>}

      <div className="pair">
        <button className="btn-soft" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary" onClick={save}>
          Save
        </button>
      </div>
    </div>
  )
}

function atTime(key, hhmm) {
  const d = parseDay(key)
  const [h, m] = (hhmm || '00:00').split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d
}

const short = (key) =>
  key === dayKey() ? 'today' : parseDay(key).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
