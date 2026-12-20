import { useEffect, useState } from 'react'
import { useStoredState } from '../hooks/useStoredState'
import { daysBetween, getYangonDateKey, getYangonNow } from '../utils/time'
import { Trophy } from 'lucide-react'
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

export { ChallengesPage }
