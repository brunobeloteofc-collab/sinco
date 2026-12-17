import { useEffect, useState, type FormEvent } from 'react'
import { X, CalendarDays, BookOpen, NotebookPen, Clock3 } from 'lucide-react'
import { sincoApi } from '../lib/api'

type Mode = 'session' | 'plan' | 'diary'
type Props = { mode: Mode; onClose: () => void; onSaved: () => void }
const titles = { session: 'Registrar sessão de estudo', plan: 'Criar plano de estudos', diary: 'Novo registro no diário' }
type StudySession={id:string;title:string;notes:string|null;durationMinutes:number;studiedAt:string;subjectId:string|null;planId:string|null}

export default function LearningDialog({ mode, onClose, onSaved }: Props) {
  const [form, setForm] = useState({ title: '', notes: '', duration: '50', subjectId:'', planId:'', targetExam: '', targetDate: '', weeklyMinutes: '600', mood: 'neutral' })
  const [sessions,setSessions]=useState<StudySession[]>([])
  const [subjects,setSubjects]=useState<Array<{id:string;name:string}>>([])
  const [plans,setPlans]=useState<Array<{id:string;title:string}>>([])
  const [historyError,setHistoryError]=useState('')
  useEffect(()=>{if(mode!=='session')return;Promise.all([sincoApi.studySessions(),sincoApi.subjects(),sincoApi.studyPlans()]).then(([history,catalog,studyPlans])=>{setSessions(history.sessions);setSubjects(catalog.subjects);setPlans(studyPlans.plans as Array<{id:string;title:string}>)}).catch(e=>setHistoryError(e instanceof Error?e.message:'Não foi possível carregar o histórico.'))},[mode])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      if (mode === 'session') await sincoApi.createStudySession({ title: form.title, notes: form.notes, durationMinutes: Number(form.duration), subjectId:form.subjectId||undefined, planId:form.planId||undefined })
      if (mode === 'plan') await sincoApi.createStudyPlan({ title: form.title, targetExam: form.targetExam, targetDate: form.targetDate || undefined, weeklyMinutes: Number(form.weeklyMinutes) })
      if (mode === 'diary') await sincoApi.createDiaryEntry({ title: form.title, body: form.notes, mood: form.mood as 'motivated'|'focused'|'tired'|'anxious'|'neutral' })
      onSaved(); onClose()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar.') }
    finally { setBusy(false) }
  }
  const Icon = mode === 'session' ? BookOpen : mode === 'plan' ? CalendarDays : NotebookPen
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="preferences-modal account-modal" role="dialog" aria-modal="true" aria-labelledby="learning-title">
      <div className="modal-head"><div><span className="eyebrow">SUA JORNADA DE APRENDIZAGEM</span><h2 id="learning-title">{titles[mode]}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
      <form className="account-form" onSubmit={submit}>
        <label>{mode === 'plan' ? 'Nome do plano' : 'Título'}<input required minLength={2} maxLength={180} value={form.title} onChange={e => setForm(p => ({...p,title:e.target.value}))} placeholder={mode === 'session' ? 'Ex.: Direito Penal, teoria do crime' : mode === 'plan' ? 'Ex.: Preparação para Escrevente' : 'Ex.: O que aprendi hoje'}/></label>
        {mode === 'session' && <><label>Vincular ao plano (opcional)<select value={form.planId} onChange={e=>setForm(p=>({...p,planId:e.target.value}))}><option value="">Sessão avulsa</option>{plans.map(plan=><option key={plan.id} value={plan.id}>{plan.title}</option>)}</select></label><label>Disciplina<select value={form.subjectId} onChange={e=>setForm(p=>({...p,subjectId:e.target.value}))}><option value="">Estudo geral</option>{subjects.map(subject=><option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label><label>Duração em minutos<input required type="number" min="1" max="1440" value={form.duration} onChange={e => setForm(p => ({...p,duration:e.target.value}))}/></label></>}
        {mode === 'plan' && <><label>Concurso ou objetivo<input maxLength={180} value={form.targetExam} onChange={e => setForm(p => ({...p,targetExam:e.target.value}))} placeholder="Opcional"/></label><label>Data-alvo<input type="date" value={form.targetDate} onChange={e => setForm(p => ({...p,targetDate:e.target.value}))}/></label><label>Minutos de estudo por semana<input type="number" min="0" max="10080" value={form.weeklyMinutes} onChange={e => setForm(p => ({...p,weeklyMinutes:e.target.value}))}/></label></>}
        {mode === 'diary' && <label>Como você está se sentindo?<select value={form.mood} onChange={e => setForm(p => ({...p,mood:e.target.value}))}><option value="neutral">Neutro</option><option value="motivated">Motivado</option><option value="focused">Concentrado</option><option value="tired">Cansado</option><option value="anxious">Ansioso</option></select></label>}
        {(mode === 'session' || mode === 'diary') && <label>{mode === 'session' ? 'Anotações (opcional)' : 'Seu registro'}<textarea rows={4} maxLength={mode === 'session' ? 5000 : 12000} value={form.notes} onChange={e => setForm(p => ({...p,notes:e.target.value}))} placeholder={mode === 'session' ? 'Conteúdos estudados, dificuldades ou observações...' : 'Escreva livremente sobre sua jornada...'} /></label>}
        {error && <p role="alert" className="auth-error">{error}</p>}
        <div className="modal-actions"><button className="primary-action" type="submit" disabled={busy}><Icon size={16}/>{busy ? 'Salvando...' : 'Salvar'}</button></div>
      </form>
      {mode==='session'&&<section className="session-history"><div className="session-history-head"><strong>Últimas sessões</strong><span>{sessions.length} registradas</span></div>{historyError&&<p className="auth-error">{historyError}</p>}{sessions.length===0?<p className="modal-description">Seu histórico aparecerá aqui depois do primeiro registro.</p>:sessions.slice(0,8).map(session=><article key={session.id} className="session-history-item"><div><strong>{session.title}</strong><small>{subjects.find(subject=>subject.id===session.subjectId)?.name||'Estudo geral'}{session.planId&&plans.find(plan=>plan.id===session.planId)?' · '+plans.find(plan=>plan.id===session.planId)?.title:''} · {new Date(session.studiedAt).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</small></div><span><Clock3 size={13}/>{session.durationMinutes} min</span></article>)}</section>}
    </section>
  </div>
}
