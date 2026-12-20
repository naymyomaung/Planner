import { useEffect, useState } from 'react'
import { useStoredState } from '../hooks/useStoredState'
import type { PlannerPage } from '../types/planner'
import { Check, ChevronLeft, ChevronRight, PenLine, Plus, X } from 'lucide-react'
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


export { PlannerPageView }
