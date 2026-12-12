import { useState } from 'react'
import {
  addDays, dayKey, formatDuration, hoursBetween, lastNDays, parseDay, prettyDate, shortDate,
  sleepForDay, sleepHoursOrNull, timeLabel, totalHours, weekdayShort,
} from '../lib/dates'
import { useStore } from '../lib/store'
import SleepForm from './SleepForm'

const VIEWS = [
  { id: 'D', label: 'Day' },
  { id: 'W', label: 'Week' },
  { id: 'M', label: 'Month' },
]

// Sleep chunks as blocks on a timeline. Day shows one day's chunks up close;
// Week and Month show one 24-hour row per day.
export default function SleepChart({ sleep, addToday = true }) {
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
        <DayView sleep={sleep} day={day} setDay={setDay} addToday={addToday} />
      ) : (
        <RowsView
          sleep={sleep}
          days={lastNDays(view === 'W' ? 7 : 30)}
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

function DayView({ sleep, day, setDay, addToday }) {
  const { deleteSleep } = useStore()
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
        <NoSleepDay day={day} canAdd={addToday || !isToday} />
      ) : (
        <>
          <div className="sel-info">
            <div className="sel-top">
              <p className="sel-time">{timeLabel(selected.start)} – {timeLabel(selected.end)}</p>
              <button className="link-btn remove-btn" onClick={() => (deleteSleep(selected.id), setSelId(null))}>
                Remove
              </button>
            </div>
            <p className="sel-dur">{formatDuration(hoursBetween(selected.start, selected.end))}</p>
            <p className="muted">
              Total {formatDuration(totalHours(chunks))} in {chunks.length} {chunks.length === 1 ? 'chunk' : 'chunks'}
            </p>
            {(addToday || !isToday) && <AddMore day={day} />}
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

// A day with nothing logged: either you forgot, or you didn't sleep. Only you know which.
function NoSleepDay({ day, canAdd = true }) {
  const { days, setNoSleep } = useStore()
  const marked = days[day]?.no_sleep
  const [adding, setAdding] = useState(false)
  if (adding) return <SleepForm day={day} onDone={() => setAdding(false)} onCancel={() => setAdding(false)} />
  return marked ? (
    <div className="no-sleep-note">
      <p>🌙 Marked as no sleep</p>
      <button className="link-btn" onClick={() => setNoSleep(day, false)}>
        Undo
      </button>
    </div>
  ) : (
    <div className="no-sleep-note">
      <p className="muted">No sleep logged for this day.</p>
      <div className="chip-row center-row">
        {canAdd && (
          <button className="btn-primary small" onClick={() => setAdding(true)}>
            + Add sleep for this day
          </button>
        )}
        <button className="btn-soft small" onClick={() => setNoSleep(day, true)}>
          I didn't sleep this day
        </button>
      </div>
      <p className="muted tiny">If you just forgot to log, leave it. Blank days don't count in the average.</p>
    </div>
  )
}

function RowsView({ sleep, days, thin, openDay }) {
  const { days: entries } = useStore()
  const hoursList = days.map((k) => sleepHoursOrNull(sleep, entries, k))
  const counted = hoursList.filter((h) => h !== null)
  const noSleepCount = counted.filter((h) => h === 0).length
  const avg = counted.length ? counted.reduce((a, b) => a + b, 0) / counted.length : 0
  const n = counted.length

  return (
    <>
      <p className="muted center">
        {n
          ? `About ${formatDuration(avg)} a day · from ${n} ${n === 1 ? 'day' : 'days'} logged${noSleepCount ? ` (${noSleepCount} with no sleep)` : ''}`
          : 'No sleep logged yet'}
      </p>
      <div className={`rows ${thin ? 'thin' : ''}`}>
        {days.map((k, i) => {
          const start = parseDay(k).getTime()
          const end = start + 864e5
          // Pieces of sleep that belong to another day (you woke up on a different day) show lighter.
          const segs = sleep
            .map((s) => [Math.max(new Date(s.start).getTime(), start), Math.min(new Date(s.end).getTime(), end), dayKey(s.end) !== k])
            .filter(([a, b]) => b > a)
          return (
            <button key={k} className="day-row" onClick={() => openDay(k)} aria-label={`Open ${prettyDate(k)}`}>
              <span className="row-label">{thin ? (i % 5 === 0 || i === days.length - 1 ? shortDate(k) : '') : weekdayShort(k)}</span>
              <span className="row-track">
                {segs.map(([a, b, other], j) => (
                  <span
                    key={j}
                    className={other ? 'other-day' : ''}
                    title={other ? 'Counts for the next day (the day you woke up)' : undefined}
                    style={{ left: `${((a - start) / 864e5) * 100}%`, width: `${((b - a) / 864e5) * 100}%` }}
                  />
                ))}
              </span>
              <span className="row-total">
                {hoursList[i] === 0 ? '🌙 none' : hoursList[i] ? formatDuration(hoursList[i]).replace(' min', 'm') : ''}
              </span>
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
      {segsHint(sleep, days) && (
        <p className="muted tiny center rows-hint">Lighter bits count for the next day, the day you woke up.</p>
      )}
    </>
  )
}

// Only show the "lighter bits" hint when there are some.
function segsHint(sleep, days) {
  return days.some((k) => {
    const start = parseDay(k).getTime()
    return sleep.some((s) => new Date(s.start).getTime() < start + 864e5 && new Date(s.end).getTime() > start && dayKey(s.end) !== k)
  })
}

// "+ Add another chunk" for a day that already has some sleep.
function AddMore({ day }) {
  const [adding, setAdding] = useState(false)
  return adding ? (
    <SleepForm day={day} onDone={() => setAdding(false)} onCancel={() => setAdding(false)} />
  ) : (
    <button className="link-btn add-more" onClick={() => setAdding(true)}>
      + Add another chunk
    </button>
  )
}
