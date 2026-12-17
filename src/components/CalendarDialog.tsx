import { useEffect, useState, type FormEvent } from 'react'
import { X, CalendarDays, Plus, ChevronLeft, ChevronRight, Clock3, Trash2, ExternalLink, Download } from 'lucide-react'
import { sincoApi } from '../lib/api'
type Event={id:string;title:string;description:string|null;eventType:string;startsAt:string;endsAt:string|null;allDay:boolean;source:string;sourceId?:string}
const labels:Record<string,string>={personal:'Pessoal',exam:'Prova',deadline:'Prazo',revision:'Revisão',study:'Estudo'}
export default function CalendarDialog({onClose}:{onClose:()=>void}) {
 const [month,setMonth]=useState(()=>new Date())
 const [events,setEvents]=useState<Event[]>([])
 const [creating,setCreating]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [form,setForm]=useState({title:'',description:'',eventType:'personal' as 'personal'|'exam'|'deadline'|'revision'|'study',startsAt:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16),endsAt:'',allDay:false})
 const start=new Date(month.getFullYear(),month.getMonth(),1)
 const end=new Date(month.getFullYear(),month.getMonth()+1,1)
 async function load(){setBusy(true);setError('');try{const result=await sincoApi.calendar(start.toISOString(),end.toISOString());setEvents(result.events as Event[])}catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar o calendário.')}finally{setBusy(false)}}
 useEffect(()=>{load()},[month.getFullYear(),month.getMonth()])
 async function create(e:FormEvent){e.preventDefault();setBusy(true);setError('');try{await sincoApi.createCalendarEvent({title:form.title,description:form.description||undefined,eventType:form.eventType,startsAt:new Date(form.startsAt).toISOString(),endsAt:form.endsAt?new Date(form.endsAt).toISOString():undefined,allDay:form.allDay});setCreating(false);await load()}catch(e){setError(e instanceof Error?e.message:'Não foi possível salvar o evento.')}finally{setBusy(false)}}
 function exportCalendar(){
  const escape=(value:string)=>value.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')
  const stamp=(value:string)=>new Date(value).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z')
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SinCo//Agenda//PT-BR','CALSCALE:GREGORIAN','METHOD:PUBLISH']
  for(const item of events){
   lines.push('BEGIN:VEVENT',`UID:${item.id}@sinco.app`,'DTSTAMP:'+stamp(new Date().toISOString()),'SUMMARY:'+escape(item.title))
   if(item.description)lines.push('DESCRIPTION:'+escape(item.description))
   if(item.allDay){const day=new Date(item.startsAt).toISOString().slice(0,10).replace(/-/g,'');lines.push('DTSTART;VALUE=DATE:'+day);if(item.endsAt){const endDay=new Date(item.endsAt);endDay.setUTCDate(endDay.getUTCDate()+1);lines.push('DTEND;VALUE=DATE:'+endDay.toISOString().slice(0,10).replace(/-/g,''))}else{const next=new Date(item.startsAt);next.setUTCDate(next.getUTCDate()+1);lines.push('DTEND;VALUE=DATE:'+next.toISOString().slice(0,10).replace(/-/g,''))}}
   else{lines.push('DTSTART:'+stamp(item.startsAt));if(item.endsAt)lines.push('DTEND:'+stamp(item.endsAt))}
   lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  const blob=new Blob([lines.join('\\r\\n')],{type:'text/calendar;charset=utf-8'})
  const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download='sinco-agenda-'+month.getFullYear()+'-'+String(month.getMonth()+1).padStart(2,'0')+'.ics';anchor.click();URL.revokeObjectURL(url)
 }
 async function remove(item:Event){if(!window.confirm('Excluir este evento do calendário?'))return;try{await sincoApi.deleteCalendarEvent(item.id);setEvents(current=>current.filter(event=>event.id!==item.id))}catch(e){setError(e instanceof Error?e.message:'Não foi possível excluir o evento.')}}
 const grouped=events.reduce<Record<string,Event[]>>((acc,item)=>{const key=new Date(item.startsAt).toLocaleDateString('sv-SE');(acc[key]??=[]).push(item);return acc},{})
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section className="preferences-modal calendar-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-title"><div className="modal-head"><div><span className="eyebrow">AGENDA SINCO</span><h2 id="calendar-title">Calendário de estudos e provas</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
 <div className="calendar-toolbar"><div><button className="icon-btn" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))} aria-label="Mês anterior"><ChevronLeft size={17}/></button><strong>{month.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</strong><button className="icon-btn" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))} aria-label="Próximo mês"><ChevronRight size={17}/></button></div><div className="calendar-actions"><button className="secondary-action" onClick={exportCalendar} disabled={!events.length} title="Exportar eventos do mês"><Download size={14}/> Exportar .ics</button><button className="primary-action" onClick={()=>setCreating(!creating)}><Plus size={15}/> Novo evento</button></div></div>
 {creating&&<form className="calendar-create" onSubmit={create}><label>Título<input required minLength={2} maxLength={180} value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}/></label><div className="admin-fields"><label>Tipo<select value={form.eventType} onChange={e=>setForm(p=>({...p,eventType:e.target.value as typeof form.eventType}))}>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label>Início<input required type="datetime-local" value={form.startsAt} onChange={e=>setForm(p=>({...p,startsAt:e.target.value}))}/></label></div><label>Término (opcional)<input type="datetime-local" value={form.endsAt} onChange={e=>setForm(p=>({...p,endsAt:e.target.value}))}/></label><label>Descrição<textarea rows={2} maxLength={3000} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))}/></label><label className="calendar-all-day"><input type="checkbox" checked={form.allDay} onChange={e=>setForm(p=>({...p,allDay:e.target.checked}))}/> Evento de dia inteiro</label><button className="primary-action" disabled={busy}>Salvar evento</button></form>}
 {busy&&!events.length?<p className="modal-description">Carregando agenda...</p>:events.length?<div className="calendar-event-list">{Object.entries(grouped).sort(([a],[b])=>a.localeCompare(b)).map(([day,items])=><section key={day}><h3>{new Date(day+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'})}</h3>{items.map(item=><article className={'calendar-event '+item.eventType} key={item.id}><span className="calendar-event-icon"><CalendarDays size={16}/></span><div><span className="eyebrow">{labels[item.eventType]||item.eventType}{item.source==='opportunity'?' · Concurso salvo':''}</span><strong>{item.title}</strong>{item.description&&<p>{item.description}</p>}<small><Clock3 size={12}/> {item.allDay?'Dia inteiro':new Date(item.startsAt).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</small></div>{item.source!=='opportunity'&&<button className="icon-btn" onClick={()=>remove(item)} aria-label="Excluir evento"><Trash2 size={14}/></button>}</article>)}</section>)}</div>:<div className="empty-opportunities"><CalendarDays size={25}/><strong>Nenhum evento neste mês.</strong><p>Seus eventos pessoais e prazos de concursos salvos aparecerão aqui.</p><button className="primary-action" onClick={()=>setCreating(true)}><Plus size={15}/> Adicionar evento</button></div>}
 {error&&<p role="alert" className="auth-error">{error}</p>}</section></div>
}
