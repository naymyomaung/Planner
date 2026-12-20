import { useEffect, useState } from 'react'
import {
  ArrowRight, Bell, CalendarDays, Flower2, Home,
  Library, StickyNote, Trophy, X,
} from 'lucide-react'
import './styles/main.css'
import { useStoredState } from './hooks/useStoredState'
import type { PlannerPage, Section } from './types/planner'
import { getYangonDateKey } from './utils/time'
import { HomePage } from './pages/HomePage'
import { PlannerPageView } from './pages/PlannerPage'
import { ChallengesPage } from './pages/ChallengesPage'
import { KnowledgePage } from './pages/KnowledgePage'
import { NotesPage } from './pages/NotesPage'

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
      const reminders = [
        { enabled: notificationSettings.dailyPlanner, key: `daily-${dateKey}`, title: 'My Daily Planner', body: 'Open today’s planner and set one small intention.' },
        { enabled: notificationSettings.challengeReminder, key: `challenge-${dateKey}`, title: 'Bloom Challenge', body: 'Complete today’s challenge square.' },
        { enabled: notificationSettings.weeklyReview, key: `review-${dateKey}`, title: 'Weekly Reflection', body: 'Take a gentle moment to review your week.' },
      ]
      const hour = now.getHours()
      const minute = now.getMinutes()
      const sendReminder = (reminder: typeof reminders[number]) => {
        if (!reminder.enabled || notificationSentKeys.includes(reminder.key)) return
        new Notification(reminder.title, { body: reminder.body, icon: '/favicon.svg' })
        setNotificationSentKeys((keys) => [...keys, reminder.key])
      }
      if (hour === 8 && minute === 0) sendReminder(reminders[0])
      if (hour === 20 && minute === 0) sendReminder(reminders[1])
      if (now.getDay() === 0 && hour === 18 && minute === 0) sendReminder(reminders[2])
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
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', dismiss)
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
              <label>Name<input required autoFocus value={onboardingName} onChange={(event) => setOnboardingName(event.target.value)} placeholder="Your name" /></label>
              <label>Age<input type="number" min="1" max="120" value={onboardingAge} onChange={(event) => setOnboardingAge(event.target.value)} placeholder="Optional" /></label>
              <label>A little bio<textarea value={onboardingBio} onChange={(event) => setOnboardingBio(event.target.value)} placeholder="Tell me about your life, dreams or interests..." /></label>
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
            <g fill="#fffdf7"><circle cx="292" cy="38" r="3"/><circle cx="335" cy="58" r="2"/><circle cx="354" cy="30" r="3"/><circle cx="58" cy="210" r="2"/><circle cx="96" cy="255" r="3"/></g>
            <path d="M35 20l35 130 35-130z" fill="#f7f1df"/><circle cx="70" cy="48" r="7" fill="#d66a67"/><circle cx="70" cy="76" r="7" fill="#f2c46d"/><circle cx="70" cy="104" r="7" fill="#d66a67"/><circle cx="70" cy="132" r="7" fill="#f2c46d"/>
            <path d="M320 95c18-22 48-10 45 12-3 20-25 30-45 20-16-8-17-22 0-32z" fill="#edc46b"/><circle cx="345" cy="143" r="7" fill="#b75d55"/>
          </svg>
          <div className="cover-ribbon" />
          <div className="cover-flowers"><span>✿</span><span>❀</span></div>
          <div className="cover-title">My<br />Daily</div>
          <div className="cover-subtitle">Planner</div>
          <div className="cover-owner">{profile?.name ? `${profile.name}'s Journey · 2026` : 'My Journey · 2026'}</div>
          <button className="open-button" onClick={openPlanner} disabled={isOpening}>
            {isOpening ? 'Opening...' : 'Open planner'} <ArrowRight size={17} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <div className="theme-decor" aria-hidden="true">
        <div className="theme-default-sparkles"><i /><i /><i /></div>
        <div className="theme-cute-decor"><span>♡</span><span>✿</span><span>♡</span></div>
        <div className="theme-dark-decor"><i /><i /><i /><i /><i /></div>
        <div className="theme-christmas-decor">
          <svg className="christmas-tree" viewBox="0 0 180 220">
            <path d="M90 18l42 58H104l34 48h-48v72H76v-72H28l34-48H48z" fill="#3f7555"/>
            <path d="M90 18l42 58H104l34 48h-48v72H76v-72H28l34-48H48z" fill="none" stroke="#24533a" strokeWidth="7" strokeLinejoin="round"/>
            <circle cx="62" cy="85" r="7" fill="#e6b85c"/><circle cx="112" cy="112" r="7" fill="#d66a67"/><circle cx="82" cy="145" r="7" fill="#f2df9d"/>
            <path d="M90 5l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z" fill="#f2d474"/>
          </svg>
          <svg className="christmas-snowman" viewBox="0 0 150 190">
            <circle cx="75" cy="130" r="45" fill="#fffdf7" stroke="#b9c8cb" strokeWidth="4"/>
            <circle cx="75" cy="66" r="32" fill="#fffdf7" stroke="#b9c8cb" strokeWidth="4"/>
            <circle cx="64" cy="58" r="4" fill="#5b5a56"/><circle cx="86" cy="58" r="4" fill="#5b5a56"/>
            <path d="M75 68l24 8-24 5z" fill="#d66a67"/>
            <path d="M44 34h62l-8-18H52z" fill="#3f5262"/>
            <circle cx="75" cy="112" r="5" fill="#5b5a56"/><circle cx="75" cy="132" r="5" fill="#5b5a56"/>
          </svg>
          {Array.from({length:18},(_,i)=><i key={i} />)}
        </div>
      </div>
      <header className="topbar">
        <button className="brand" onClick={() => setSection('home')}><span className="brand-mark"><Flower2 size={19} /></span><span>my daily</span></button>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => setSection(item.id)}>{item.label}</button>
          ))}
        </nav>
        <div className="top-actions">
          <button aria-label="Notifications" onClick={() => setActivePopover(activePopover === 'notifications' ? null : 'notifications')}><Bell size={18} /></button>
          <button className="avatar" aria-label="Profile" onClick={() => setActivePopover(activePopover === 'profile' ? null : 'profile')}>{profile?.name?.charAt(0).toUpperCase() || 'M'}</button>
        </div>
        {activePopover && (
          <div className="top-popover">
            <button className="popover-close" aria-label="Close" onClick={() => setActivePopover(null)}><X size={15} /></button>
            {activePopover === 'notifications' && (
              <>
                <div className="notifications-heading"><label>Notifications</label></div>
                <div className="notification-settings"><span>Browser notifications</span><button className={notificationsEnabled?'enabled':''} onClick={requestNotifications}>{notificationsEnabled?'Enabled':'Allow'}</button></div>
                {notificationsEnabled && (
                  <div className="notification-toggles">
                    {(['dailyPlanner','challengeReminder','weeklyReview'] as const).map((key) => (
                      <label key={key}><span>{key==='dailyPlanner'?'Daily planner':key==='challengeReminder'?'Challenge':'Weekly review'}</span><input type="checkbox" checked={notificationSettings[key]} onChange={(event) => setNotificationSettings({...notificationSettings,[key]:event.target.checked})}/><i /></label>
                    ))}
                  </div>
                )}
              </>
            )}
            {activePopover === 'profile' && (
              <>
                <div className="profile-card"><div>{profile?.name?.charAt(0).toUpperCase() || 'M'}</div><span><strong>{profile?.name || 'Mia'}</strong><small>{profile?.age ? `${profile.age} · ` : ''}Personal planner</small></span></div>
                {profile?.bio && <p className="profile-bio">{profile.bio}</p>}
                <button className="profile-action" onClick={() => setSection('notes')}>My journal</button>
                <button className="profile-action" onClick={() => setSection('challenges')}>My challenges</button>
                <button className="profile-action settings-action" onClick={() => { setShowSettings(true); setActivePopover(null) }}>Settings</button>
              </>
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
          return <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => setSection(item.id)}><Icon size={20} strokeWidth={1.8} /><span>{item.label}</span></button>
        })}
      </nav>

      {showSettings && (
        <div className="settings-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-title">
          <div className="settings-modal">
            <button className="settings-close" aria-label="Close settings" onClick={() => setShowSettings(false)}>×</button>
            <span className="eyebrow">MY PLANNER</span><h2 id="settings-title">Settings</h2>
            <section className="settings-section">
              <div className="settings-section-heading"><span>Theme</span><small>Choose your planner mood</small></div>
              <div className="theme-options">
                {(['default','cute','dark','christmas'] as const).map((id) => (
                  <button key={id} className={theme === id ? 'active' : ''} onClick={() => setTheme(id)}>
                    <span className={`theme-preview ${id}`} /><strong>{id[0].toUpperCase()+id.slice(1)}</strong><small>{id === 'default' ? 'Cream' : id === 'christmas' ? 'Festive' : id === 'dark' ? 'Night' : 'Pastel'}</small>
                  </button>
                ))}
              </div>
            </section>
            <section className="settings-section">
              <div className="settings-section-heading"><span>Book design</span><small>Cover and spine style</small></div>
              <div className="book-options">
                {([
                  ['rose','Rose Pink','sage'],['sage','Soft Sage','sage'],['lavender','Lavender','lavender'],['midnight','Midnight','midnight'],['garden','Garden Reward','garden'],['cottage','Cottage Reward','cottage'],['christmas','Christmas','christmas'],
                ] as const).map(([id,label,preview]) => {
                  const earnedBadges = JSON.parse(localStorage.getItem('earnedBadges') || '[]') as string[]
                  const unlocked = id === 'garden' || id === 'cottage' ? earnedBadges.includes(id) : true
                  return <button key={id} className={bookDesign === id ? 'active' : ''} disabled={!unlocked} onClick={() => setBookDesign(id)}><span className={`book-preview ${preview}`}>{unlocked ? '✿' : '🔒'}</span><strong>{label}</strong><small>{unlocked ? 'Available' : 'Complete a 30-day challenge'}</small></button>
                })}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
