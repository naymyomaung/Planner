import { useEffect, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Bell, BookOpen, CalendarDays, Check, ChevronLeft,
  ChevronRight, Flower2, Heart, Home,
  Library, PenLine, Plus, Sparkles, StickyNote,
  Sun, Target, Trophy, X,
} from 'lucide-react'
import './App.css'

type Section = 'home' | 'planner' | 'challenges' | 'knowledge' | 'notes'
type PlannerPage = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly' | 'Review'

function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value])
  return [value, setValue] as const
}

const yangonTimeZone = 'Asia/Yangon'

function getYangonDateKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: yangonTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function getYangonNow(date = new Date()) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: yangonTimeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

function daysBetween(startKey: string, endKey: string) {
  const start = new Date(`${startKey}T00:00:00Z`)
  const end = new Date(`${endKey}T00:00:00Z`)
  return Math.floor((end.getTime() - start.getTime()) / 86400000)
}

const navItems = [
  { id: 'home' as Section, label: 'Home', icon: Home },
  { id: 'planner' as Section, label: 'Planner', icon: CalendarDays },
  { id: 'challenges' as Section, label: 'Challenges', icon: Trophy },
  { id: 'knowledge' as Section, label: 'Knowledge', icon: Library },
  { id: 'notes' as Section, label: 'Notes', icon: StickyNote },
]

function App() {
  const [section, setSection] = useState<Section>('home')
  const [plannerPage, setPlannerPage] = useState<PlannerPage>('Daily')
  const [coverOpen, setCoverOpen] = useState(false)
  const [isOpening, setIsOpening] = useState(false)
  const [activePopover, setActivePopover] = useState<'notifications' | 'profile' | null>(null)
  const [profile, setProfile] = useStoredState('myDailyProfile', null as null | { name: string; age: string; bio: string })
  const [showOnboarding, setShowOnboarding] = useState(!profile)
  const [onboardingName, setOnboardingName] = useState('')
  const [onboardingAge, setOnboardingAge] = useState('')
  const [onboardingBio, setOnboardingBio] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [theme, setTheme] = useStoredState<'default' | 'cute' | 'dark' | 'christmas'>('plannerTheme', 'default')
  const [bookDesign, setBookDesign] = useStoredState<'rose' | 'sage' | 'lavender' | 'midnight' | 'garden' | 'cottage' | 'christmas'>('plannerBookDesign', 'rose')
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  )
  const [notificationSentKeys, setNotificationSentKeys] = useStoredState<string[]>('notificationSentKeys', [])
  const [notificationSettings, setNotificationSettings] = useStoredState('notificationSettings', {
    challengeReminder: true,
    weeklyReview: true,
    dailyPlanner: true,
  })

  const openPlanner = () => {
    if (isOpening) return
    setIsOpening(true)
    window.setTimeout(() => setCoverOpen(true), 1100)
  }

  const requestNotifications = async () => {
    if (!('Notification' in window)) return
    const permission = await Notification.requestPermission()
    setNotificationsEnabled(permission === 'granted')
  }

  useEffect(() => {
    if (!notificationsEnabled) return
    const timer = window.setInterval(() => {
      const now = new Date()
      const dateKey = getYangonDateKey(now)
      const reminders: Array<{ enabled: boolean; key: string; title: string; body: string }> = [
        { enabled: notificationSettings.dailyPlanner, key: `daily-${dateKey}`, title: 'My Daily Planner', body: 'Open today’s planner and set one small intention.' },
        { enabled: notificationSettings.challengeReminder, key: `challenge-${dateKey}`, title: 'Bloom Challenge', body: 'A new day is ready. Complete today’s challenge square.' },
        { enabled: notificationSettings.weeklyReview, key: `review-${dateKey}`, title: 'Weekly Reflection', body: 'Take a gentle moment to review your week.' },
      ]
      const hour = now.getHours()
      const minute = now.getMinutes()
      if (hour === 8 && minute === 0) sendReminder(reminders[0])
      if (hour === 20 && minute === 0) sendReminder(reminders[1])
      if (now.getDay() === 0 && hour === 18 && minute === 0) sendReminder(reminders[2])

      function sendReminder(reminder: { enabled: boolean; key: string; title: string; body: string }) {
        if (!reminder.enabled || notificationSentKeys.includes(reminder.key)) return
        new Notification(reminder.title, { body: reminder.body, icon: '/favicon.svg' })
        setNotificationSentKeys((keys) => [...keys.filter((key) => key !== reminder.key), reminder.key])
      }
    }, 30000)
    return () => window.clearInterval(timer)
  }, [notificationsEnabled, notificationSettings, notificationSentKeys, setNotificationSentKeys])

  useEffect(() => {
    if (!activePopover) return

    const dismiss = (event: Event) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('.top-popover') || target?.closest('[aria-label="Notifications"]') || target?.closest('[aria-label="Profile"]')) return
      setActivePopover(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePopover(null)
    }
    const onScroll = () => setActivePopover(null)
    const onTouchMove = () => setActivePopover(null)
    let pointerLeaveTimer: number | undefined
    const onPointerMove = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('.top-popover') || target?.closest('[aria-label="Notifications"]') || target?.closest('[aria-label="Profile"]')) {
        window.clearTimeout(pointerLeaveTimer)
        return
      }
      window.clearTimeout(pointerLeaveTimer)
      pointerLeaveTimer = window.setTimeout(() => setActivePopover(null), 120)
    }

    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('pointermove', onPointerMove)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('touchmove', onTouchMove, { passive: true })

    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [activePopover])

  useEffect(() => setActivePopover(null), [section])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.bookDesign = bookDesign
  }, [theme, bookDesign])

  if (!coverOpen) {
    return (
      <div className={`cover-screen ${isOpening ? 'opening' : ''}`}>
        {showOnboarding && (
          <div className="onboarding-backdrop" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
            <form className="onboarding-card" onSubmit={(event) => {
              event.preventDefault()
              if (!onboardingName.trim()) return
              setProfile({ name: onboardingName.trim(), age: onboardingAge.trim(), bio: onboardingBio.trim() })
              setShowOnboarding(false)
            }}>
              <div className="onboarding-flower">✿</div>
              <span className="eyebrow">WELCOME TO MY DAILY</span>
              <h1 id="welcome-title">Make this planner yours</h1>
              <p>A few little details to start your new journal.</p>
              <label>Name<input required autoFocus value={onboardingName} onChange={(e) => setOnboardingName(e.target.value)} placeholder="Your name" /></label>
              <label>Age<input type="number" min="1" max="120" value={onboardingAge} onChange={(e) => setOnboardingAge(e.target.value)} placeholder="Optional" /></label>
              <label>A little bio<textarea value={onboardingBio} onChange={(e) => setOnboardingBio(e.target.value)} placeholder="Tell me about your life, dreams or interests..." /></label>
              <button className="onboarding-submit" type="submit">Create my planner <ArrowRight size={16} /></button>
            </form>
          </div>
        )}
        {isOpening && (
          <div className="book-inside" aria-hidden="true">
            <div className="inside-page inside-left"><span>✿</span></div>
            <div className="inside-page inside-right"><span>My Daily</span></div>
            <div className="turning-page"><span /></div>
          </div>
        )}
        <div className={`cover-book ${isOpening ? 'opening' : ''}`}>
          <svg className="christmas-cover-svgs" viewBox="0 0 420 620" aria-hidden="true">
            <g className="christmas-corner">
              <path d="M35 20L70 150L105 20Z" fill="#f7f1df"/>
              <circle cx="70" cy="45" r="7" fill="#d66a67"/><circle cx="70" cy="72" r="7" fill="#f2c46d"/>
              <circle cx="70" cy="99" r="7" fill="#d66a67"/><circle cx="70" cy="126" r="7" fill="#f2c46d"/>
            </g>
            <g className="christmas-bells">
              <path d="M320 95c18-22 48-10 45 12-3 20-25 30-45 20-16-8-17-22 0-32Z" fill="#edc46b"/>
              <circle cx="345" cy="143" r="7" fill="#b75d55"/>
            </g>
            <g className="christmas-snow" fill="#fffdf7">
              <circle cx="290" cy="38" r="3"/><circle cx="330" cy="52" r="2"/><circle cx="360" cy="28" r="3"/>
              <circle cx="55" cy="205" r="2"/><circle cx="94" cy="250" r="3"/><circle cx="370" cy="210" r="2"/>
            </g>
          </svg>
          <div className="cover-ribbon" />
          <div className="cover-flowers"><span>✿</span><span>❀</span></div>
          <div className="cover-title">My<br />Daily</div>
          <div className="cover-subtitle">Planner</div>
          <div className="cover-owner">{profile?.name ? `${profile.name}'s Journey · 2026` : 'My Journey · 2026'}</div>
          <button className="open-button" onClick={openPlanner} disabled={isOpening}>
            {isOpening ? 'Opening...' : 'Open planner'}
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setSection('home')}>
          <span className="brand-mark"><Flower2 size={19} /></span>
          <span>my daily</span>
        </button>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => setSection(item.id)}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <button aria-label="Notifications" className="notification-button" onClick={() => setActivePopover(activePopover === 'notifications' ? null : 'notifications')}><Bell size={18} /></button>
          <button className="avatar" aria-label="Profile" onClick={() => setActivePopover(activePopover === 'profile' ? null : 'profile')}>{profile?.name?.charAt(0).toUpperCase() || 'M'}</button>
        </div>
        {activePopover && (
          <div className="top-popover">
            <button className="popover-close" aria-label="Close" onClick={() => setActivePopover(null)}><X size={15} /></button>
            {activePopover === 'notifications' && (
              <>
                <div className="notifications-heading"><label>Notifications</label></div>
                <div className="notification-settings">
                  <span>Browser notifications</span>
                  <button className={notificationsEnabled?'enabled':''} onClick={requestNotifications}>{notificationsEnabled?'Enabled':'Allow'}</button>
                </div>
                {notificationsEnabled && (
                  <div className="notification-toggles">
                    {(['dailyPlanner','challengeReminder','weeklyReview'] as const).map((key)=>(
                      <label key={key}><span>{key==='dailyPlanner'?'Daily planner':key==='challengeReminder'?'Challenge':'Weekly review'}</span><input type="checkbox" checked={notificationSettings[key]} onChange={(event)=>setNotificationSettings({...notificationSettings,[key]:event.target.checked})}/><i /></label>
                    ))}
                  </div>
                )}
              </>
            )}
            {activePopover === 'profile' && (
              <><div className="profile-card"><div>{profile?.name?.charAt(0).toUpperCase() || 'M'}</div><span><strong>{profile?.name || 'Mia'}</strong><small>{profile?.age ? `${profile.age} · ` : ''}Personal planner</small></span></div>{profile?.bio && <p className="profile-bio">{profile.bio}</p>}<button className="profile-action" onClick={()=>setSection('notes')}>My journal</button><button className="profile-action" onClick={()=>setSection('challenges')}>My challenges</button><button className="profile-action settings-action" onClick={()=>{setShowSettings(true);setActivePopover(null)}}>Settings</button></>
            )}
          </div>
        )}
      </header>

      <main className="main-stage">
        {section === 'home' && <HomePage setSection={setSection} setPlannerPage={setPlannerPage} />}
        {section === 'planner' && <PlannerPageView page={plannerPage} setPage={setPlannerPage} />}
        {section === 'challenges' && <ChallengesPage />}
        {section === 'knowledge' && <KnowledgePage />}
        {section === 'notes' && <NotesPage />}
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => setSection(item.id)}>
              <Icon size={20} strokeWidth={1.8} /><span>{item.label}</span>
            </button>
          )
        })}
      </nav>
      {showSettings && (
        <div className="settings-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-title">
          <div className="settings-modal">
            <button className="settings-close" aria-label="Close settings" onClick={()=>setShowSettings(false)}>×</button>
            <span className="eyebrow">MY PLANNER</span>
            <h2 id="settings-title">Settings</h2>

            <section className="settings-section">
              <div className="settings-section-heading"><div><span>Theme</span><small>Choose your planner mood</small></div></div>
              <div className="theme-options">
                {([
                  ['default','Default','Cream'],
                  ['cute','Cute','Pastel'],
                  ['dark','Dark','Night'],
                  ['christmas','Christmas','Festive'],
                ] as const).map(([id,label,description])=>(
                  <button key={id} className={theme===id?'active':''} onClick={()=>setTheme(id)}>
                    <span className={`theme-preview ${id}`} />
                    <strong>{label}</strong><small>{description}</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="settings-section">
              <div className="settings-section-heading"><div><span>Book design</span><small>Cover and spine style</small></div></div>
              <div className="book-options">
                {([
                  ['rose','Rose Pink','sage'],
                  ['sage','Soft Sage','sage'],
                  ['lavender','Lavender','lavender'],
                  ['midnight','Midnight','midnight'],
                  ['garden','Garden Reward','garden'],
                  ['cottage','Cottage Reward','cottage'],
                  ['christmas','Christmas','christmas'],
                ] as const).map(([id,label,preview])=>{
                  const earnedBadges=JSON.parse(localStorage.getItem('earnedBadges')||'[]') as string[]
                  const unlocked=id==='garden'||id==='cottage'?earnedBadges.includes(id):true
                  return (
                    <button key={id} className={bookDesign===id?'active':''} disabled={!unlocked} onClick={()=>setBookDesign(id)}>
                      <span className={`book-preview ${preview}`}>{!unlocked?'🔒':'✿'}</span>
                      <strong>{label}</strong><small>{unlocked?'Available':'Complete a 30-day challenge'}</small>
                    </button>
                  )
                })}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

function HomePage({ setSection, setPlannerPage }: { setSection: (s: Section) => void, setPlannerPage: (p: PlannerPage) => void }) {
  const [profile] = useStoredState('myDailyProfile', null as null | { name: string; age: string; bio: string })
  const [tasks, setTasks] = useStoredState('dailyTasks', [
    { text: 'Prepare presentation', done: true },
    { text: 'Read 20 pages', done: false },
    { text: 'Evening yoga', done: false },
  ])
  const addTask = () => {
    const text = window.prompt('Add a little thing for today:')
    if (text?.trim()) setTasks([...tasks, { text: text.trim(), done: false }])
  }
  return (
    <div className="home-grid">
      <section className="paper-panel welcome-panel">
        <div className="date-line"><Sun size={18} /> Thursday, December 20</div>
        <h1>Good morning, {profile?.name || 'Mia'} <span>♡</span></h1>
        <p className="welcome-copy">A gentle reminder: progress, not perfection.</p>
        <div className="quote-card">
          <Sparkles size={16} />
          <span>“The secret of getting ahead is getting started.”</span>
        </div>
      </section>

      <section className="paper-panel goals-panel">
        <div className="panel-heading"><div><span className="eyebrow">THIS MONTH</span><h2>December goals</h2></div><button onClick={() => setSection('planner')}><Plus size={16} /> View goals</button></div>
        <div className="goal-row"><span className="goal-icon pink"><Heart size={16} /></span><div><strong>Practice self-care</strong><div className="progress"><i style={{ width: '72%' }} /></div></div><b>18/25</b></div>
        <div className="goal-row"><span className="goal-icon sage"><BookOpen size={16} /></span><div><strong>Read 4 books</strong><div className="progress"><i style={{ width: '50%' }} /></div></div><b>2/4</b></div>
        <div className="goal-row"><span className="goal-icon lilac"><Target size={16} /></span><div><strong>Learn English</strong><div className="progress"><i style={{ width: '84%' }} /></div></div><b>21/25</b></div>
      </section>

      <section className="paper-panel today-panel">
        <div className="panel-heading"><div><span className="eyebrow">TODAY</span><h2>Daily little things</h2></div><div className="panel-actions"><button className="icon-button" onClick={addTask}><Plus size={17} /></button><button className="icon-button" onClick={() => { setSection('planner'); setPlannerPage('Daily') }}><ArrowRight size={17} /></button></div></div>
        <div className="task-list">
          {tasks.map((task, i) => (
            <label key={task.text} className={task.done ? 'done' : ''}>
              <input type="checkbox" checked={task.done} onChange={() => setTasks(tasks.map((t, j) => j === i ? { ...t, done: !t.done } : t))} />
              <span className="custom-check">{task.done && <Check size={12} />}</span>
              <span>{task.text}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="paper-panel challenge-panel">
        <div className="challenge-art"><div className="flower-art">✿</div><div className="challenge-badge">DAY 12</div></div>
        <div className="challenge-info"><span className="eyebrow">ACTIVE CHALLENGE</span><h3>Self-care bloom</h3><p>12 day streak</p><div className="mini-progress"><i style={{ width: '40%' }} /></div></div>
      </section>

      <section className="paper-panel recent-panel">
        <div className="panel-heading"><div><span className="eyebrow">JUMP BACK IN</span><h2>Recent pages</h2></div></div>
        <div className="recent-list">
          <button onClick={() => { setSection('planner'); setPlannerPage('Weekly') }}><span className="recent-icon"><CalendarDays size={17} /></span><div><strong>Weekly Planner</strong><small>Dec 16 – 22</small></div><ChevronRight size={16} /></button>
          <button onClick={() => setSection('notes')}><span className="recent-icon lilac-bg"><PenLine size={17} /></span><div><strong>Gratitude Journal</strong><small>Edited yesterday</small></div><ChevronRight size={16} /></button>
          <button onClick={() => setSection('knowledge')}><span className="recent-icon green-bg"><BookOpen size={17} /></span><div><strong>Study Techniques</strong><small>Saved 3 articles</small></div><ChevronRight size={16} /></button>
        </div>
      </section>
    </div>
  )
}

function PlannerPageView({ page, setPage }: { page: PlannerPage, setPage: (p: PlannerPage) => void }) {
  const pages: PlannerPage[] = ['Yearly', 'Monthly', 'Weekly', 'Daily', 'Review']
  const [periodOffset, setPeriodOffset] = useState(0)
  useEffect(() => setPeriodOffset(0), [page])
  const periodLabel = page === 'Daily'
    ? 'Today'
    : page === 'Weekly'
      ? 'This week'
      : page === 'Monthly'
        ? 'December 2026'
        : page === 'Yearly'
          ? '2026'
          : 'This week'
  return (
    <div className="planner-wrap">
      <div className="planner-toolbar">
        <button aria-label="Previous entry" onClick={() => setPeriodOffset(periodOffset - 1)}><ChevronLeft size={16} /></button>
        <div><span className="eyebrow">CURRENT {page.toUpperCase()}</span><strong>{periodOffset === 0 ? periodLabel : page === 'Daily'
          ? new Date(2026, 11, 20 + periodOffset).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
          : periodLabel}</strong></div>
        <button aria-label="Next entry" disabled={periodOffset === 0} onClick={() => setPeriodOffset(periodOffset + 1)}><ChevronRight size={16} /></button>
      </div>
      <div className="bookmark-tabs">
        {pages.map((p) => <button key={p} className={page === p ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>)}
      </div>
      <div className="open-book">
        {page === 'Daily' ? <DailySpread periodOffset={periodOffset} /> : <GenericSpread page={page} periodOffset={periodOffset} />}
      </div>
    </div>
  )
}

function DailySpread({ periodOffset }: { periodOffset: number }) {
  const dayOffset = periodOffset
  const date = new Date(2026, 11, 20 + dayOffset)
  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' })
  const dayNumber = date.getDate()
  const monthName = date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
  const [schedule, setSchedule] = useStoredState('schedule', [
    { time: '08:00', text: 'Morning coffee & journal' },
    { time: '10:30', text: 'Team project meeting' },
    { time: '14:00', text: 'Deep work session' },
  ])
  const [note, setNote] = useStoredState('dailyNote', '')
  const [priorities, setPriorities] = useStoredState(`dailyPriorities-${dayOffset}`, [
    { text: 'Finish presentation', done: true },
    { text: 'Read for 30 minutes', done: false },
    { text: 'Take a mindful walk', done: false },
  ])
  const [todoFilter, setTodoFilter] = useState<'all' | 'open' | 'done'>('all')
  const filteredPriorities = priorities.filter((item) =>
    todoFilter === 'all' ? true : todoFilter === 'done' ? item.done : !item.done
  )
  const [newPriority, setNewPriority] = useState('')
  const [editingPriority, setEditingPriority] = useState<number | null>(null)
  const [editPriorityText, setEditPriorityText] = useState('')
  const addPriority = () => {
    if (!newPriority.trim()) return
    setPriorities([...priorities, { text: newPriority.trim(), done: false }])
    setNewPriority('')
  }
  return (
    <>
      <section className="book-page left-page">
        <div className="page-top"><div><span className="eyebrow">DAILY PLANNER</span><h1>{dayName}</h1></div><div className="date-stamp"><strong>{dayNumber}</strong><span>{monthName}</span></div></div>
        <div className="tape tape-pink" />
        <h3>Today's intentions</h3>
        <textarea className="lined-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Today I want to..." />
        <h3>Schedule</h3>
        <div className="schedule-list">
          {schedule.map((item, i) => (
            <div key={i}><time>{item.time}</time><input value={item.text} onChange={(e) => setSchedule(schedule.map((v, j) => j === i ? { ...v, text: e.target.value } : v))} /></div>
          ))}
          <button className="add-line" onClick={() => setSchedule([...schedule, { time: '16:00', text: '' }])}><Plus size={14} /> Add time</button>
        </div>
      </section>
      <section className="book-page right-page">
        <div className="doodle doodle-sun">☀</div>
        <div className="todo-heading"><h3>Top priorities</h3></div>
        <form className="todo-create" onSubmit={(event) => { event.preventDefault(); addPriority() }}>
          <input value={newPriority} onChange={(event) => setNewPriority(event.target.value)} placeholder="Add a priority..." />
          <button type="submit" aria-label="Create priority"><Plus size={14} /></button>
        </form>
        <div className="todo-filter" aria-label="Filter priorities">
          {(['all','open','done'] as const).map((filter)=><button key={filter} className={todoFilter===filter?'active':''} onClick={()=>setTodoFilter(filter)}>{filter}</button>)}
        </div>
        <div className="priority-list">
          {filteredPriorities.length ? filteredPriorities.map((priority)=> {
            const i = priorities.indexOf(priority)
            return editingPriority === i ? (
              <form key={`${priority.text}-${i}`} className="todo-edit" onSubmit={(event) => {
                event.preventDefault()
                if (!editPriorityText.trim()) return
                setPriorities(priorities.map((item,j)=>j===i?{...item,text:editPriorityText.trim()}:item))
                setEditingPriority(null)
              }}>
                <div className="todo-edit-field">
                  <span>Edit priority</span>
                  <input aria-label="Edit priority text" autoFocus value={editPriorityText} onChange={(event)=>setEditPriorityText(event.target.value)} />
                </div>
                <div className="todo-edit-actions">
                  <button type="submit" aria-label="Save"><Check size={13} /><span>Save</span></button>
                  <button type="button" aria-label="Cancel" onClick={()=>setEditingPriority(null)}><X size={13} /><span>Cancel</span></button>
                </div>
              </form>
            ) : (
              <div className="todo-row" key={`${priority.text}-${i}`}>
                <label><input type="checkbox" checked={priority.done} onChange={()=>setPriorities(priorities.map((item,j)=>j===i?{...item,done:!item.done}:item))} /><span /><button type="button" className="todo-text-button" title="Click to edit" onClick={()=>{setEditingPriority(i);setEditPriorityText(priority.text)}}><b>{priority.text}</b></button></label>
                <div className="todo-actions">
                  <button className="edit-action" aria-label={`Edit priority: ${priority.text}`} title="Edit" onClick={()=>{setEditingPriority(i);setEditPriorityText(priority.text)}}><PenLine size={13} /><span>Edit</span></button>
                  <button aria-label="Delete priority" onClick={()=>setPriorities(priorities.filter((_,j)=>j!==i))}><X size={12} /></button>
                </div>
              </div>
            )
          }) : <p className="empty-todos">No {todoFilter === 'all' ? '' : todoFilter} priorities.</p>}
        </div>
        <h3>Notes</h3>
        <textarea className="grid-note" placeholder="Write something lovely..." />
        <div className="reflection-box"><div><span>Today, I felt</span><div className="moods"><button>😊</button><button>🙂</button><button>😌</button><button>🌿</button></div></div><div><span>Small win</span><input placeholder="I am proud that..." /></div></div>
      </section>
    </>
  )
}

function GenericSpread({ page, periodOffset }: { page: PlannerPage, periodOffset: number }) {
  const [text, setText] = useStoredState(`planner-${page}`, '')
  const [todos, setTodos] = useStoredState<{ text: string; done: boolean }[]>(`todos-${page}-${periodOffset}`, [])
  const [todoFilter, setTodoFilter] = useState<'all' | 'open' | 'done'>('all')
  const [newTodo, setNewTodo] = useState('')
  const [editingTodo, setEditingTodo] = useState<number | null>(null)
  const [editTodoText, setEditTodoText] = useState('')
  const filteredTodos = todos.filter((todo) =>
    todoFilter === 'all' ? true : todoFilter === 'done' ? todo.done : !todo.done
  )
  const addTodo = () => {
    if (!newTodo.trim()) return
    setTodos([...todos, { text: newTodo.trim(), done: false }])
    setNewTodo('')
  }
  return (
    <>
      <section className="book-page left-page generic-left">
        <span className="eyebrow">{page.toUpperCase()} PLANNER</span>
        <h1>{page === 'Review' ? 'A gentle look back' : `${page} intentions`}</h1>
        {page === 'Monthly' && <div className="month-calendar">{['S','M','T','W','T','F','S'].map((d,i)=><b key={`d${i}`}>{d}</b>)}{Array.from({length:31},(_,i)=><button className={i===19?'selected':''} key={i}>{i+1}</button>)}</div>}
        {page === 'Weekly' && <div className="week-days">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=><div key={d}><b>{d}</b><span>{16+i}</span><textarea placeholder="..." /></div>)}</div>}
        {page === 'Yearly' && <div className="year-grid">{['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m=><div key={m}><b>{m}</b><span /></div>)}</div>}
        {page === 'Review' && <div className="review-prompts"><label>What went well?<textarea /></label><label>What did I learn?<textarea /></label></div>}
      </section>
      <section className="book-page right-page">
        <h3>{page === 'Review' ? 'Next week' : 'Notes & priorities'}</h3>
        {page !== 'Review' && (
          <div className="planner-todos">
            <div className="todo-heading"><h3>To-do list</h3></div>
            <form className="todo-create" onSubmit={(event)=>{event.preventDefault();addTodo()}}>
              <input value={newTodo} onChange={(event)=>setNewTodo(event.target.value)} placeholder={`Add a ${page.toLowerCase()} todo...`} />
              <button type="submit" aria-label="Create todo"><Plus size={14} /></button>
            </form>
            <div className="todo-filter">{(['all','open','done'] as const).map((filter)=><button key={filter} className={todoFilter===filter?'active':''} onClick={()=>setTodoFilter(filter)}>{filter}</button>)}</div>
            <div className="priority-list">
              {filteredTodos.length ? filteredTodos.map((todo)=>{
                const i=todos.indexOf(todo)
                return editingTodo === i ? (
                  <form key={`${todo.text}-${i}`} className="todo-edit" onSubmit={(event)=>{
                    event.preventDefault()
                    if (!editTodoText.trim()) return
                    setTodos(todos.map((item,j)=>j===i?{...item,text:editTodoText.trim()}:item))
                    setEditingTodo(null)
                  }}>
                    <div className="todo-edit-field">
                      <span>Edit todo</span>
                      <input aria-label="Edit todo text" autoFocus value={editTodoText} onChange={(event)=>setEditTodoText(event.target.value)} />
                    </div>
                    <div className="todo-edit-actions">
                      <button type="submit" aria-label="Save todo"><Check size={13} /><span>Save</span></button>
                      <button type="button" aria-label="Cancel edit" onClick={()=>setEditingTodo(null)}><X size={13} /><span>Cancel</span></button>
                    </div>
                  </form>
                ) : (
                  <div className="todo-row" key={`${todo.text}-${i}`}>
                    <label><input type="checkbox" checked={todo.done} onChange={()=>setTodos(todos.map((item,j)=>j===i?{...item,done:!item.done}:item))}/><span/><button type="button" className="todo-text-button" title="Click to edit" onClick={()=>{setEditingTodo(i);setEditTodoText(todo.text)}}><b>{todo.text}</b></button></label>
                    <div className="todo-actions">
                      <button className="edit-action" aria-label={`Edit todo: ${todo.text}`} title="Edit" onClick={()=>{setEditingTodo(i);setEditTodoText(todo.text)}}><PenLine size={13} /><span>Edit</span></button>
                      <button aria-label="Delete todo" onClick={()=>setTodos(todos.filter((_,j)=>j!==i))}><X size={12} /></button>
                    </div>
                  </div>
                )
              }) : <p className="empty-todos">No {todoFilter === 'all' ? '' : todoFilter} todos.</p>}
            </div>
          </div>
        )}
        <textarea className="grid-note large" value={text} onChange={(e)=>setText(e.target.value)} placeholder="Write here..." />
      </section>
    </>
  )
}

function ChallengesPage() {
  const [colored, setColored] = useStoredState<number[]>('coloredDays', [])
  const [completedDays, setCompletedDays] = useStoredState<number[]>('challengeCompletedDays', [])
  const [challengeStartDate, setChallengeStartDate] = useStoredState('challengeStartDate', getYangonDateKey())
  const [lastChallengeActivity, setLastChallengeActivity] = useStoredState('challengeLastActivity', getYangonDateKey())
  const [earnedBadges, setEarnedBadges] = useStoredState<string[]>('earnedBadges', [])
  const [activeBadge, setActiveBadge] = useStoredState('activeBadge', '')
  const [showReward, setShowReward] = useState(false)
  const colors = ['#efb7ba','#e7c1d8','#b9c9ae','#c9b7db','#f2cd96']
  const [now, setNow] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(1)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  const todayKey = getYangonDateKey(now)
  const elapsedDays = Math.max(0, daysBetween(challengeStartDate, todayKey))
  const currentDay = Math.min(30, elapsedDays + 1)
  const unlockedDay = Math.min(30, Math.max(currentDay, completedDays.length ? Math.max(...completedDays) + 1 : 1))

  useEffect(() => setSelectedDay((day) => day > unlockedDay ? unlockedDay : day), [unlockedDay])

  useEffect(() => {
    if (completedDays.length >= 30) return
    const inactiveDays = daysBetween(lastChallengeActivity, todayKey)
    if (inactiveDays >= 2) {
      setCompletedDays([])
      setColored([])
      setChallengeStartDate(todayKey)
      setLastChallengeActivity(todayKey)
      setSelectedDay(1)
    }
  }, [todayKey, lastChallengeActivity, completedDays.length, setChallengeStartDate, setColored, setCompletedDays, setLastChallengeActivity])

  const resetChallenge = () => {
    setCompletedDays([])
    setColored([])
    setChallengeStartDate(todayKey)
    setLastChallengeActivity(todayKey)
    setSelectedDay(1)
  }

  const badgeCatalog = [
    { id: 'flower', title: 'Bloom Garden', image: '/flower.jpg' },
    { id: 'garden', title: 'Waterfall Garden', image: '/house.jpg' },
    { id: 'house', title: 'Cottage Garden', image: '/garden.jpg' },
  ]

  return (
    <div className="challenges-layout">
      <section className="challenge-head paper-panel">
        <div><span className="eyebrow">30-DAY CHALLENGE</span><h1>Bloom together</h1><p>{getYangonNow(now)} · Yangon</p></div>
        <div className="challenge-head-actions">
          <div className="streak-card"><Trophy size={18} /><div><strong>{completedDays.length} days complete</strong><span>Day {currentDay} unlocked</span></div></div>
          <button className="reset-challenge" onClick={resetChallenge} title="Reset challenge progress">Reset</button>
        </div>
      </section>
      <section className="tracker-panel reward-tracker paper-panel">
        <div className="panel-heading"><div><span className="eyebrow">COLORING TRACKER</span><h2>Your flower garden</h2></div><div className="tracker-countdown"><span>{Math.max(0,30-completedDays.length)}</span> days to finish</div></div>
        <div className="reward-art flower-square-art">
          <div className="flower-square-grid" aria-label="30-day coloring grid">
            {Array.from({length:30},(_,i)=>{
              const n=i+1
              const isLocked=n>unlockedDay
              const isComplete=completedDays.includes(n)
              return (
                <button key={n} className={`${isComplete?'colored':''} ${isLocked?'locked':''} ${selectedDay===n?'selected':''}`} style={isComplete?{background: colors[(n-1)%colors.length]}:undefined} disabled={isLocked} onClick={()=>{
                  setSelectedDay(n)
                  if (isComplete) {
                    setCompletedDays(completedDays.filter((day)=>day!==n))
                    setColored(colored.filter((day)=>day!==n))
                  } else {
                    const nextCompleted=[...completedDays,n].sort((a,b)=>a-b)
                    setCompletedDays(nextCompleted)
                    setColored([...colored.filter((day)=>day!==n),n])
                    setLastChallengeActivity(todayKey)
                    if (nextCompleted.length===30) {
                      const options=['flower','garden','house']
                      const available=options.filter((badge)=>!earnedBadges.includes(badge))
                      const pool=available.length?available:options
                      const reward=pool[Math.floor(Math.random()*pool.length)]
                      setEarnedBadges([...earnedBadges.filter((badge)=>badge!==reward),reward])
                      setActiveBadge(reward)
                      setShowReward(true)
                    }
                  }
                }}>
                  {n}
                </button>
              )
            })}
          </div>
        </div>
      </section>
      <section className="badge-section paper-panel">
        <div className="badge-section-heading">
          <span className="eyebrow">MY BADGES</span>
          <h2>30-Day Reward Badges</h2>
        </div>
        <div className="badge-card-grid">
          {badgeCatalog.map((badge) => {
            const earned = earnedBadges.includes(badge.id)
            return (
              <article key={badge.id} className={`badge-card ${earned ? 'earned' : 'locked'} ${activeBadge === badge.id ? 'active' : ''}`}>
                <div className="badge-card-image">
                  <img src={badge.image} alt={badge.title} />
                  {!earned && <div className="badge-card-lock"><span>🔒</span><small>30 days</small></div>}
                </div>
                <div className="badge-card-copy">
                  <span className="eyebrow">{earned ? 'UNLOCKED' : 'LOCKED'}</span>
                  <h3>{badge.title}</h3>
                  {earned ? <a className="download-badge" href={badge.image} download={`${badge.title}.jpg`}>Save badge</a> : <p>Complete a 30-day journey</p>}
                </div>
              </article>
            )
          })}
        </div>
      </section>
      {showReward && activeBadge && (
        <div className="reward-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reward-title">
          <div className="reward-modal">
            <div className="confetti" aria-hidden="true">
              {Array.from({length:24},(_,i)=><i key={i} style={{ '--i': i } as React.CSSProperties} />)}
            </div>
            <button className="reward-close" aria-label="Close reward" onClick={()=>setShowReward(false)}>×</button>
            <span className="reward-sparkle">✦</span>
            <span className="eyebrow">30 DAYS COMPLETE</span>
            <h2 id="reward-title">Congratulations!</h2>
            <p>You finished every square and unlocked a new badge.</p>
            {(() => {
              const reward = badgeCatalog.find((badge)=>badge.id===activeBadge)!
              return (
                <div className="reward-modal-badge">
                  <img src={reward.image} alt={reward.title} />
                  <h3>{reward.title}</h3>
                </div>
              )
            })()}
            <div className="reward-modal-actions">
              <button onClick={()=>{resetChallenge();setShowReward(false)}}>Start next 30 days</button>
              <a href={badgeCatalog.find((badge)=>badge.id===activeBadge)?.image} download>Save badge</a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const articles = [
  { category:'Study techniques', title:'Make studying feel lighter', intro:'Simple ways to learn deeply without burning out.', color:'pink', icon:'✦' },
  { category:'Time management', title:'Plan a calm and productive week', intro:'A flexible weekly planning method.', color:'sage', icon:'☼' },
  { category:'Self improvement', title:'Small habits, real change', intro:'Build routines that fit your real life.', color:'lilac', icon:'♡' },
]

function KnowledgePage() {
  const [selected, setSelected] = useState<(typeof articles)[number] | null>(null)
  const [saved, setSaved] = useStoredState<string[]>('savedArticles', [])
  const [category, setCategory] = useState('For you')
  const visibleArticles = category === 'Saved'
    ? articles.filter((article)=>saved.includes(article.title))
    : category === 'For you'
      ? articles
      : category === 'Growth'
        ? articles.filter((article)=>article.category.toLowerCase().includes('self improvement'))
      : articles.filter((article)=>article.category.toLowerCase().includes(category.toLowerCase()))
  return (
    <div className="knowledge-layout">
      <section className="knowledge-head paper-panel">
        <div><span className="eyebrow">THE LITTLE LIBRARY</span><h1>Learn something kind.</h1><p>Practical ideas for a softer, more focused life.</p></div>
        <div className="library-drawing">⌑<br />✿</div>
      </section>
      <div className="category-row">{['For you','Study','Time','Growth','Saved'].map((item)=><button key={item} className={category===item?'active':''} onClick={()=>{setCategory(item);setSelected(null)}}>{item}</button>)}</div>
      {selected ? (
        <article className="article-view paper-panel">
          <button className="back-button" onClick={()=>setSelected(null)}><ArrowLeft size={16} /> Back to library</button>
          <button className={`save-button ${saved.includes(selected.title)?'saved':''}`} onClick={()=>setSaved(saved.includes(selected.title)?saved.filter((title)=>title!==selected.title):[...saved,selected.title])}>
            <Heart size={15} fill={saved.includes(selected.title)?'currentColor':'none'} /> {saved.includes(selected.title)?'Saved':'Save article'}
          </button>
          <span className="eyebrow">{selected.category}</span><h1>{selected.title}</h1>
          <p className="article-lead">{selected.intro}</p>
          <h2>Start with one gentle step</h2><p>Choose a method that matches the moment. Consistency grows when the first step feels easy enough to repeat.</p>
          <div className="tip-box"><Sparkles size={17} /><div><strong>Try this today</strong><p>Set a 10-minute timer and do only one small part of the task.</p></div></div>
        </article>
      ) : (
        <section className="article-grid">
          {visibleArticles.length ? visibleArticles.map((a)=><button key={a.title} className="article-card" onClick={()=>setSelected(a)}><div className={`article-art ${a.color}`}><span>{a.icon}</span></div><div><span className="eyebrow">{a.category}</span><h3>{a.title}</h3><p>{a.intro}</p><small>5 min read →</small></div></button>) : <div className="empty-state">Save an article and it will appear here.</div>}
        </section>
      )}
    </div>
  )
}

function NotesPage() {
  const [text, setText] = useStoredState('freeNote', 'Today I am grateful for...')
  const [activeNote, setActiveNote] = useState(0)
  const notes = ['Gratitude journal','Free notes','Mood tracker','Reading list','Monthly memories','Letter to future me']
  return (
    <div className="notes-layout">
      <aside className="notes-index paper-panel">
        <div className="panel-heading"><div><span className="eyebrow">MY NOTEBOOK</span><h2>All pages</h2></div><button className="icon-button"><Plus size={16} /></button></div>
        {notes.map((n,i)=><button key={n} className={i===activeNote?'active':''} onClick={()=>setActiveNote(i)}><span>{i===0?'♡':i===1?'✎':i===2?'☻':i===3?'▤':i===4?'✿':'✉'}</span>{n}</button>)}
      </aside>
      <section className="journal-page paper-panel">
        <div className="tape tape-lilac" />
        <div className="page-top"><div><span className="eyebrow">DECEMBER 20</span><h1>{notes[activeNote]}</h1></div><div className="pressed-flower">{activeNote===2?'☻':activeNote===3?'▤':activeNote===4?'❀':activeNote===5?'✉':'❀'}</div></div>
        <label className="prompt"><b>Three good things</b><textarea value={text} onChange={(e)=>setText(e.target.value)} /></label>
        <label className="prompt"><b>A moment I want to remember</b><textarea placeholder="The light in the kitchen..." /></label>
        <label className="prompt"><b>What am I looking forward to?</b><textarea placeholder="Write it here..." /></label>
      </section>
    </div>
  )
}

export default App
