import { useState } from 'react'
import Sheet from '../components/Sheet'
import { useStore } from '../lib/store'
import { dayKey } from '../lib/dates'
import { ENERGY_LEVELS, LEVELS } from '../data/defaultRoutine'

export default function SelfCareSheet({ onClose, celebrate }) {
  const { getDay, toggleDone, activeItems } = useStore()
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const key = dayKey()
  const day = getDay(key)
  const maxLevel = ENERGY_LEVELS[day.energy] || 1

  const isDone = (id) => day.done.includes(id)
  const tick = (id) => {
    if (toggleDone(key, id)) celebrate()
  }

  const suggestions = activeItems.filter((it) => it.level <= maxLevel && !isDone(it.id)).slice(0, 3)
  const q = query.trim().toLowerCase()
  const results = q ? activeItems.filter((it) => it.name.toLowerCase().includes(q)) : []
  const doneToday = activeItems.filter((it) => isDone(it.id))

  return (
    <Sheet title="Self-care" onClose={onClose}>
      <label className="search">
        <span aria-hidden="true">🔍</span>
        <input placeholder="What did you do?" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>

      {q ? (
        <div className="list">
          {results.length === 0 && <p className="muted">Nothing called that in your routine. You can add it in My routine.</p>}
          {results.map((it) => (
            <Row key={it.id} item={it} done={isDone(it.id)} onTick={() => tick(it.id)} />
          ))}
        </div>
      ) : (
        <>
          {suggestions.length > 0 ? (
            <>
              <p className="label">Maybe</p>
              <div className="chips">
                {suggestions.map((it) => (
                  <button key={it.id} className="chip" onClick={() => tick(it.id)}>
                    {it.emoji} {it.name}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="gentle small">
              <img src="/characters/lumi-hug.png" alt="" />
              <p>That's everything for today's energy. Rest counts too.</p>
            </div>
          )}

          {doneToday.length > 0 && (
            <>
              <p className="label">Done today</p>
              <div className="chips">
                {doneToday.map((it) => (
                  <span key={it.id} className="chip done">
                    {it.emoji} {it.name}
                  </span>
                ))}
              </div>
            </>
          )}

          <button className="link-btn center" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Hide full list ▴' : 'Show full list ▾'}
          </button>

          {showAll &&
            [1, 2, 3].map((level) => (
              <div key={level} className="list">
                <p className="label">
                  {LEVELS[level].name}
                  {level > maxLevel && <span className="muted"> · optional today</span>}
                </p>
                {activeItems
                  .filter((it) => it.level === level)
                  .map((it) => (
                    <Row key={it.id} item={it} done={isDone(it.id)} onTick={() => tick(it.id)} />
                  ))}
              </div>
            ))}
        </>
      )}
    </Sheet>
  )
}

function Row({ item, done, onTick }) {
  return (
    <button className={`row ${done ? 'done' : ''}`} onClick={onTick} aria-pressed={done}>
      <span className="box">{done ? '✓' : ''}</span>
      <span className="row-emoji">{item.emoji}</span>
      <span>{item.name}</span>
    </button>
  )
}
