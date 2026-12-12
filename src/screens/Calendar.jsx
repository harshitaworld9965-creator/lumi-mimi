import { useState } from 'react'
import { useStore } from '../lib/store'
import { dayKey, prettyDate, sleepForDay, totalHours, formatHours } from '../lib/dates'
import { MOODS } from '../data/defaultRoutine'
import SleepStrip from '../components/SleepStrip'

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export default function Calendar() {
  const { days, items, sleep } = useStore()
  const today = dayKey()
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [selected, setSelected] = useState(today)

  const year = month.getFullYear()
  const m = month.getMonth()
  const offset = (new Date(year, m, 1).getDay() + 6) % 7
  const count = new Date(year, m + 1, 0).getDate()
  const cells = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => dayKey(new Date(year, m, i + 1)))]

  const sel = days[selected] || { done: [] }
  const selItems = items.filter((it) => sel.done?.includes(it.id))
  const selMood = MOODS.find((x) => x.value === sel.mood)
  const selSleep = sleepForDay(sleep, selected)

  return (
    <div className="page">
      <header className="page-head">
        <h1>Calendar</h1>
        <img src="/characters/mimi-sleepy.png" alt="" />
      </header>

      <div className="panel">
        <div className="month-bar">
          <button className="icon-btn" onClick={() => setMonth(new Date(year, m - 1, 1))} aria-label="Previous month">
            ‹
          </button>
          <strong>{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</strong>
          <button className="icon-btn" onClick={() => setMonth(new Date(year, m + 1, 1))} aria-label="Next month">
            ›
          </button>
        </div>
        <div className="cal">
          {WEEKDAYS.map((w, i) => (
            <span key={i} className="wd">
              {w}
            </span>
          ))}
          {cells.map((key, i) => {
            if (!key) return <span key={i} />
            const n = days[key]?.done?.length || 0
            return (
              <button
                key={key}
                className={`cal-day ${key === selected ? 'sel' : ''} ${key === today ? 'today' : ''}`}
                onClick={() => setSelected(key)}
              >
                <span>{Number(key.slice(8))}</span>
                <span className="dots">
                  {Array.from({ length: Math.min(n, 4) }, (_, j) => (
                    <i key={j} />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="panel">
        <h3>{prettyDate(selected)}</h3>
        <p className="muted">
          {sel.energy ? `Energy: ${sel.energy}` : 'No energy picked'}
          {selMood ? ` · Mood: ${selMood.face} ${selMood.label}` : ''}
        </p>
        {selItems.length > 0 ? (
          <div className="chips">
            {selItems.map((it) => (
              <span key={it.id} className="chip done">
                {it.emoji} {it.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">A quiet day. That's okay.</p>
        )}
        <p className="label">Sleep {selSleep.length > 0 ? `· ${formatHours(totalHours(selSleep))}` : days[selected]?.no_sleep ? '· no sleep 🌙' : ''}</p>
        <SleepStrip sleep={sleep} dayKey={selected} />
      </div>
    </div>
  )
}
