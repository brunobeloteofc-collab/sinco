import { useEffect, useState } from 'react'
import { X, CheckCircle2, XCircle, ArrowRight, BookOpen, LockKeyhole } from 'lucide-react'
import { sincoApi } from '../lib/api'

type Alternative = string | { key?: string; label?: string; text?: string; value?: string }
type Question = { id:string; subjectId:string|null; origin:'official'|'generated'; institution:string|null; examBoard:string|null; examYear:number|null; statement:string; alternatives:Alternative[]; sourceUrl:string|null }
type Props = { onClose:()=>void; authenticated:boolean }
function safeSource(value:string|null){if(!value)return null;try{const url=new URL(value);return url.protocol==='https:'||url.protocol==='http:'?url.href:null}catch{return null}}
function alternativeText(value:Alternative,index:number) {
  if(typeof value==='string') return value
  return value.text || value.label || value.value || ''
}
function alternativeKey(value:Alternative,index:number) {
  if(typeof value==='string') return String.fromCharCode(65+index)
  return value.key || String.fromCharCode(65+index)
}
export default function QuestionPracticeDialog({onClose,authenticated}:Props) {
  const [subjects,setSubjects]=useState<Array<{id:string;name:string;category:string|null}>>([])
  const [subjectId,setSubjectId]=useState('')
  const [origin,setOrigin]=useState<''|'official'|'generated'>('')
  const [questions,setQuestions]=useState<Question[]>([])
  const [index,setIndex]=useState(0)
  const [selected,setSelected]=useState('')
  const [result,setResult]=useState<{isCorrect:boolean;explanation:string|null}|null>(null)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [startedAt,setStartedAt]=useState(Date.now())
  useEffect(()=>{sincoApi.subjects().then(({subjects})=>setSubjects(subjects)).catch(e=>setError(e.message))},[])
  async function load() {
    if(!authenticated){setError('Entre na sua conta para acessar o banco de questões.');return}
    setBusy(true);setError('')
    try { const data=await sincoApi.questions(subjectId||undefined,30,origin||undefined);setQuestions(data.questions as Question[]);setIndex(0);setSelected('');setResult(null);setStartedAt(Date.now()) }
    catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar as questões.')}
    finally{setBusy(false)}
  }
  useEffect(()=>{if(authenticated)load()},[subjectId,origin,authenticated])
  const question=questions[index]
  async function answer() {
    if(!question||!selected||result)return
    setBusy(true);setError('')
    try {const response=await sincoApi.submitQuestionAttempt(question.id,{selectedAnswer:selected,elapsedSeconds:Math.min(7200,Math.floor((Date.now()-startedAt)/1000))});setResult(response)}
    catch(e){setError(e instanceof Error?e.message:'Não foi possível registrar a resposta.')}
    finally{setBusy(false)}
  }
  function next(){setIndex(i=>i+1);setSelected('');setResult(null);setStartedAt(Date.now())}
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section className="preferences-modal question-modal" role="dialog" aria-modal="true" aria-labelledby="question-title">
      <div className="modal-head"><div><span className="eyebrow">PREPARAÇÃO ATIVA</span><h2 id="question-title">Questões e simulados</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
      <div className="question-filter"><label>Disciplina<select value={subjectId} onChange={e=>setSubjectId(e.target.value)}><option value="">Todas as disciplinas</option>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label>Origem<select value={origin} onChange={e=>setOrigin(e.target.value as ''|'official'|'generated')}><option value="">Todas as origens</option><option value="official">Provas oficiais</option><option value="generated">Elaboradas e revisadas</option></select></label><span>{questions.length ? 'Questão '+(index+1)+' de '+questions.length : 'Banco de questões'}</span></div>
      {!authenticated ? <div className="empty-opportunities"><LockKeyhole size={25}/><strong>Entre para praticar</strong><p>Seu histórico de respostas e desempenho ficará associado à sua conta.</p></div>
      : busy&&!question ? <p className="modal-description">Carregando questões revisadas...</p>
      : question ? <article className="question-card"><div className="question-meta"><span>{question.origin==='official'?'QUESTÃO OFICIAL':'QUESTÃO ELABORADA E REVISADA'}</span>{question.institution&&<span>{question.institution}</span>}{question.examBoard&&<span>{question.examBoard}</span>}{question.examYear&&<span>{question.examYear}</span>}{question.origin==='official'&&safeSource(question.sourceUrl)&&<a href={safeSource(question.sourceUrl)!} target="_blank" rel="noreferrer">Consultar fonte oficial</a>}</div><p className="question-statement">{question.statement}</p><div className="question-alternatives">{(question.alternatives||[]).map((alt,i)=>{const key=alternativeKey(alt,i);return <button key={key} disabled={!!result} className={selected===key?'chosen':''} onClick={()=>setSelected(key)}><b>{key}</b><span>{alternativeText(alt,i)}</span></button>})}</div>
      {result&&<div className={result.isCorrect?'answer-feedback correct':'answer-feedback incorrect'}>{result.isCorrect?<CheckCircle2 size={18}/>:<XCircle size={18}/>}<div><strong>{result.isCorrect?'Resposta correta!':'Resposta incorreta.'}</strong><p>{result.explanation||'A explicação detalhada ainda não foi cadastrada.'}</p></div></div>}
      <div className="question-footer"><span>{question.institution||'Acervo SinCo'}</span>{result?<button className="primary-action" onClick={next} disabled={index===questions.length-1}>Próxima questão <ArrowRight size={15}/></button>:<button className="primary-action" onClick={answer} disabled={!selected||busy}>{busy?'Registrando...':'Confirmar resposta'}</button>}</div></article>
      : <div className="empty-opportunities"><BookOpen size={25}/><strong>Nenhuma questão disponível neste filtro.</strong><p>O banco exibirá questões oficiais ou questões elaboradas e revisadas. Não apresentamos perguntas fictícias como questões de provas reais.</p></div>}
      {error&&<p role="alert" className="auth-error">{error}</p>}
    </section>
  </div>
}
