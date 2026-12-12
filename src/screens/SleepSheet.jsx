import { useState } from 'react'
import Sheet from '../components/Sheet'
import SleepChart from '../components/SleepChart'
import SleepForm from '../components/SleepForm'
import { useStore } from '../lib/store'
import { dayKey, sleepForDay, totalHours, formatHours, timeLabel } from '../lib/dates'

export default function SleepSheet({ onClose }) {
  const { sleep, deleteSleep, days, setNoSleep } = useStore()
  const markedNoSleep = days[dayKey()]?.no_sleep
  const [adding, setAdding] = useState(false)
  const today = sleepForDay(sleep, dayKey()).sort((a, b) => new Date(a.start) - new Date(b.start))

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
          <p className="muted tiny center">Forgot to log a night? Tap Yes and choose Yesterday or pick a date.</p>
        </>
      ) : (
        <SleepForm onDone={() => setAdding(false)} onCancel={() => setAdding(false)} />
      )}
      <p className="muted center">Sleep counts for the day you woke up.</p>
    </Sheet>
  )
}
