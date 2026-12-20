import { useState } from 'react'
import { useStoredState } from '../hooks/useStoredState'
import { ArrowLeft, Heart, Sparkles } from 'lucide-react'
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

export { KnowledgePage }
