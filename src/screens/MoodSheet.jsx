import Sheet from '../components/Sheet'
import { useStore } from '../lib/store'
import { dayKey } from '../lib/dates'
import { MOODS } from '../data/defaultRoutine'

export default function MoodSheet({ onClose }) {
  const { getDay, updateDay } = useStore()
  const key = dayKey()
  const day = getDay(key)

  return (
    <Sheet title="How are you feeling?" onClose={onClose}>
      <img src="/characters/mimi-thinking.png" alt="" className="sheet-art" />
      <div className="moods">
        {MOODS.map((m) => (
          <button
            key={m.value}
            className={`mood ${day.mood === m.value ? 'on' : ''}`}
            onClick={() => {
              updateDay(key, { mood: day.mood === m.value ? null : m.value })
              setTimeout(onClose, 250)
            }}
          >
            <span className="face">{m.face}</span>
            <span>{m.label}</span>
          </button>
        ))}
      </div>
      <p className="muted center">Any answer is fine. You can change it later.</p>
    </Sheet>
  )
}
