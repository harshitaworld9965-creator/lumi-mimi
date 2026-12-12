import { useState } from 'react'
import { useStore } from '../lib/store'
import { dayKey, prettyDate, sleepForDay, totalHours, formatHours } from '../lib/dates'
import { ENERGY_LEVELS, MOODS } from '../data/defaultRoutine'
import SelfCareSheet from './SelfCareSheet'
import MoodSheet from './MoodSheet'
import SleepSheet from './SleepSheet'

const ENERGY = ['low', 'medium', 'high']

export default function Today({ celebrate, goTo }) {
  const { getDay, updateDay, activeItems, sleep, days } = useStore()
  const [open, setOpen] = useState(null)
  const key = dayKey()
  const day = getDay(key)

  const maxLevel = ENERGY_LEVELS[day.energy] || 1
  const visible = activeItems.filter((it) => it.level <= maxLevel)
  const doneVisible = visible.filter((it) => day.done.includes(it.id)).length
  const mood = MOODS.find((m) => m.value === day.mood)
  const sleptToday = sleepForDay(sleep, key)
  const allTimeDone = Object.values(days).reduce((sum, d) => sum + (d.done?.length || 0), 0)

  return (
    <div className="today">
      <header className="top">
        <div>
          <h1 className="hi">Hi Harshita!</h1>
          <p className="date">{prettyDate(key)}</p>
        </div>
      </header>

      <div className="today-body">
      <div className="today-left">
      <section className="hero">
        <h2>How's your energy today?</h2>
        <img src="/characters/lumi-cheering.png" alt="" />
        <div className="pills">
          {ENERGY.map((e) => (
            <button
              key={e}
              className={`pill ${day.energy === e ? 'on' : ''}`}
              onClick={() => updateDay(key, { energy: day.energy === e ? null : e })}
            >
              {e[0].toUpperCase() + e.slice(1)}
            </button>
          ))}
        </div>
      </section>

      {day.energy === 'low' && (
        <div className="gentle">
          <img src="/characters/mimi-hug.png" alt="" />
          <p>Low days are okay. Just the essentials, and rest counts too.</p>
        </div>
      )}

      </div>
      <div className="today-right">
      <div className="section-head">
        <h3>Today</h3>
        <button className="link-btn" onClick={() => goTo('calendar')}>
          See calendar ›
        </button>
      </div>

      <div className="grid">
        <Card color="c-peach" pose="mimi-tea" title="Self-care" tag={`${doneVisible} of ${visible.length}`} onClick={() => setOpen('care')} />
        <Card color="c-pink" pose="mimi-thinking" title="Mood" tag={mood ? `${mood.face} ${mood.label}` : 'Tap a face'} onClick={() => setOpen('mood')} />
        <Card color="c-lilac" pose="lumi-sleepy" title="Sleep" tag={sleptToday.length ? formatHours(totalHours(sleptToday)) : day.no_sleep ? 'None 🌙' : 'Add'} onClick={() => setOpen('sleep')} />
        <Card color="c-butter" pose="mimi-cheering" title="Milestones" tag={`${allTimeDone} done`} onClick={() => goTo('milestones')} />
      </div>
      </div>
      </div>

      {open === 'care' && <SelfCareSheet onClose={() => setOpen(null)} celebrate={celebrate} />}
      {open === 'mood' && <MoodSheet onClose={() => setOpen(null)} />}
      {open === 'sleep' && <SleepSheet onClose={() => setOpen(null)} />}
    </div>
  )
}

function Card({ color, pose, title, tag, onClick }) {
  return (
    <button className={`card ${color}`} onClick={onClick}>
      <span className="tag">{tag}</span>
      <img src={`/characters/${pose}.png`} alt="" />
      <span className="card-title">{title}</span>
    </button>
  )
}
