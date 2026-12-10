import { useEffect, useState } from 'react'
import { supabase, hasSupabase } from './lib/supabase'
import { StoreProvider, useStore } from './lib/store'
import BottomNav from './components/BottomNav'
import Celebrate from './components/Celebrate'
import Login from './screens/Login'
import Today from './screens/Today'
import Calendar from './screens/Calendar'
import Milestones from './screens/Milestones'
import Routine from './screens/Routine'

export default function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(hasSupabase)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setChecking(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (checking) return <Loading />
  if (hasSupabase && !session) return <Login />

  return (
    <StoreProvider session={session}>
      <Shell />
    </StoreProvider>
  )
}

function Shell() {
  const { loading } = useStore()
  const [tab, setTab] = useState('today')
  const [cheer, setCheer] = useState(null)

  if (loading) return <Loading />

  const celebrate = () => setCheer(Date.now())

  return (
    <div className="app">
      <main className="screen">
        {tab === 'today' && <Today celebrate={celebrate} goTo={setTab} />}
        {tab === 'calendar' && <Calendar />}
        {tab === 'milestones' && <Milestones />}
        {tab === 'routine' && <Routine />}
      </main>
      <BottomNav tab={tab} setTab={setTab} />
      {cheer && <Celebrate key={cheer} onDone={() => setCheer(null)} />}
    </div>
  )
}

function Loading() {
  return (
    <div className="loading">
      <img src="/characters/lumi-tea.png" alt="" />
      <p>Just a moment…</p>
    </div>
  )
}
