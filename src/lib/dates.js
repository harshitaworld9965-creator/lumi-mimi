const pad = (n) => String(n).padStart(2, '0')

export function dayKey(date = new Date()) {
  const d = new Date(date)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(key, n) {
  const d = parseDay(key)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export function lastNDays(n, from = dayKey()) {
  return Array.from({ length: n }, (_, i) => addDays(from, i - (n - 1)))
}

export function prettyDate(key) {
  return parseDay(key).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function shortDate(key) {
  return parseDay(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function timeLabel(iso) {
  return new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

// For <input type="datetime-local">
export function toLocalInput(date) {
  const d = new Date(date)
  return `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function hoursBetween(a, b) {
  return (new Date(b) - new Date(a)) / 36e5
}

// A sleep chunk counts for the day you woke up.
export function sleepForDay(sleep, key) {
  return sleep.filter((s) => dayKey(s.end) === key)
}

// Overlapping chunks are merged so time is never counted twice.
export function totalHours(chunks) {
  const spans = chunks
    .map((s) => [new Date(s.start).getTime(), new Date(s.end).getTime()])
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0])
  let total = 0
  let curStart = null
  let curEnd = null
  for (const [a, b] of spans) {
    if (curEnd === null || a > curEnd) {
      if (curEnd !== null) total += curEnd - curStart
      curStart = a
      curEnd = b
    } else {
      curEnd = Math.max(curEnd, b)
    }
  }
  if (curEnd !== null) total += curEnd - curStart
  return total / 36e5
}

export function overlapsAny(chunks, start, end) {
  const a = new Date(start).getTime()
  const b = new Date(end).getTime()
  return chunks.some((c) => a < new Date(c.end).getTime() && b > new Date(c.start).getTime())
}

export function formatHours(h) {
  const r = Math.round(h * 2) / 2
  return `${r % 1 === 0 ? r : r.toFixed(1)} h`
}

export function formatDuration(h) {
  const mins = Math.round(h * 60)
  const hh = Math.floor(mins / 60)
  const mm = mins % 60
  if (hh === 0) return `${mm} min`
  return mm ? `${hh} h ${mm} min` : `${hh} h`
}

export function weekdayShort(key) {
  return parseDay(key).toLocaleDateString('en-IN', { weekday: 'short' })
}

// Sleep for one day, with "no sleep" days counted as 0 and forgotten (blank) days left out.
// Returns null for a blank day.
export function sleepHoursOrNull(sleep, days, key) {
  const h = totalHours(sleepForDay(sleep, key))
  if (h > 0) return h
  return days?.[key]?.no_sleep ? 0 : null
}
