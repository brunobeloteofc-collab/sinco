import { useEffect, useState } from 'react'
import { X, Search, ExternalLink, Bookmark, RefreshCw } from 'lucide-react'
import { sincoApi } from '../lib/api'

type Props = { onClose: () => void; authenticated: boolean }
const statusNames: Record<string,string> = {
  planned:'Previsto', authorized:'Autorizado', committee:'Comissão formada',
  board_defined:'Banca definida', notice_published:'Edital publicado',
  applications_open:'Inscrições abertas', applications_closed:'Inscrições encerradas',
  in_progress:'Em andamento', completed:'Concluído', cancelled:'Cancelado'
}

export default function OpportunityDialog({ onClose, authenticated }: Props) {
  const [filters,setFilters] = useState({ q:'', state:'', status:'' })
  const [items,setItems] = useState<any[]>([])
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [saved,setSaved] = useState<string[]>([])
  async function load() {
    setBusy(true); setError('')
    try { const result = await sincoApi.opportunities(filters); setItems(result.opportunities) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível consultar as oportunidades.') }
    finally { setBusy(false) }
  }
  useEffect(() => { const timer = window.setTimeout(load,250); return () => window.clearTimeout(timer) }, [filters.q,filters.state,filters.status])
  async function favorite(id:string) {
    if (!authenticated) { setError('Entre na sua conta para salvar oportunidades.'); return }
    try { await sincoApi.addOpportunityFavorite(id); setSaved(current => [...current,id]) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar.') }
  }
  return <div className="modal-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}>
    <section className="preferences-modal opportunity-modal" role="dialog" aria-modal="true" aria-labelledby="opportunity-title">
      <div className="modal-head"><div><span className="eyebrow">CENTRAL DE OPORTUNIDADES</span><h2 id="opportunity-title">Concursos e processos seletivos</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
      <div className="opportunity-filters"><label className="opportunity-search"><Search size={16}/><input value={filters.q} onChange={e=>setFilters(p=>({...p,q:e.target.value}))} placeholder="Órgão ou cargo"/></label><select value={filters.state} onChange={e=>setFilters(p=>({...p,state:e.target.value}))}><option value="">Todos os estados</option><option value="SP">São Paulo</option><option value="MG">Minas Gerais</option><option value="MS">Mato Grosso do Sul</option><option value="GO">Goiás</option><option value="PR">Paraná</option></select><select value={filters.status} onChange={e=>setFilters(p=>({...p,status:e.target.value}))}><option value="">Todas as situações</option>{Object.entries(statusNames).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><button className="icon-btn" onClick={load} aria-label="Atualizar"><RefreshCw size={17}/></button></div>
      {error && <p role="alert" className="auth-error">{error}</p>}
      <div className="opportunity-results">{busy ? <p className="modal-description">Consultando oportunidades cadastradas...</p> : items.length ? items.map(item=><article className="opportunity-result" key={item.id}><div><span className="eyebrow">{statusNames[item.status] || item.status}</span><h3>{item.positionTitle}</h3><p>{item.institution}{item.state ? ' · '+item.state : ''}{item.municipality ? ' · '+item.municipality : ''}{item.educationLevel ? ' · '+item.educationLevel : ''}</p>{item.applicationsEndAt&&<small>Inscrições até {new Date(item.applicationsEndAt).toLocaleDateString('pt-BR')} · </small>}<small>Verificado em {item.verifiedAt ? new Date(item.verifiedAt).toLocaleDateString('pt-BR') : 'data não informada'}</small><div className="opportunity-links">{item.noticeUrl && <a href={item.noticeUrl} target="_blank" rel="noreferrer">Edital <ExternalLink size={13}/></a>}<a href={item.sourceUrl} target="_blank" rel="noreferrer">Fonte oficial <ExternalLink size={13}/></a></div></div><button className="secondary-action" disabled={saved.includes(item.id)} onClick={()=>favorite(item.id)}><Bookmark size={14}/>{saved.includes(item.id)?'Salvo':'Salvar'}</button></article>) : <div className="empty-opportunities"><strong>Nenhuma oportunidade cadastrada para este filtro.</strong><p>O SinCo exibirá aqui registros inseridos e verificados pela equipe. Não usamos dados fictícios como se fossem editais reais.</p></div>}</div>
    </section>
  </div>
}
