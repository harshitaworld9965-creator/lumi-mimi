import { useState } from 'react'
import { useStore } from '../lib/store'
import { supabase } from '../lib/supabase'
import { LEVELS } from '../data/defaultRoutine'

export default function Routine() {
  const { activeItems, saveItem, addItem, removeItem, moveItem, synced } = useStore()
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('')
  const [level, setLevel] = useState(1)
  const [error, setError] = useState('')

  function add(e) {
    e.preventDefault()
    if (!name.trim()) return setError('Give it a name first.')
    addItem(name.trim(), emoji.trim(), level)
    setName('')
    setEmoji('')
    setError('')
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>My routine</h1>
        <img src="/characters/lumi-thinking.png" alt="" />
      </header>

      {[1, 2, 3].map((lv) => {
        const list = activeItems.filter((it) => it.level === lv)
        return (
          <div key={lv} className="panel">
            <h3>{LEVELS[lv].name}</h3>
            <p className="muted">{LEVELS[lv].hint}</p>
            {list.length === 0 && <p className="muted">Nothing here yet.</p>}
            {list.map((it, i) => (
              <div key={it.id} className="edit-row">
                <span className="row-emoji">{it.emoji}</span>
                <span className="edit-name">{it.name}</span>
                <select
                  value={it.level}
                  onChange={(e) => saveItem({ ...it, level: Number(e.target.value), position: Math.max(0, ...activeItems.map((x) => x.position)) + 1 })}
                  aria-label={`Level for ${it.name}`}
                >
                  <option value={1}>Low</option>
                  <option value={2}>Medium</option>
                  <option value={3}>High</option>
                </select>
                <button className="icon-btn" disabled={i === 0} onClick={() => moveItem(it.id, -1)} aria-label={`Move ${it.name} up`}>
                  ↑
                </button>
                <button className="icon-btn" disabled={i === list.length - 1} onClick={() => moveItem(it.id, 1)} aria-label={`Move ${it.name} down`}>
                  ↓
                </button>
                <button
                  className="icon-btn"
                  onClick={() => window.confirm(`Remove "${it.name}"? Its milestones stay.`) && removeItem(it.id)}
                  aria-label={`Remove ${it.name}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )
      })}

      <form className="panel form" onSubmit={add}>
        <h3>Add something</h3>
        <div className="add-row">
          <input className="emoji-input" placeholder="🌸" value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={4} aria-label="Emoji" />
          <input placeholder="Drink tea slowly" value={name} onChange={(e) => { setName(e.target.value); setError('') }} aria-label="Name" />
        </div>
        <select value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-label="Level">
          <option value={1}>Low energy (essentials)</option>
          <option value={2}>Medium energy</option>
          <option value={3}>High energy</option>
        </select>
        {error && <p className="error">{error}</p>}
        <button className="btn-primary">Add</button>
      </form>

      <div className="panel">
        <p className="muted">{synced ? 'Syncing across your devices.' : 'Saved on this device only. Add your Supabase details in .env to sync.'}</p>
        {synced && (
          <button className="btn-soft" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        )}
      </div>
    </div>
  )
}
