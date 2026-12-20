import { useStoredState } from '../hooks/useStoredState'
import type { PlannerPage, Section } from '../types/planner'
import { ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, Heart, PenLine, Plus, Sparkles, Sun, Target } from 'lucide-react'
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


export { HomePage }
