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
        <TimePick label="Fell asleep" value={from} onChange={(v) => (setFrom(v), setError(''))} />
        <TimePick label="Woke up" value={to} onChange={(v) => (setTo(v), setError(''))} />
      </div>

      {from && to && (
        <p className="sleep-summary">
          {timeLabel(start)} {dayKey(start) !== day ? `(${short(dayKey(start))})` : ''} → {timeLabel(end)} ({short(day)}) ·{' '}
          <b>{formatDuration(hours)}</b>
        </p>
      )}
      {hours > 14 && !error && <p className="soft-warn">That's a long stretch. Double-check am / pm?</p>}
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

// Hour + minutes + am/pm, so there's no 24-hour confusion. Stores "HH:MM" (24-hour) inside.
function TimePick({ label, value, onChange }) {
  const [h24, m] = value.split(':').map(Number)
  const pm = h24 >= 12
  const h12 = h24 % 12 || 12
  const set = (h, min, isPm) => onChange(`${String((h % 12) + (isPm ? 12 : 0)).padStart(2, '0')}:${String(min).padStart(2, '0')}`)
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5)
  if (!minutes.includes(m)) minutes.push(m)
  minutes.sort((a, b) => a - b)

  return (
    <div className="time-pick" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <div className="time-row">
        <select value={h12} onChange={(e) => set(Number(e.target.value), m, pm)} aria-label={`${label} hour`}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
        <span className="colon">:</span>
        <select value={m} onChange={(e) => set(h12, Number(e.target.value), pm)} aria-label={`${label} minutes`}>
          {minutes.map((x) => (
            <option key={x} value={x}>
              {String(x).padStart(2, '0')}
            </option>
          ))}
        </select>
      </div>
      <div className="ampm" role="radiogroup" aria-label={`${label} am or pm`}>
        <button type="button" role="radio" aria-checked={!pm} className={!pm ? 'on' : ''} onClick={() => set(h12, m, false)}>
          am
        </button>
        <button type="button" role="radio" aria-checked={pm} className={pm ? 'on' : ''} onClick={() => set(h12, m, true)}>
          pm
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
