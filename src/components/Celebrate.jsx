import { useEffect, useMemo } from 'react'
import { CHEERS } from '../data/defaultRoutine'

const POSES = ['lumi-cheering', 'mimi-cheering', 'lumi-hug', 'mimi-hug']
const pick = (list) => list[Math.floor(Math.random() * list.length)]

export default function Celebrate({ onDone }) {
  const pose = useMemo(() => pick(POSES), [])
  const words = useMemo(() => pick(CHEERS), [])
  const hearts = useMemo(
    () => Array.from({ length: 10 }, (_, i) => ({ i, x: Math.random() * 220 - 110, d: Math.random() * 0.3 })),
    []
  )

  useEffect(() => {
    const t = setTimeout(onDone, 1500)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div className="celebrate" onClick={onDone} aria-live="polite">
      <div className="celebrate-pop">
        {hearts.map((h) => (
          <span key={h.i} className="heart" style={{ '--x': `${h.x}px`, animationDelay: `${h.d}s` }}>
            {h.i % 2 ? '💖' : '✨'}
          </span>
        ))}
        <img src={`/characters/${pose}.png`} alt="" />
        <p>{words}</p>
      </div>
    </div>
  )
}
