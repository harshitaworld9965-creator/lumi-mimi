import { parseDay } from '../lib/dates'

// A 24-hour bar with sleep shaded in, for one calendar day.
export default function SleepStrip({ sleep, dayKey }) {
  const dayStart = parseDay(dayKey).getTime()
  const dayEnd = dayStart + 24 * 36e5
  const segments = sleep
    .map((s) => [Math.max(new Date(s.start).getTime(), dayStart), Math.min(new Date(s.end).getTime(), dayEnd)])
    .filter(([a, b]) => b > a)

  return (
    <div className="strip-wrap">
      <div className="strip">
        {segments.map(([a, b], i) => (
          <span
            key={i}
            style={{ left: `${((a - dayStart) / 864e5) * 100}%`, width: `${((b - a) / 864e5) * 100}%` }}
          />
        ))}
      </div>
      <div className="strip-labels">
        <span>12 am</span>
        <span>6 am</span>
        <span>12 pm</span>
        <span>6 pm</span>
        <span>12 am</span>
      </div>
    </div>
  )
}
