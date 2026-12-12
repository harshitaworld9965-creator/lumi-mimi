import { useState } from 'react'
import Sheet from '../components/Sheet'
import SleepChart from '../components/SleepChart'
import SleepForm from '../components/SleepForm'
import { useStore } from '../lib/store'
import { dayKey, sleepForDay } from '../lib/dates'

export default function SleepSheet({ onClose }) {
  const { sleep, days, setNoSleep } = useStore()
  const markedNoSleep = days[dayKey()]?.no_sleep
  const [adding, setAdding] = useState(false)
  const today = sleepForDay(sleep, dayKey()).sort((a, b) => new Date(a.start) - new Date(b.start))

  return (
    <Sheet title="Sleep" onClose={onClose}>
      <SleepChart sleep={sleep} addToday={false} />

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
