import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Search, Bookmark, RefreshCw, ExternalLink, CalendarDays, ClipboardCheck, CheckCircle2, Circle, ArrowUpRight, Sparkles, FileText, X, BriefcaseBusiness, GraduationCap, MapPin, Clock3 } from 'lucide-react'
import { sincoApi, type Opportunity } from '../lib/api'

type Props={onClose:()=>void;authenticated:boolean}
type Application=Record<string,any>
const statusNames:Record<string,string>={planned:'Previsto',authorized:'Autorizado',committee:'Comissão formada',board_defined:'Banca definida',notice_published:'Edital publicado',applications_open:'Inscrições abertas',applications_closed:'Inscrições encerradas',in_progress:'Em andamento',completed:'Concluído',cancelled:'Cancelado'}
const covers=[
 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=85',
 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85',
 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85',
 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85',
 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1000&q=85',
 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85'
]
function coverFor(item:Opportunity,index:number){const text=(item.positionTitle+' '+item.institution).toLowerCase();if(/pol[ií]cia|policial|seguran|penitenci|guarda/.test(text))return covers[3];if(/professor|docente|educa|univers|escola/.test(text))return covers[0];if(/sa[uú]de|m[eé]dico|enferm|hospital/.test(text))return covers[5];if(/analista|administr|gestor|fiscal|cont[aá]bil/.test(text))return covers[2];return covers[index%covers.length]}
function safeUrl(value:unknown):string|null{if(typeof value!=='string')return null;try{const url=new URL(value);return url.protocol==='https:'||url.protocol==='http:'?url.href:null}catch{return null}}
function date(value:string|null|undefined){return value?new Date(value).toLocaleDateString('pt-BR'):'A confirmar'}
export default function OpportunityDialog({onClose,authenticated}:Props){
 const [filters,setFilters]=useState({q:'',state:'',status:'applications_open'})
 const [items,setItems]=useState<Opportunity[]>([])
 const [applications,setApplications]=useState<Application[]>([])
 const [saved,setSaved]=useState<string[]>([])
 const [tab,setTab]=useState<'discover'|'tracked'>('discover')
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [message,setMessage]=useState('')
 const [selected,setSelected]=useState<string|null>(null)
 const [actionBusy,setActionBusy]=useState<string|null>(null)
 const [checkBusy,setCheckBusy]=useState<string|null>(null)
 async function load(){
  setBusy(true);setError('')
  try{const result=await sincoApi.opportunities(filters);setItems(result.opportunities)}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar os concursos.')}
  finally{setBusy(false)}
 }
 async function loadPersonal(){
  if(!authenticated)return
  try{const [a,f]=await Promise.all([sincoApi.applications(),sincoApi.favoriteOpportunities()]);setApplications(a.applications);setSaved(f.favorites.map((x:any)=>String(x.id)))}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar seus acompanhamentos.')}
 }
 useEffect(()=>{const t=window.setTimeout(load,180);return()=>window.clearTimeout(t)},[filters.q,filters.state,filters.status])
 useEffect(()=>{loadPersonal()},[authenticated])
 const trackedIds=useMemo(()=>new Set(applications.map(a=>String(a.opportunityId))),[applications])
 const visibleApplications=applications.filter(a=>!selected||String(a.id)===selected)
 async function favorite(id:string){if(!authenticated){setError('Entre na sua conta para salvar concursos.');return}try{if(saved.includes(id)){await sincoApi.removeOpportunityFavorite(id);setSaved(v=>v.filter(x=>x!==id))}else{await sincoApi.addOpportunityFavorite(id);setSaved(v=>[...v,id])}}catch(e){setError(e instanceof Error?e.message:'Não foi possível salvar o concurso.')}}
 async function activate(item:Opportunity){
  if(!authenticated){setError('Entre na sua conta para ativar o acompanhamento automático.');return}
  if(!window.confirm('Confirma que você já concluiu sua inscrição no site oficial da banca? O SinCo não envia a inscrição à banca; ele ativará seu acompanhamento, checklist e agenda.'))return
  setActionBusy(item.id);setError('');setMessage('')
  try{const result=await sincoApi.activateApplication(item.id);setMessage(result.notice);await loadPersonal();setTab('tracked');setSelected(result.application.id)}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível ativar seu acompanhamento.')}
  finally{setActionBusy(null)}
 }
 async function toggleCheck(itemId:string,completed:boolean){
  setCheckBusy(itemId)
  try{await sincoApi.updateApplicationChecklist(itemId,completed);setApplications(current=>current.map(a=>({...a,checklist:(a.checklist||[]).map((c:any)=>c.id===itemId?{...c,completed}:c)})))}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível atualizar o checklist.')}
  finally{setCheckBusy(null)}
 }
 const currentApplication=applications.find(a=>String(a.id)===selected)||applications[0]
 return <section className="opportunity-page" aria-labelledby="opportunity-title">
  <div className="opportunity-page-hero">
   <div className="opportunity-hero-copy"><span className="eyebrow"><Sparkles size={13}/> CENTRAL INTELIGENTE DE OPORTUNIDADES</span><h1 id="opportunity-title">Seu próximo concurso começa aqui.</h1><p>Descubra oportunidades verificadas. Quando você marcar <strong>ME INSCREVI</strong>, o SinCo ativa seu acompanhamento, organiza as datas disponíveis e prepara seu checklist.</p><div className="opportunity-hero-stats"><span><BriefcaseBusiness size={15}/>{items.length} oportunidades nesta busca</span><span><ClipboardCheck size={15}/>{applications.length} acompanhamentos ativos</span></div></div>
   <div className="opportunity-hero-art"><div className="hero-art-orbit"/><div className="hero-art-card"><GraduationCap size={40}/><strong>PRÓXIMO<br/>PASSO</strong><small>SINCO · CONCURSOS</small></div></div>
  </div>
  <div className="opportunity-page-toolbar">
   <div className="opportunity-tabs"><button className={tab==='discover'?'active':''} onClick={()=>setTab('discover')}>Explorar concursos</button><button className={tab==='tracked'?'active':''} onClick={()=>{setTab('tracked');loadPersonal()}}>Meus concursos <span>{applications.length}</span></button></div>
   <button className="opportunity-refresh" onClick={()=>{load();loadPersonal()}} aria-label="Atualizar"><RefreshCw size={16}/></button>
  </div>
  {error&&<div className="opportunity-feedback error" role="alert">{error}</div>}
  {message&&<div className="opportunity-feedback success"><CheckCircle2 size={17}/>{message}</div>}
  {tab==='discover'?<>
   <div className="opportunity-searchbar"><label><Search size={17}/><input value={filters.q} onChange={e=>setFilters(v=>({...v,q:e.target.value}))} placeholder="Pesquise por cargo, órgão ou banca"/></label><select value={filters.state} onChange={e=>setFilters(v=>({...v,state:e.target.value}))}><option value="">Todos os estados</option>{['SP','MG','MS','GO','PR','RJ','DF','BA','SC','RS'].map(s=><option key={s}>{s}</option>)}</select><select value={filters.status} onChange={e=>setFilters(v=>({...v,status:e.target.value}))}><option value="">Todas as situações</option>{Object.entries(statusNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>
   <div className="opportunity-section-heading"><div><span className="eyebrow">VITRINE SINCO</span><h2>{filters.status==='applications_open'?'Inscrições abertas':filters.status?'Concursos e processos seletivos':'Todas as oportunidades'}</h2><p>Explore os editais, confira a fonte oficial e acompanhe suas inscrições.</p></div><span className="opportunity-live"><i/> Fontes oficiais cadastradas</span></div>
   {busy?<div className="opportunity-loading">Carregando oportunidades verificadas...</div>:items.length?<div className="opportunity-catalog">{items.map((item,index)=><article className="opportunity-poster" key={item.id} style={{'--poster-image':`url("${coverFor(item,index)}")`} as CSSProperties}>
    <div className="poster-image"><span className="poster-status">{statusNames[item.status]||item.status}</span><button className={'poster-save '+(saved.includes(item.id)?'is-saved':'')} onClick={()=>favorite(item.id)} aria-label="Salvar concurso"><Bookmark size={16}/></button><div className="poster-overlay"><span className="poster-agency">{item.institution}</span><h3>{item.positionTitle}</h3><div className="poster-meta"><span><MapPin size={12}/>{item.municipality||item.state||'Brasil'}</span><span><GraduationCap size={12}/>{item.educationLevel||'Ver edital'}</span></div><div className="poster-deadline">{item.applicationsEndAt?'Inscrições até '+date(item.applicationsEndAt):'Prazo: consultar edital'}</div><div className="poster-actions">{safeUrl(item.noticeUrl||item.sourceUrl)&&<a href={safeUrl(item.noticeUrl||item.sourceUrl)!} target="_blank" rel="noreferrer">Ver edital <ExternalLink size={13}/></a>}<button disabled={!!actionBusy||trackedIds.has(item.id)} onClick={()=>activate(item)}>{trackedIds.has(item.id)?'ACOMPANHANDO':actionBusy===item.id?'ATIVANDO...':'ME INSCREVI'}</button></div></div></div>
   </article>)}</div>:<div className="opportunity-empty"><BriefcaseBusiness size={30}/><strong>Nenhuma oportunidade encontrada</strong><p>Não há concursos verificados para os filtros selecionados neste momento.</p><button onClick={()=>setFilters({q:'',state:'',status:''})}>Limpar filtros</button></div>}
  </>:<div className="tracked-layout">
   <div className="tracked-list"><div className="opportunity-section-heading"><div><span className="eyebrow">SUA JORNADA</span><h2>Concursos que você ativou</h2><p>Checklist, prazos e próximos passos em um só lugar.</p></div></div>
    {applications.length?applications.map(a=><button key={a.id} className={'tracked-card '+(currentApplication?.id===a.id?'selected':'')} onClick={()=>setSelected(String(a.id))}><span className="eyebrow">{a.institution}</span><strong>{a.positionTitle}</strong><small>Ativado em {date(a.appliedAt)}</small><span className="tracked-progress">{(a.checklist||[]).filter((c:any)=>c.completed).length}/{(a.checklist||[]).length} tarefas concluídas</span></button>):<div className="opportunity-empty"><ClipboardCheck size={28}/><strong>Você ainda não ativou um concurso</strong><p>Após concluir sua inscrição no site oficial da banca, clique em ME INSCREVI no catálogo.</p><button onClick={()=>setTab('discover')}>Explorar concursos</button></div>}
   </div>
   {currentApplication&&<div className="application-workspace"><div className="application-workspace-head"><div><span className="eyebrow">CENTRAL DE PREPARAÇÃO</span><h2>{currentApplication.positionTitle}</h2><p>{currentApplication.institution}</p></div><span className="application-status">ACOMPANHANDO</span></div>
    <div className="application-dates"><div><CalendarDays size={17}/><span>Inscrições até<strong>{date(currentApplication.applicationsEndAt)}</strong></span></div><div><Clock3 size={17}/><span>Data da prova<strong>{date(currentApplication.examAt)}</strong></span></div></div>
    <div className="application-checklist-head"><div><h3><ClipboardCheck size={17}/> Checklist de preparação</h3><p>Marque cada item conforme reunir os documentos.</p></div><span>{(currentApplication.checklist||[]).filter((c:any)=>c.completed).length}/{(currentApplication.checklist||[]).length}</span></div>
    <div className="application-checklist">{(currentApplication.checklist||[]).map((item:any)=><label key={item.id} className={'application-check '+(item.completed?'done':'')}><input type="checkbox" checked={!!item.completed} disabled={checkBusy===item.id} onChange={e=>toggleCheck(item.id,e.target.checked)}/><span><strong>{item.title}</strong><small>{item.description}</small></span>{item.required?<em>Essencial</em>:<em>Se aplicável</em>}</label>)}</div>
    <div className="application-notice"><FileText size={17}/><p><strong>Conferência do edital:</strong> as datas acima foram importadas dos dados cadastrados. O checklist é inicial; requisitos, documentos, horários e eventuais retificações devem ser confirmados no edital e na página oficial da banca. A análise integral do PDF será conectada à IA na próxima etapa.</p></div>
    {safeUrl(currentApplication.noticeUrl)&&<a className="application-official-link" href={safeUrl(currentApplication.noticeUrl)!} target="_blank" rel="noreferrer">Abrir edital oficial <ExternalLink size={14}/></a>}
   </div>}
  </div>}
 </section>
}
