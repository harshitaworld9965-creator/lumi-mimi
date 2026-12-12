import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { supabase, hasSupabase } from './supabase'
import { DEFAULT_ITEMS } from '../data/defaultRoutine'
import { dayKey } from './dates'

const LOCAL_KEY = 'lumi-mimi-v1'
const StoreContext = createContext(null)

function freshState() {
  return {
    items: DEFAULT_ITEMS.map((it, i) => ({ ...it, id: crypto.randomUUID(), position: i, archived: false })),
    days: {},
    sleep: [],
  }
}

function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_KEY))
    if (saved && saved.items) return saved
  } catch {
    // ignore broken local data
  }
  return freshState()
}

const emptyDay = { energy: null, mood: null, done: [] }

export function StoreProvider({ session, children }) {
  const [state, setState] = useState(loadLocal)
  const [loading, setLoading] = useState(Boolean(session))
  const userId = session?.user?.id
  const stateRef = useRef(state)
  stateRef.current = state

  // Keep a copy on the device so the app opens instantly and works offline.
  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state))
  }, [state])

  // Load everything from Supabase after signing in.
  useEffect(() => {
    if (!supabase || !userId) return
    let cancelled = false
    async function load() {
      setLoading(true)
      const [itemsRes, daysRes, sleepRes] = await Promise.all([
        supabase.from('routine_items').select('*').order('position'),
        supabase.from('day_entries').select('*'),
        supabase.from('sleep_chunks').select('*'),
      ])
      if (cancelled) return
      if (itemsRes.error || daysRes.error || sleepRes.error) {
        console.error(itemsRes.error || daysRes.error || sleepRes.error)
        setLoading(false)
        return
      }
      let items = itemsRes.data
      // First sign-in: copy this device's routine up to Supabase.
      if (items.length === 0) {
        items = stateRef.current.items
        await supabase.from('routine_items').insert(items.map((it) => ({ ...it, user_id: userId })))
      }
      const days = {}
      daysRes.data.forEach((d) => {
        days[d.day] = { energy: d.energy, mood: d.mood, done: d.done || [], ...(d.no_sleep ? { no_sleep: true } : {}) }
      })
      const sleep = sleepRes.data.map((s) => ({ id: s.id, start: s.start_at, end: s.end_at }))
      setState({
        items: items.map(({ id, name, emoji, level, position, archived }) => ({ id, name, emoji, level, position, archived })),
        days,
        sleep,
      })
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [userId])

  const remote = useCallback(
    (fn) => {
      if (!supabase || !userId) return
      fn(supabase).then(({ error }) => error && console.error(error))
    },
    [userId]
  )

  const getDay = useCallback((key) => ({ ...emptyDay, ...stateRef.current.days[key] }), [])

  const updateDay = useCallback(
    (key, patch) => {
      const next = { ...emptyDay, ...stateRef.current.days[key], ...patch }
      setState((s) => ({ ...s, days: { ...s.days, [key]: next } }))
      remote((db) =>
        db.from('day_entries').upsert({ user_id: userId, day: key, ...next, updated_at: new Date().toISOString() })
      )
    },
    [remote, userId]
  )

  const toggleDone = useCallback(
    (key, itemId) => {
      const day = getDay(key)
      const isDone = day.done.includes(itemId)
      updateDay(key, { done: isDone ? day.done.filter((id) => id !== itemId) : [...day.done, itemId] })
      return !isDone
    },
    [getDay, updateDay]
  )

  const addSleep = useCallback(
    (start, end) => {
      const chunk = { id: crypto.randomUUID(), start: new Date(start).toISOString(), end: new Date(end).toISOString() }
      setState((s) => ({ ...s, sleep: [...s.sleep, chunk] }))
      remote((db) => db.from('sleep_chunks').insert({ id: chunk.id, user_id: userId, start_at: chunk.start, end_at: chunk.end }))
      // Logging sleep for a day that was marked "no sleep" removes that mark.
      const wokeOn = dayKey(chunk.end)
      if (stateRef.current.days[wokeOn]?.no_sleep) updateDay(wokeOn, { no_sleep: false })
    },
    [remote, userId, updateDay]
  )

  // Mark (or unmark) a day as "I didn't sleep", which is different from forgetting to log.
  const setNoSleep = useCallback((key, value) => updateDay(key, { no_sleep: value }), [updateDay])

  const deleteSleep = useCallback(
    (id) => {
      setState((s) => ({ ...s, sleep: s.sleep.filter((c) => c.id !== id) }))
      remote((db) => db.from('sleep_chunks').delete().eq('id', id))
    },
    [remote]
  )

  const saveItem = useCallback(
    (item) => {
      setState((s) => {
        const exists = s.items.some((it) => it.id === item.id)
        return { ...s, items: exists ? s.items.map((it) => (it.id === item.id ? item : it)) : [...s.items, item] }
      })
      remote((db) => db.from('routine_items').upsert({ ...item, user_id: userId }))
    },
    [remote, userId]
  )

  const addItem = useCallback(
    (name, emoji, level) => {
      const maxPos = Math.max(0, ...stateRef.current.items.map((it) => it.position))
      saveItem({ id: crypto.randomUUID(), name, emoji: emoji || '✨', level, position: maxPos + 1, archived: false })
    },
    [saveItem]
  )

  // Removing keeps the item's history (milestones never go down).
  const removeItem = useCallback(
    (id) => {
      const item = stateRef.current.items.find((it) => it.id === id)
      if (item) saveItem({ ...item, archived: true })
    },
    [saveItem]
  )

  const moveItem = useCallback(
    (id, direction) => {
      const item = stateRef.current.items.find((it) => it.id === id)
      const siblings = stateRef.current.items
        .filter((it) => !it.archived && it.level === item.level)
        .sort((a, b) => a.position - b.position)
      const index = siblings.findIndex((it) => it.id === id)
      const other = siblings[index + direction]
      if (!other) return
      saveItem({ ...item, position: other.position })
      saveItem({ ...other, position: item.position })
    },
    [saveItem]
  )

  const activeItems = state.items.filter((it) => !it.archived).sort((a, b) => a.level - b.level || a.position - b.position)

  const value = {
    loading,
    items: state.items,
    activeItems,
    days: state.days,
    sleep: state.sleep,
    setNoSleep,
    getDay,
    updateDay,
    toggleDone,
    addSleep,
    deleteSleep,
    saveItem,
    addItem,
    removeItem,
    moveItem,
    synced: hasSupabase && Boolean(userId),
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  return useContext(StoreContext)
}
