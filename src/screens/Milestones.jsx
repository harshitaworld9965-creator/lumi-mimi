import { useState } from 'react'
import { useStore } from '../lib/store'
import SleepChart from '../components/SleepChart'
import { lastNDays, shortDate } from '../lib/dates'

const STEPS = [1, 5, 10, 25, 50, 100, 250, 500, 1000]
const ENERGY_VALUE = { low: 1, medium: 2, high: 3 }

export default function Milestones() {
  const { activeItems, days, sleep } = useStore()
  const [range, setRange] = useState(7)
  const week = lastNDays(range)
  const fortnight = lastNDays(range === 7 ? 14 : 30)

  const countIn = (id, keys) => keys.filter((k) => days[k]?.done?.includes(id)).length
  const allTime = (id) => Object.values(days).filter((d) => d.done?.includes(id)).length

  const essentials = activeItems.filter((it) => it.level === 1)
  const totals = activeItems
    .map((it) => ({ ...it, total: allTime(it.id) }))
    .filter((it) => it.total > 0)
    .sort((a, b) => b.total - a.total)

  return (
    <div className="page">
      <header className="page-head">
        <h1>Milestones</h1>
        <img src="/characters/mimi-cheering.png" alt="" />
      </header>

      <div className="panel">
        <div className="seg">
          {[7, 30].map((n) => (
            <button key={n} className={range === n ? 'on' : ''} onClick={() => setRange(n)}>
              {n === 7 ? 'Last 7 days' : 'Last 30 days'}
            </button>
          ))}
        </div>
        <p className="muted">Missing a day barely moves these.</p>
        <div className="soft-list">
          {essentials.map((it) => {
            const n = countIn(it.id, week)
            return (
              <div key={it.id} className="soft">
                <span className="row-emoji">{it.emoji}</span>
                <span className="soft-name">{it.name}</span>
                {range === 7 ? (
                  <span className="soft-dots">
                    {week.map((k) => (
                      <i key={k} className={days[k]?.done?.includes(it.id) ? 'on' : ''} />
                    ))}
                  </span>
                ) : (
                  <span className="soft-bar">
                    <span style={{ width: `${(n / range) * 100}%` }} />
                  </span>
                )}
                <span className="soft-num">
                  {n} of {range}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="panel">
        <h3>All-time</h3>
        <p className="muted">These only ever go up.</p>
        {totals.length === 0 && <p className="muted">Your first tick will show up here.</p>}
        <div className="badges">
          {totals.map((it) => {
            const reached = [...STEPS].reverse().find((s) => it.total >= s)
            return (
              <div key={it.id} className="badge">
                <span className="badge-emoji">{it.emoji}</span>
                <strong>{it.total}</strong>
                <span>{it.name}</span>
                {reached >= 5 && <span className="ribbon">🎉 {reached}!</span>}
              </div>
            )
          })}
        </div>
      </div>

      <div className="panel">
        <h3>{range === 7 ? 'Last 2 weeks' : 'Last 30 days'}</h3>
        <MiniChart label="Mood" days={fortnight} max={5} value={(k) => days[k]?.mood} color="#F7A1B4" />
        <MiniChart label="Energy" days={fortnight} max={3} value={(k) => ENERGY_VALUE[days[k]?.energy]} color="#F2784B" />

      </div>

      <div className="panel">
        <h3>Sleep</h3>
        <SleepChart sleep={sleep} />
      </div>
    </div>
  )
}

function MiniChart({ label, days, max, value, color, showValue }) {
  return (
    <div className="mini">
      <p className="label">{label}</p>
      <div className="bars">
        {days.map((k) => {
          const v = value(k)
          return (
            <div key={k} className="bar-col" title={`${shortDate(k)}: ${v ?? 'no entry'}`}>
              {showValue && v ? <span className="bar-val">{Math.round(v)}</span> : null}
              <div className="bar" style={{ height: v ? `${(v / max) * 100}%` : '4%', background: v ? color : '#EADBD3' }} />
            </div>
          )
        })}
      </div>
      <div className="bar-axis">
        <span>{shortDate(days[0])}</span>
        <span>Today</span>
      </div>
    </div>
  )
}
