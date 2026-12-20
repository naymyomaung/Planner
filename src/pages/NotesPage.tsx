import { useState } from 'react'
import { useStoredState } from '../hooks/useStoredState'
import { Plus } from 'lucide-react'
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

export { NotesPage }
