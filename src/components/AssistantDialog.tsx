import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { X, Send, Sparkles, UserRound, Bot, RotateCcw } from 'lucide-react'
import { sincoApi } from '../lib/api'

type Message={role:'user'|'assistant';content:string}

function renderInline(text:string) {
 const parts=text.split(/(\\*\\*[^*]+\\*\\*|`[^`]+`|\\*[^*]+\\*)/g)
 return parts.map((part,index)=>{
  if(part.startsWith('**')&&part.endsWith('**')) return <strong key={index}>{part.slice(2,-2)}</strong>
  if(part.startsWith('`')&&part.endsWith('`')) return <code key={index}>{part.slice(1,-1)}</code>
  if(part.startsWith('*')&&part.endsWith('*')) return <em key={index}>{part.slice(1,-1)}</em>
  return <Fragment key={index}>{part}</Fragment>
 })
}
function renderMessage(content:string) {
 const lines=content.split(/\\r?\\n/)
 const blocks:ReactNode[]=[]
 let paragraph:string[]=[]
 let list:string[]=[]
 let ordered=false
 const flushParagraph=()=>{if(paragraph.length){blocks.push(<p key={`p-${blocks.length}`}>{renderInline(paragraph.join(' '))}</p>);paragraph=[]}}
 const flushList=()=>{if(list.length){const items=list;blocks.push(ordered?<ol key={`l-${blocks.length}`}>{items.map((item,i)=><li key={i}>{renderInline(item)}</li>)}</ol>:<ul key={`l-${blocks.length}`}>{items.map((item,i)=><li key={i}>{renderInline(item)}</li>)}</ul>);list=[]}}
 for(const raw of lines){
  const line=raw.trim()
  if(!line){flushParagraph();flushList();continue}
  const heading=line.match(/^(#{1,3})\\s+(.+)$/)
  if(heading){flushParagraph();flushList();const level=heading[1].length;const value=renderInline(heading[2]);blocks.push(level===1?<h3 key={blocks.length}>{value}</h3>:level===2?<h4 key={blocks.length}>{value}</h4>:<h5 key={blocks.length}>{value}</h5>);continue}
  const bullet=line.match(/^[-*]\\s+(.+)$/)
  const number=line.match(/^\\d+[.)]\\s+(.+)$/)
  if(bullet||number){flushParagraph();if(list.length&&ordered!==!!number)flushList();ordered=!!number;list.push((bullet||number)![1]);continue}
  flushList();paragraph.push(line)
 }
 flushParagraph();flushList()
 return <div className="assistant-rich-text">{blocks}</div>
}
export default function AssistantDialog({onClose,authenticated}:{onClose:()=>void;authenticated:boolean}) {
 const [messages,setMessages]=useState<Message[]>([{role:'assistant',content:'Olá! Eu sou Alex, seu companheiro de estudos no SinCo. Posso explicar conteúdos, organizar sua preparação, analisar editais e ajudar você a acompanhar sua evolução. Por onde começamos?'}])
 const [input,setInput]=useState('')
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [aiConsent,setAiConsent]=useState(false)
 const [consentBusy,setConsentBusy]=useState(false)
 const bottom=useRef<HTMLDivElement>(null)
 useEffect(()=>{bottom.current?.scrollIntoView({behavior:'smooth'})},[messages,busy])
 useEffect(()=>{if(authenticated)sincoApi.aiConsent().then(result=>setAiConsent(result.granted)).catch(()=>setAiConsent(false))},[authenticated])
 async function updateConsent(granted:boolean){setConsentBusy(true);setError('');try{const result=await sincoApi.setAiConsent(granted);setAiConsent(result.granted)}catch(cause){setError(cause instanceof Error?cause.message:'Não foi possível atualizar o consentimento.')}finally{setConsentBusy(false)}}
 async function submit(e:FormEvent) {
  e.preventDefault();const content=input.trim()
  if(!content||busy)return
  if(!authenticated){setError('Entre na sua conta para conversar com o assistente.');return}
  if(!aiConsent){setError('Leia e autorize o envio das mensagens ao provedor de IA para continuar.');return}
  const next=[...messages,{role:'user' as const,content}]
  setMessages(next);setInput('');setBusy(true);setError('')
  try {const response=await sincoApi.assistantChat(next.slice(-8));setMessages(current=>[...current,{role:'assistant',content:response.answer}])}
  catch(cause){setError(cause instanceof Error?cause.message:'Não foi possível obter uma resposta.');}
  finally{setBusy(false)}
 }
 return <div className="modal-backdrop assistant-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
  <section className="preferences-modal assistant-modal" role="dialog" aria-modal="true" aria-labelledby="assistant-title">
   <div className="modal-head"><div className="assistant-brand"><span className="assistant-brand-icon"><img src="/images/alex-mascot.svg" alt="" /></span><div><span className="eyebrow">SEU TUTOR INTELIGENTE</span><h2 id="assistant-title">Alex · SinCo Assistente</h2></div></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
   <div className="assistant-disclaimer">Respostas geradas por IA podem conter erros. Confira leis, editais e informações importantes nas fontes oficiais.</div>
   <div className="assistant-messages">{messages.map((message,i)=><article className={'assistant-message '+message.role} key={i}><span className="assistant-message-icon">{message.role==='assistant'?<img className="assistant-avatar-mini" src="/images/alex-mascot.svg" alt="" />:<UserRound size={16}/>}</span><div className="assistant-message-body"><strong>{message.role==='assistant'?'Alex · SinCo':'Você'}</strong>{renderMessage(message.content)}</div></article>)}{busy&&<article className="assistant-message assistant"><span className="assistant-message-icon"><img className="assistant-avatar-mini" src="/images/alex-mascot.svg" alt="" /></span><div className="assistant-message-body"><strong>Alex está pensando...</strong><p className="assistant-typing">Preparando uma resposta cuidadosa</p></div></article>}<div ref={bottom}/></div>
   {!authenticated&&<div className="assistant-login-note">Entre na sua conta para ativar a conversa com IA.</div>}
   {authenticated&&<label className="assistant-consent"><input type="checkbox" checked={aiConsent} disabled={consentBusy} onChange={e=>updateConsent(e.target.checked)}/><span>Autorizo o envio das mensagens que eu escolher ao Cloudflare Workers AI para gerar respostas. Posso retirar esta autorização a qualquer momento.</span></label>}
   {error&&<p role="alert" className="auth-error">{error}</p>}
   <form className="assistant-compose" onSubmit={submit}><textarea rows={2} maxLength={3000} value={input} onChange={e=>setInput(e.target.value)} placeholder="Escreva sua dúvida..." disabled={busy||!authenticated}/><button className="primary-action" type="submit" disabled={busy||!input.trim()||!authenticated||!aiConsent} aria-label="Enviar mensagem"><Send size={17}/></button></form>
   <div className="assistant-footer"><span>Limite inicial de 30 respostas por dia. Conversas não são salvas no histórico da conta.</span><button onClick={()=>{setMessages([{role:'assistant',content:'Vamos começar uma nova conversa. Qual é sua dúvida?'}]);setError('')}}><RotateCcw size={13}/> Nova conversa</button></div>
  </section>
 </div>
}
