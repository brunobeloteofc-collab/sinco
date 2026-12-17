import { useEffect, useState, type FormEvent } from 'react'
import { X, CalendarDays, Plus, Clock3, BookOpen, RefreshCw, Trash2 } from 'lucide-react'
import { sincoApi } from '../lib/api'

type Plan={id:string;title:string;targetExam:string|null;targetDate:string|null;weeklyMinutes:number;active:boolean}
type Item={id:string;title:string;subjectId:string|null;weekday:number|null;durationMinutes:number;position:number}
const weekdays=['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado']
export default function StudyPlannerDialog({onClose}:{onClose:()=>void}) {
 const [plans,setPlans]=useState<Plan[]>([])
 const [selected,setSelected]=useState('')
 const [items,setItems]=useState<Item[]>([])
 const [weeklyStudied,setWeeklyStudied]=useState(0)
 const [subjects,setSubjects]=useState<Array<{id:string;name:string;category:string|null}>>([])
 const [form,setForm]=useState({title:'',subjectId:'',weekday:'1',durationMinutes:'50'})
 const [newPlan,setNewPlan]=useState({title:'',targetExam:'',targetDate:'',weeklyMinutes:'600'})
 const [creating,setCreating]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 async function loadPlans() {
  setBusy(true);setError('')
  try {const [p,s]=await Promise.all([sincoApi.studyPlans(),sincoApi.subjects()]);const loaded=p.plans as Plan[];setPlans(loaded);setSubjects(s.subjects);if(!selected&&loaded[0])setSelected(loaded[0].id)}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar seus planos.')}
  finally{setBusy(false)}
 }
 useEffect(()=>{loadPlans()},[])
 useEffect(()=>{if(!selected){setItems([]);setWeeklyStudied(0);return}Promise.all([sincoApi.studyPlanItems(selected),sincoApi.studySessions(selected)]).then(([planItems,history])=>{setItems(planItems.items as Item[]);const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7));setWeeklyStudied(history.sessions.filter(session=>{const studiedAt=new Date(session.studiedAt);return studiedAt>=start&&studiedAt<=new Date()}).reduce((total,session)=>total+session.durationMinutes,0))}).catch(e=>setError(e instanceof Error?e.message:'Não foi possível carregar o progresso do plano.'))},[selected])
 async function createItem(e:FormEvent) {
  e.preventDefault();if(!selected)return;setBusy(true);setError('')
  try {await sincoApi.addStudyPlanItem(selected,{title:form.title,subjectId:form.subjectId||undefined,weekday:Number(form.weekday),durationMinutes:Number(form.durationMinutes),position:items.length});setForm(p=>({...p,title:''}));const result=await sincoApi.studyPlanItems(selected);setItems(result.items as Item[])}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível adicionar a atividade.')}
  finally{setBusy(false)}
 }
 const activePlan=plans.find(plan=>plan.id===selected)
 const grouped=weekdays.map((day,weekday)=>({day,entries:items.filter(item=>item.weekday===weekday)})).filter(group=>group.entries.length)
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
  <section className="preferences-modal planner-modal" role="dialog" aria-modal="true" aria-labelledby="planner-title">
   <div className="modal-head"><div><span className="eyebrow">SUA ROTINA, SEU RITMO</span><h2 id="planner-title">Planejamento de estudos</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
   <div className="planner-toolbar"><label>Plano ativo<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Selecione um plano</option>{plans.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label><button className="icon-btn" onClick={loadPlans} aria-label="Atualizar planos"><RefreshCw size={16}/></button>{selected&&<button className="planner-remove" type="button" aria-label="Excluir plano selecionado" title="Excluir plano" onClick={async()=>{if(!window.confirm("Excluir este plano e todas as atividades dele? Esta ação não pode ser desfeita."))return;setBusy(true);setError("");try{await sincoApi.deleteStudyPlan(selected);const remaining=plans.filter(plan=>plan.id!==selected);setPlans(remaining);setSelected(remaining[0]?.id||"");setItems([])}catch(e){setError(e instanceof Error?e.message:"Não foi possível excluir o plano.")}finally{setBusy(false)}}}><Trash2 size={15}/></button>}</div>
   {activePlan&&<div className="planner-plan-summary"><strong>{activePlan.title}</strong>{activePlan.targetExam&&<span>{activePlan.targetExam}</span>}{activePlan.targetDate&&<span>Meta: {new Date(activePlan.targetDate+'T12:00:00').toLocaleDateString('pt-BR')}</span>}<span>Meta semanal: {Math.floor(activePlan.weeklyMinutes/60)}h {activePlan.weeklyMinutes%60?activePlan.weeklyMinutes%60+'min':''}</span>{activePlan.weeklyMinutes>0&&<div className="planner-progress"><div><span>Progresso desta semana</span><b>{weeklyStudied} / {activePlan.weeklyMinutes} min</b></div><div className="planner-progress-track"><i style={{width:Math.min(100,weeklyStudied/activePlan.weeklyMinutes*100)+'%'}}/></div></div>}</div>}
   <div className="planner-create-toggle"><strong><CalendarDays size={17}/> Seus planos de estudo</strong><button className="secondary-action" type="button" onClick={()=>setCreating(value=>!value)}><Plus size={14}/>{creating?'Fechar':'Novo plano'}</button></div>
   {creating&&<div className="planner-create"><strong>Criar um novo plano</strong><input value={newPlan.title} onChange={e=>setNewPlan(p=>({...p,title:e.target.value}))} placeholder="Nome do plano" minLength={2} maxLength={160}/><input value={newPlan.targetExam} onChange={e=>setNewPlan(p=>({...p,targetExam:e.target.value}))} placeholder="Concurso ou objetivo (opcional)"/><label>Data prevista da prova ou meta<input type="date" value={newPlan.targetDate} onChange={e=>setNewPlan(p=>({...p,targetDate:e.target.value}))}/></label><label>Meta semanal em minutos<input type="number" min="0" max="10080" value={newPlan.weeklyMinutes} onChange={e=>setNewPlan(p=>({...p,weeklyMinutes:e.target.value}))}/></label><button className="primary-action" disabled={busy||newPlan.title.trim().length<2} onClick={async()=>{setBusy(true);setError('');try{const result=await sincoApi.createStudyPlan({title:newPlan.title,targetExam:newPlan.targetExam||undefined,targetDate:newPlan.targetDate||undefined,weeklyMinutes:Number(newPlan.weeklyMinutes)});const created=result.plan as Plan;setPlans(current=>[...current,created]);setSelected(created.id);setNewPlan({title:'',targetExam:'',targetDate:'',weeklyMinutes:'600'});setCreating(false)}catch(e){setError(e instanceof Error?e.message:'Não foi possível criar o plano.')}finally{setBusy(false)}}}>{busy?'Criando...':'Criar plano'}</button></div>}
   {!plans.length&&!busy&&!creating&&<div className="empty-opportunities"><strong>Você ainda não tem planos.</strong><p>Crie um plano para distribuir suas atividades ao longo da semana.</p></div>}
   {selected&&<><form className="planner-add" onSubmit={createItem}><strong><Plus size={16}/> Adicionar atividade</strong><input required minLength={2} maxLength={180} value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="Ex.: Revisar teoria do crime"/><div className="planner-fields"><select value={form.subjectId} onChange={e=>setForm(p=>({...p,subjectId:e.target.value}))}><option value="">Disciplina (opcional)</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><select value={form.weekday} onChange={e=>setForm(p=>({...p,weekday:e.target.value}))}>{weekdays.map((d,i)=><option key={d} value={i}>{d}</option>)}</select><input aria-label="Duração em minutos" type="number" min="1" max="1440" value={form.durationMinutes} onChange={e=>setForm(p=>({...p,durationMinutes:e.target.value}))}/></div><button className="primary-action" disabled={busy}>{busy?'Salvando...':'Adicionar à semana'}</button></form><div className="planner-schedule">{grouped.length?grouped.map(group=><section key={group.day}><h3>{group.day}</h3>{group.entries.map(item=><article className="planner-item" key={item.id}><BookOpen size={16}/><span><strong>{item.title}</strong><small>{subjects.find(s=>s.id===item.subjectId)?.name||'Estudo geral'}</small></span><small><Clock3 size={13}/> {item.durationMinutes} min</small><button className="planner-remove" aria-label="Remover atividade" onClick={async()=>{try{await sincoApi.removeStudyPlanItem(selected,item.id);setItems(current=>current.filter(entry=>entry.id!==item.id))}catch(e){setError(e instanceof Error?e.message:"Não foi possível remover a atividade.")}}}><Trash2 size={14}/></button></article>)}</section>):<div className="empty-opportunities"><strong>Semana sem atividades.</strong><p>Adicione seus primeiros blocos de estudo acima.</p></div>}</div></>}
   {error&&<p role="alert" className="auth-error">{error}</p>}
  </section>
 </div>
}
