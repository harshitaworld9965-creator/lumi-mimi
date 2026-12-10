import { useState } from 'react'
import {
  addDays, dayKey, formatDuration, hoursBetween, lastNDays, parseDay, prettyDate, shortDate,
  sleepForDay, timeLabel, totalHours, weekdayShort,
} from '../lib/dates'

const VIEWS = [
  { id: 'D', label: 'Day' },
  { id: 'W', label: 'Week' },
  { id: 'M', label: 'Month' },
]

// Sleep chunks as blocks on a timeline. Day shows one day's chunks up close;
// Week and Month show one 24-hour row per day.
export default function SleepChart({ sleep }) {
  const [view, setView] = useState('D')
  const [day, setDay] = useState(dayKey())

  return (
    <div className="sleep-chart">
      <div className="seg" role="tablist">
        {VIEWS.map((v) => (
          <button key={v.id} role="tab" aria-selected={view === v.id} className={view === v.id ? 'on' : ''} onClick={() => setView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>
      {view === 'D' ? (
        <DayView sleep={sleep} day={day} setDay={setDay} />
      ) : (
        <RowsView
          sleep={sleep}
          days={lastNDays(view === 'W' ? 7 : 30, day)}
          thin={view === 'M'}
          openDay={(k) => {
            setDay(k)
            setView('D')
          }}
        />
      )}
    </div>
  )
}

function DayView({ sleep, day, setDay }) {
  const chunks = sleepForDay(sleep, day).sort((a, b) => new Date(a.start) - new Date(b.start))
  const [selId, setSelId] = useState(null)
  const selected = chunks.find((c) => c.id === selId) || chunks[chunks.length - 1]
  const isToday = day === dayKey()

  let from = 0
  let to = 1
  if (chunks.length) {
    from = Math.min(...chunks.map((c) => new Date(c.start).getTime()))
    to = Math.max(...chunks.map((c) => new Date(c.end).getTime()))
    const minSpan = 2 * 36e5
    if (to - from < minSpan) {
      const mid = (from + to) / 2
      from = mid - minSpan / 2
      to = mid + minSpan / 2
    }
    const pad = (to - from) * 0.03
    from -= pad
    to += pad
  }
  const span = to - from
  const pct = (t) => ((new Date(t).getTime() - from) / span) * 100

  // Hour lines inside the window
  const lines = []
  if (chunks.length) {
    const first = new Date(from)
    first.setMinutes(0, 0, 0)
    for (let t = first.getTime() + 36e5; t < to; t += 36e5) lines.push(t)
  }

  return (
    <>
      <div className="day-nav">
        <button className="icon-btn" onClick={() => { setDay(addDays(day, -1)); setSelId(null) }} aria-label="Previous day">‹</button>
        <span>{isToday ? 'Today' : prettyDate(day)}</span>
        <button className="icon-btn" disabled={isToday} onClick={() => { setDay(addDays(day, 1)); setSelId(null) }} aria-label="Next day">›</button>
      </div>

      {chunks.length === 0 ? (
        <p className="muted center">No sleep logged for this day.</p>
      ) : (
        <>
          <div className="sel-info">
            <p className="sel-time">{timeLabel(selected.start)} – {timeLabel(selected.end)}</p>
            <p className="sel-dur">{formatDuration(hoursBetween(selected.start, selected.end))}</p>
            <p className="muted">
              Total {formatDuration(totalHours(chunks))} in {chunks.length} {chunks.length === 1 ? 'chunk' : 'chunks'}
            </p>
          </div>

          <div className="timeline">
            {lines.length <= 24 &&
              lines.map((t) => <span key={t} className="hour-line" style={{ left: `${pct(t)}%` }} />)}
            {chunks.map((c) => (
              <button
                key={c.id}
                className={`block ${c.id === selected.id ? 'on' : ''}`}
                style={{ left: `${pct(c.start)}%`, width: `${pct(c.end) - pct(c.start)}%` }}
                onClick={() => setSelId(c.id)}
                aria-label={`${timeLabel(c.start)} to ${timeLabel(c.end)}`}
              />
            ))}
          </div>
          <div className="timeline-axis">
            <span>{timeLabel(from)}</span>
            <span>{timeLabel(to)}</span>
          </div>
        </>
      )}
    </>
  )
}

function RowsView({ sleep, days, thin, openDay }) {
  const hoursList = days.map((k) => totalHours(sleepForDay(sleep, k)))
  const logged = hoursList.filter((h) => h > 0)
  const avg = logged.length ? logged.reduce((a, b) => a + b, 0) / logged.length : 0

  return (
    <>
      <p className="muted center">
        {logged.length ? `About ${formatDuration(avg)} a day, on days you logged` : 'No sleep logged yet'}
      </p>
      <div className={`rows ${thin ? 'thin' : ''}`}>
        {days.map((k, i) => {
          const start = parseDay(k).getTime()
          const end = start + 864e5
          const segs = sleep
            .map((s) => [Math.max(new Date(s.start).getTime(), start), Math.min(new Date(s.end).getTime(), end)])
            .filter(([a, b]) => b > a)
          return (
            <button key={k} className="day-row" onClick={() => openDay(k)} aria-label={`Open ${prettyDate(k)}`}>
              <span className="row-label">{thin ? (i % 5 === 0 || i === days.length - 1 ? shortDate(k) : '') : weekdayShort(k)}</span>
              <span className="row-track">
                {segs.map(([a, b], j) => (
                  <span key={j} style={{ left: `${((a - start) / 864e5) * 100}%`, width: `${((b - a) / 864e5) * 100}%` }} />
                ))}
              </span>
              <span className="row-total">{hoursList[i] ? formatDuration(hoursList[i]).replace(' min', 'm') : ''}</span>
            </button>
          )
        })}
      </div>
      <div className="rows-axis">
        <span />
        <span className="ticks">
          <span>12 am</span>
          <span>6 am</span>
          <span>12 pm</span>
          <span>6 pm</span>
          <span>12 am</span>
        </span>
        <span />
      </div>
    </>
  )
}
