import { useState } from 'react'
import Sheet from '../components/Sheet'
import SleepChart from '../components/SleepChart'
import { useStore } from '../lib/store'
import { dayKey, sleepForDay, totalHours, formatHours, timeLabel, toLocalInput, overlapsAny } from '../lib/dates'

export default function SleepSheet({ onClose }) {
  const { sleep, addSleep, deleteSleep, days, setNoSleep } = useStore()
  const markedNoSleep = days[dayKey()]?.no_sleep
  const [adding, setAdding] = useState(false)
  const now = new Date()
  const [start, setStart] = useState(toLocalInput(new Date(now - 7 * 36e5)))
  const [end, setEnd] = useState(toLocalInput(now))
  const [error, setError] = useState('')
  const today = sleepForDay(sleep, dayKey()).sort((a, b) => new Date(a.start) - new Date(b.start))

  function save() {
    if (!start || !end) return setError('Pick both times.')
    if (new Date(end) <= new Date(start)) return setError('Wake-up time needs to be after falling asleep.')
    if (new Date(end) > new Date(Date.now() + 60000)) return setError("Wake-up time can't be in the future.")
    if (overlapsAny(sleep, start, end)) return setError('This overlaps sleep you already logged. Change the times or remove the old one.')
    addSleep(start, end)
    setAdding(false)
    setError('')
  }

  return (
    <Sheet title="Sleep" onClose={onClose}>
      <SleepChart sleep={sleep} />

      {today.length > 0 && (
        <div className="list">
          <p className="label">Today · {formatHours(totalHours(today))} in {today.length} {today.length === 1 ? 'chunk' : 'chunks'}</p>
          {today.map((s) => (
            <div key={s.id} className="row static">
              <span className="row-emoji">🛌</span>
              <span>
                {timeLabel(s.start)} → {timeLabel(s.end)}
              </span>
              <button className="icon-btn" onClick={() => deleteSleep(s.id)} aria-label="Remove this sleep">
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {markedNoSleep && !adding && (
        <div className="no-sleep-note">
          <p>🌙 Today is marked as no sleep</p>
          <button className="link-btn" onClick={() => setNoSleep(dayKey(), false)}>
            Undo
          </button>
        </div>
      )}

      {!adding ? (
        <>
          <p className="question">Did you sleep since last time?</p>
          <div className="pair">
            <button className="btn-soft" onClick={onClose}>
              Not yet
            </button>
            <button className="btn-primary" onClick={() => setAdding(true)}>
              Yes
            </button>
          </div>
          {today.length === 0 && !markedNoSleep && (
            <button className="link-btn center-btn" onClick={() => setNoSleep(dayKey(), true)}>
              I didn't sleep at all last night
            </button>
          )}
          <p className="muted tiny center">Forgot to log a night? Tap Yes and pick that date.</p>
        </>
      ) : (
        <div className="form">
          <label>
            Fell asleep
            <input type="datetime-local" value={start} onChange={(e) => { setStart(e.target.value); setError('') }} />
          </label>
          <label>
            Woke up
            <input type="datetime-local" value={end} onChange={(e) => { setEnd(e.target.value); setError('') }} />
          </label>
          {error && <p className="error">{error}</p>}
          <div className="pair">
            <button className="btn-soft" onClick={() => setAdding(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={save}>
              Save
            </button>
          </div>
        </div>
      )}
      <p className="muted center">Sleep counts for the day you woke up.</p>
    </Sheet>
  )
}
