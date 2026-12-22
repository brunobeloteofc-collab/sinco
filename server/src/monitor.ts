import { createHash, createPublicKey, verify as verifySignature } from 'node:crypto'
import { db } from './db.js'
import { sendTransactionalEmail } from './email.js'

const MAX_BYTES = 8 * 1024 * 1024
const REQUEST_TIMEOUT = 45000
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 (compatible; SinCoMonitor/1.0)'
type Source = {id:string;sourceKey:string;institution:string;sourceUrl:string;sourceType:string}
type Target = {id:string;institution:string;positionTitle:string;sourceUrl:string;noticeUrl:string|null}
type Fetched = {url:string;status:number;text:string;excerpt:string;etag:string|null;lastModified:string|null;hash:string;contentType:string}
const clean = (s:string) => s.replace(/\u0000/g,' ').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim()
const hash = (s:string) => createHash('sha256').update(s).digest('hex')
function htmlText(html:string) {
  const decoded=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&#(\d+);/g,(_m,n)=>String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi,(_m,n)=>String.fromCodePoint(parseInt(n,16)))
  return clean(decoded)
}
function sameOfficialDomain(a:string,b:string){
  const x=a.toLowerCase(),y=b.toLowerCase()
  return x===y||x.endsWith('.'+y)||y.endsWith('.'+x)
}
function canonical(raw:string,base:string) {
  try { const u=new URL(raw,base); if(u.protocol!=='https:')return null;u.hash='';['utm_source','utm_medium','utm_campaign','fbclid','gclid'].forEach(k=>u.searchParams.delete(k));return u.toString() } catch{return null}
}
async function fetchOfficial(url:string):Promise<Fetched|null>{
  const parsed=new URL(url); if(parsed.protocol!=='https:')return null
  const response=await fetch(url,{redirect:'follow',headers:{'user-agent':USER_AGENT,'accept':'text/html,application/pdf,application/xhtml+xml,*/*;q=0.5'},signal:AbortSignal.timeout(REQUEST_TIMEOUT)})
  const finalUrl=new URL(response.url)
  if(finalUrl.protocol!=='https:'||!sameOfficialDomain(finalUrl.hostname,parsed.hostname))return null
  if(!response.ok)return {url:response.url,status:response.status,text:'',excerpt:'',etag:response.headers.get('etag'),lastModified:response.headers.get('last-modified'),hash:hash('http:'+response.status),contentType:response.headers.get('content-type')||''}
  const length=Number(response.headers.get('content-length')||0);if(length>MAX_BYTES)return null
  const buffer=Buffer.from(await response.arrayBuffer());if(buffer.byteLength>MAX_BYTES)return null
  const contentType=response.headers.get('content-type')||''
  const isPdf=contentType.includes('pdf')||url.toLowerCase().includes('.pdf')||buffer.subarray(0,5).toString('ascii')==='%PDF-'
  let text=''
  if(isPdf){
    try{
      const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs')
      const pdf=await pdfjs.getDocument({data:new Uint8Array(buffer),useSystemFonts:true,disableFontFace:true}).promise
      const pages:string[]=[]
      for(let n=1;n<=Math.min(pdf.numPages,100);n++){const page=await pdf.getPage(n);const content=await page.getTextContent();pages.push(content.items.map((item:any)=>item.str||'').join(' '))}
      text=clean(pages.join('\n'))
    }catch(error){console.warn('PDF não pôde ser extraído:',url,String(error).slice(0,180));text=''}
  } else text=htmlText(buffer.toString('utf8'))
  const htmlLinks=contentType.includes('html')?[...buffer.toString('utf8').matchAll(/href\s*=\s*[\"']([^\"']+)[\"']/gi)].map(match=>match[1]).sort().join('\n'):''
  return {url:response.url,status:response.status,text,excerpt:text.slice(0,60000),etag:response.headers.get('etag'),lastModified:response.headers.get('last-modified'),hash:hash(text?text+'\n'+htmlLinks:buffer.toString('base64')),contentType:isPdf?'application/pdf':contentType}
}
function classify(text:string):'correction'|'schedule_changed'|'result_published'|'approval_list'|'notice_changed'|'other'{
  const t=text.toLowerCase()
  if(/resultado final|resultado preliminar|classifica[cç][aã]o final|lista de aprovados/.test(t))return 'approval_list'
  if(/resultado|gabarito|nota preliminar|nota definitiva/.test(t))return 'result_published'
  if(/retifica[cç][aã]o|retificar|altera[cç][aã]o do edital/.test(t))return 'correction'
  if(/cronograma|novo prazo|prorroga[cç][aã]o|data da prova|datas? das? provas?/.test(t))return 'schedule_changed'
  if(/edital|concurso|processo seletivo/.test(t))return 'notice_changed'
  return 'other'
}
async function summarize(oldText:string,newText:string,kind:string,title:string) {
  const account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN,model=process.env.CLOUDFLARE_TEXT_MODEL
  if(account&&token&&model&&oldText&&newText){
    try{
      const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`,{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({messages:[
        {role:'system',content:'Você compara versões de documentos oficiais de concursos. Identifique somente diferenças demonstráveis entre os trechos. Não invente mudanças. Responda em português do Brasil, até 100 palavras, com itens: O que mudou; possível impacto ao candidato; o que conferir no documento oficial. Se os trechos não permitirem concluir, diga isso.'},
        {role:'user',content:`Concurso: ${title}\nTipo provável: ${kind}\nVERSÃO ANTERIOR:\n${oldText.slice(0,5000)}\nVERSÃO ATUAL:\n${newText.slice(0,5000)}`}
      ],chat_template_kwargs:{enable_thinking:false},max_tokens:450}),signal:AbortSignal.timeout(25000)})
      const payload:any=await response.json();const result=payload?.result
      const message=result?.choices?.[0]?.message
  const candidate=typeof result==='string'?result:result?.response||result?.output||result?.output_text||message?.content||message?.reasoning_content||message?.reasoning||result?.choices?.[0]?.text
      const answer=typeof candidate==='string'?candidate:''
      if(response.ok&&payload.success!==false&&answer.trim())return answer.trim().slice(0,1600)
    }catch(error){console.warn('Resumo IA indisponível:',String(error).slice(0,160))}
  }
  return kind==='correction'?'O conteúdo da página ou do edital foi alterado. Confira a retificação oficial, compare os itens modificados e verifique se houve mudança em requisitos, prazos, provas ou documentação.':
    kind==='schedule_changed'?'Foi detectada alteração em uma publicação que pode afetar o cronograma. Confira as datas, horários, locais e prazos diretamente na fonte oficial.':
    kind==='approval_list'?'Foi detectada uma publicação com indícios de lista de aprovados ou classificação. Consulte a lista oficial e localize seu nome e número de inscrição.':
    kind==='result_published'?'Foi detectada uma publicação relacionada a resultados. Consulte a fonte oficial para conferir notas, gabaritos e prazos de recurso.':
    'A página oficial vinculada ao concurso foi modificada. Abra a publicação e confira o conteúdo atualizado.'
}
async function discoverLinks(source:Source,htmlExcerpt:string){
  const response=await fetch(source.sourceUrl,{headers:{'user-agent':USER_AGENT,'accept':'text/html'},signal:AbortSignal.timeout(REQUEST_TIMEOUT)})
  if(!response.ok)return 0
  const html=(await response.text()).slice(0,2_000_000)
  const base=new URL(source.sourceUrl);const matches=[...html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
  let added=0
  for(const m of matches){
    const url=canonical(m[1],source.sourceUrl);if(!url)continue
    const u=new URL(url);if(u.hostname!==base.hostname)continue
    const title=htmlText(m[2]).slice(0,300)
    const candidate=(title+' '+u.pathname).toLowerCase()
    if(!/(concurso|processo[-_ ]seletivo|edital|selecao|seleção|certame|residencia|residência)/.test(candidate)||title.length<5||(u.pathname==='/'&&title.toLowerCase()==='concursos +'))continue
    const result=await db.query(`INSERT INTO opportunity_discoveries(official_source_id,canonical_url,title,snippet,content_hash)
      VALUES($1,$2,$3,$4,$5) ON CONFLICT(canonical_url) DO UPDATE SET last_seen_at=NOW(),title=EXCLUDED.title
      RETURNING (xmax=0) AS inserted`,[source.id,url,title,htmlExcerpt.slice(0,500),hash(title+' '+url)])
    if(result.rows[0]?.inserted)added++
  }
  return added
}
async function writeUpdate(target:Target,kind:string,summary:string,sourceUrl:string,contentHash:string,currentText:string){
  const apps=await db.query(`SELECT a.id,a.user_id,u.email,u.display_name,a.candidate_registration_number AS "candidateRegistrationNumber",a.candidate_name AS "candidateName"
    FROM user_applications a JOIN users u ON u.id=a.user_id
    WHERE a.opportunity_id=$1 AND a.status NOT IN ('withdrawn','rejected')`,[target.id])
  let count=0
  for(const app of apps.rows){
    const duplicate=await db.query(`SELECT 1 FROM user_application_updates WHERE application_id=$1 AND metadata->>'contentHash'=$2 LIMIT 1`,[app.id,contentHash])
    if(duplicate.rowCount)continue
    const title=kind==='correction'?'Retificação detectada':kind==='approval_list'?'Possível lista de aprovados publicada':kind==='result_published'?'Publicação de resultado detectada':kind==='schedule_changed'?'Alteração de cronograma detectada':'Atualização em publicação oficial'
    let personalSummary=summary,matchedName=false,detectedRank:number|null=null,matchedStatus:'approved'|'rejected'|null=null
    if(['approval_list','result_published'].includes(kind)){
      const fullText=currentText
      const hay=fullText.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
      const candidates=[...(typeof app.candidateRegistrationNumber==='string'&&app.candidateRegistrationNumber.trim().length>=4?[app.candidateRegistrationNumber]:[]),...(typeof app.candidateName==='string'&&app.candidateName.trim().length>=8&&app.candidateName.trim().split(/\s+/).length>=2?[app.candidateName]:[])]
      for(const candidate of candidates){
        const needle=String(candidate).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
        const at=hay.indexOf(needle)
        if(at>=0){
          matchedName=true
          const context=hay.slice(Math.max(0,at-180),Math.min(hay.length,at+needle.length+180))
          const rankMatch=context.match(/(?:classificacao|posicao|colocacao|ordem)\D{0,24}(\d{1,5})/)
          if(rankMatch)detectedRank=Number(rankMatch[1])
          if(/\baprovad[oa]s?\b/.test(context))matchedStatus='approved'
          else if(/\breprovad[oa]s?\b|\binabilitad[oa]s?\b/.test(context))matchedStatus='rejected'
          break
        }
      }
      if(matchedName){
        personalSummary='O SinCo encontrou uma possível correspondência com seus dados na publicação oficial. '+(detectedRank?('A posição indicada no trecho é '+detectedRank+'. '):'')+(matchedStatus==='approved'?'O trecho contém indicação de aprovação. ':matchedStatus==='rejected'?'O trecho contém indicação de reprovação/inabilitação. ':'')+'Confira a lista original, os critérios e eventuais recursos antes de considerar o resultado definitivo.'
        if(matchedStatus)await db.query('UPDATE user_applications SET result_status=$1,result_rank=COALESCE($2,result_rank),updated_at=NOW() WHERE id=$3',[matchedStatus,detectedRank,app.id])
      }
    }
    const finalTitle=matchedName?'Possível correspondência encontrada em lista de resultado':title
    await db.query(`INSERT INTO user_application_updates(application_id,update_type,title,summary,source_url,metadata)
      VALUES($1,$2,$3,$4,$5,$6::jsonb)`,[app.id,kind,finalTitle,personalSummary,sourceUrl,JSON.stringify({contentHash,automated:true,needsOfficialConfirmation:true,candidateMatched:matchedName,detectedRank,matchedStatus})])
    await db.query(`INSERT INTO user_notifications(user_id,category,title,body,target_url)
      VALUES($1,'opportunities',$2,$3,$4)`,[app.user_id,finalTitle,`${target.positionTitle} — ${personalSummary}`,sourceUrl])
    const preferences=await db.query('SELECT channels,categories,frequency FROM notification_preferences WHERE user_id=$1',[app.user_id])
    const prefs=preferences.rows[0]
    if(app.email&&prefs?.channels?.email===true&&prefs?.categories?.opportunities!==false&&prefs?.frequency==='immediate'&&process.env.RESEND_API_KEY&&process.env.EMAIL_FROM){
      const safeName=String(app.display_name||'concurseiro').replace(/[&<>"']/g,ch=>ch==='&'?'&amp;':ch==='<'?'&lt;':ch==='>'?'&gt;':ch==='"'?'&quot;':'&#39;')
      const safeTitle=finalTitle.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]||ch))
      const safeSummary=personalSummary.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]||ch))
      const safeSource=sourceUrl.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]||ch))
      await sendTransactionalEmail({to:app.email,subject:`SinCo: ${finalTitle} — ${target.positionTitle}`,html:`<p>Olá, ${safeName}!</p><p>O Alex identificou uma atualização no concurso <strong>${safeTitle}</strong>.</p><p>${safeSummary}</p><p><a href="${safeSource}">Conferir a publicação oficial</a></p>`,text:`Olá, ${app.display_name||'concurseiro'}! O Alex identificou: ${finalTitle}. ${personalSummary} Fonte oficial: ${sourceUrl}`}).catch(error=>console.warn('E-mail de atualização não enviado:',String(error).slice(0,160)))
    }
    count++
  }
  return count
}
async function findOfficialPdf(pageUrl:string,depth=0,visited=new Set<string>()):Promise<Fetched|null>{
  if(depth>2||visited.has(pageUrl))return null
  visited.add(pageUrl)
  try{
    const page=new URL(pageUrl)
    const response=await fetch(pageUrl,{headers:{'user-agent':USER_AGENT,'accept':'text/html'},signal:AbortSignal.timeout(REQUEST_TIMEOUT)})
    if(!response.ok)return null
    const html=(await response.text()).slice(0,2_000_000)
    const links=[...html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    const priority=(match:RegExpMatchArray)=>{const label=htmlText(match[2]).toLowerCase();return /edital.*(abertura|atualizado)|edital\s*(n[º°o.]*)?\s*\d/.test(label)?0:/edital/.test(label)?1:/retifica[cç][aã]o/.test(label)?2:/resultado|gabarito/.test(label)?3:4}
    links.sort((a,b)=>priority(a)-priority(b))
    const followPages:string[]=[]
    for(const match of links){
      const url=canonical(match[1],pageUrl)
      if(!url)continue
      const parsed=new URL(url)
      const sameDomain=sameOfficialDomain(parsed.hostname,page.hostname)
      const knownAlias=(page.hostname.endsWith('institutomais.org.br')&&parsed.hostname.endsWith('imais.org.br'))||(page.hostname.endsWith('imais.org.br')&&parsed.hostname==='imais2023.blob.core.windows.net')
      if(!sameDomain&&!knownAlias)continue
      const label=htmlText(match[2]).toLowerCase()
      const looksPdf=/\.pdf(?:$|[?#])|pdf=/.test(url.toLowerCase())
      if(looksPdf||/edital|abertura|retifica[cç][aã]o|convoca[cç][aã]o/.test(label)){
        const candidate=await fetchOfficial(url)
        if(candidate&&candidate.status===200&&candidate.contentType.includes('pdf')&&candidate.text.length>500)return candidate
      }else if(depth<2&&(/clique aqui|acessar concurso|página do concurso|pagina do concurso|documentos|arquivos/.test(label)||knownAlias)){
        followPages.push(url)
      }
    }
    for(const next of followPages){
      const candidate=await findOfficialPdf(next,depth+1,visited)
      if(candidate)return candidate
    }
  }catch(error){console.warn('Não foi possível localizar PDF do edital:',String(error).slice(0,140))}
  return null
}
function normalizeForMatch(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function editalEvidenceWindows(text:string,maxChars=30000){
  if(text.length<=maxChars)return text
  const terms=/remunera[cç][aã]o|vencimento|sal[aá]rio|subs[ií]dio|benef[ií]cio|aux[ií]lio|atribui[cç][oõ]es|descri[cç][aã]o sum[aá]ria|jornada|carga hor[aá]ria|requisito|escolaridade|inscri[cç][aã]o|taxa|prova objetiva|prova discursiva|avalia[cç][aã]o|documentos|posse|investidura|vagas|conte[uú]do program[aá]tico|lotac[aã]o|regime de trabalho|reserva de vagas/gi
  const ranges:Array<[number,number]>=[[0,Math.min(7000,text.length)],[Math.max(0,text.length-3500),text.length]]
  let match:RegExpExecArray|null
  while((match=terms.exec(text))!==null&&ranges.length<45){
    const start=Math.max(0,match.index-650),end=Math.min(text.length,match.index+1250)
    if(!ranges.some(([a,b])=>start<=b&&end>=a))ranges.push([start,end])
  }
  ranges.sort((a,b)=>a[0]-b[0])
  let output=''
  for(const [start,end] of ranges){const piece=text.slice(start,end);if(output.length+piece.length>maxChars)continue;output+=`\n[trecho do edital]\n${piece}\n`}
  return output.slice(0,maxChars)
}
export async function analyzeOfficialNotice(url:string,title:string){
  let fetched=await fetchOfficial(url)
  if(fetched&&fetched.status===200&&!fetched.contentType.includes('pdf')){const pdf=await findOfficialPdf(url);if(pdf)fetched=pdf}
  if(!fetched||fetched.status!==200||fetched.text.length<500)return null
  const account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN,model=process.env.CLOUDFLARE_TEXT_MODEL
  if(!account||!token||!model)return {mode:'document_read',sourceUrl:fetched.url,checkedAt:new Date().toISOString(),extractionStatus:'ai_unavailable',textExcerpt:fetched.text.slice(0,9000)}
  const response=await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`,{method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({messages:[
    {role:'system',content:'Você é um extrator de informações de editais de concursos públicos brasileiros. Use exclusivamente o texto fornecido. Não deduza nem complete lacunas. Responda APENAS JSON válido, sem Markdown, no formato: {"summary":string,"educationLevel":string|null,"educationEvidence":string|null,"benefits":string|null,"benefitsEvidence":string|null,"salaryText":string|null,"salaryEvidence":string|null,"workloadHours":number|null,"workloadEvidence":string|null,"vacancies":string|null,"vacanciesEvidence":string|null,"jobActivities":string|null,"activitiesEvidence":string|null,"requirements":[{"text":string,"evidence":string}],"documents":[{"title":string,"required":boolean,"condition":string|null,"evidence":string}],"dates":[{"label":string,"date":"YYYY-MM-DD","kind":"application_start|application_end|exam|fee|result|other","evidence":string}],"selectionStages":[{"text":string,"evidence":string}]}. Em cada campo, inclua somente dado expresso no edital e evidência literal curta copiada do texto. Se não encontrar, use null ou array vazio. Não confunda publicação com prazo de inscrição. Datas devem ser datas completas do ano indicado.'},
    {role:'user',content:`Concurso: ${title}\nDocumento oficial extraído (trechos selecionados ao longo de todo o documento):\n${editalEvidenceWindows(fetched.text)}`}
  ],chat_template_kwargs:{enable_thinking:false},max_tokens:2600}),signal:AbortSignal.timeout(60000)})
  const payload:any=await response.json()
  if(!response.ok||payload.success===false){
    const providerError=payload.errors?.map((item:any)=>item.message).filter(Boolean).join('; ')||'sem detalhe informado'
    throw new Error(`Cloudflare AI recusou a análise (${response.status}): ${providerError}`)
  }
  const result=payload?.result
  const message=result?.choices?.[0]?.message
  const candidate=typeof result==='string'?result:result?.response||result?.output||result?.output_text||message?.content||message?.reasoning_content||message?.reasoning||result?.choices?.[0]?.text
  const raw=typeof candidate==='string'?candidate:''
  if(!raw.trim()){
    console.error('Cloudflare AI sem texto estruturado no extrator de edital:',{status:response.status,model,resultType:typeof result,resultKeys:result&&typeof result==='object'?Object.keys(result):[],choiceKeys:result?.choices?.[0]&&typeof result.choices[0]==='object'?Object.keys(result.choices[0]):[],messageKeys:message&&typeof message==='object'?Object.keys(message):[]})
    throw new Error('O modelo não devolveu texto estruturado para o edital.')
  }
  const cleaned=raw.replace(/<think>[\s\S]*?<\/think>/gi,'').replace(/^\s*```(?:json)?/i,'').replace(/```\s*$/,'').trim()
  const parsed=JSON.parse(cleaned)
  const sourceText=normalizeForMatch(fetched.text)
  const evidenceOk=(value:any)=>{if(typeof value!=='string'||value.trim().length<12)return false;const needle=normalizeForMatch(value);return needle.length>=10&&sourceText.includes(needle)}
  const requirements=Array.isArray(parsed.requirements)?parsed.requirements.filter((x:any)=>x&&typeof x.text==='string'&&evidenceOk(x.evidence)).slice(0,30):[]
  const documents=Array.isArray(parsed.documents)?parsed.documents.filter((x:any)=>x&&typeof x.title==='string'&&evidenceOk(x.evidence)).slice(0,30):[]
  const dates=Array.isArray(parsed.dates)?parsed.dates.filter((x:any)=>x&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&evidenceOk(x.evidence)&&!Number.isNaN(Date.parse(x.date+'T12:00:00-03:00'))).slice(0,30):[]
  const stages=Array.isArray(parsed.selectionStages)?parsed.selectionStages.filter((x:any)=>x&&typeof x.text==='string'&&x.text.length<240&&evidenceOk(x.evidence)).map((x:any)=>x.text).slice(0,20):[]
  const educationEvidence=evidenceOk(parsed.educationEvidence)?parsed.educationEvidence:null
  const benefitsEvidence=evidenceOk(parsed.benefitsEvidence)?parsed.benefitsEvidence:null
  const salaryEvidence=evidenceOk(parsed.salaryEvidence)?parsed.salaryEvidence:null
  const workloadEvidence=evidenceOk(parsed.workloadEvidence)?parsed.workloadEvidence:null
  const vacanciesEvidence=evidenceOk(parsed.vacanciesEvidence)?parsed.vacanciesEvidence:null
  const activitiesEvidence=evidenceOk(parsed.activitiesEvidence)?parsed.activitiesEvidence:null
  return {mode:'ai_extracted',sourceUrl:fetched.url,checkedAt:new Date().toISOString(),extractionStatus:'needs_confirmation',
    summary:typeof parsed.summary==='string'?parsed.summary.slice(0,1800):'Edital lido. Confira os itens extraídos abaixo.',
    educationLevel:educationEvidence&&typeof parsed.educationLevel==='string'?parsed.educationLevel.slice(0,80):null,
    benefits:benefitsEvidence&&typeof parsed.benefits==='string'?parsed.benefits.slice(0,6000):null,
    salaryText:salaryEvidence&&typeof parsed.salaryText==='string'?parsed.salaryText.slice(0,180):null,
    workloadHours:workloadEvidence&&typeof parsed.workloadHours==='number'&&parsed.workloadHours>0&&parsed.workloadHours<100?parsed.workloadHours:null,
    vacancies:vacanciesEvidence&&typeof parsed.vacancies==='string'?parsed.vacancies.slice(0,120):null,
    jobActivities:activitiesEvidence&&typeof parsed.jobActivities==='string'?parsed.jobActivities.slice(0,6000):null,
    requirements,documents,dates,selectionStages:stages,contentHash:fetched.hash}
}

async function mapLimit<T>(items:T[],limit:number,task:(item:T)=>Promise<void>){
  let next=0
  await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{
    while(true){const index=next++;if(index>=items.length)return;await task(items[index])}
  }))
}
// Fill missing salary, duties, benefits and dates for already validated catalog entries.
// This pass is bounded to ten notices per hourly cycle to protect provider quotas.
async function enrichVerifiedOpportunities(){
  const pending=(await db.query(`SELECT id,position_title AS "positionTitle",notice_url AS "noticeUrl"
    FROM opportunities WHERE verified_at IS NOT NULL AND notice_url IS NOT NULL
      AND (edital_analysis IS NULL OR edital_analysis='{}'::jsonb OR
        (edital_analysis->>'extractionStatus' IN ('needs_confirmation','ai_unavailable') AND COALESCE(salary_text,'')='' AND COALESCE(job_activities,'')='' AND COALESCE((edital_analysis->>'checkedAt')::timestamptz,'epoch'::timestamptz)<NOW()-INTERVAL '1 hour'))
    ORDER BY COALESCE((edital_analysis->>'checkedAt')::timestamptz,'epoch'::timestamptz),CASE WHEN notice_url ILIKE '%conhecimento.fgv.br%' THEN 0 WHEN notice_url ILIKE '%cebraspe.org.br%' THEN 1 WHEN notice_url ILIKE '%institutomais.org.br%' THEN 2 ELSE 3 END,verified_at DESC LIMIT 10`)).rows
  let enriched=0,errors=0
  await mapLimit(pending,2,async item=>{
    try{
      console.log('Iniciando leitura automática do edital:',item.id)
      const analysis=await analyzeOfficialNotice(item.noticeUrl,item.positionTitle)
      if(!analysis){console.warn('Edital sem texto extraível:',item.id);return}
      const requirements=Array.isArray(analysis.requirements)?analysis.requirements.map((x:any)=>x.text).filter(Boolean).join('\n').slice(0,12000):null
      const stages=Array.isArray(analysis.selectionStages)?analysis.selectionStages.map((x:any)=>typeof x==='string'?x:x?.text).filter(Boolean).join(' · ').slice(0,12000):null
      await db.query(`UPDATE opportunities SET
        education_level=COALESCE(education_level,$2),salary_text=COALESCE(salary_text,$3),
        workload_hours=COALESCE(workload_hours,$4),vacancies=COALESCE(vacancies,$5),
        job_description=COALESCE(job_description,$6),job_activities=COALESCE(job_activities,$7),
        requirements=COALESCE(requirements,$8),benefits=COALESCE(benefits,$9),
        selection_stages=COALESCE(selection_stages,$10),edital_analysis=$11::jsonb,
        verification_note=CASE WHEN COALESCE(verification_note,'')='' THEN 'Dados complementares extraídos automaticamente do edital; confira as evidências e o documento original.' ELSE verification_note||' · Dados complementares extraídos por IA; confira o edital original.' END,
        updated_at=NOW() WHERE id=$1`,[item.id,analysis.educationLevel||null,analysis.salaryText||null,analysis.workloadHours||null,analysis.vacancies||null,analysis.summary||null,analysis.jobActivities||null,requirements,analysis.benefits||null,stages,JSON.stringify(analysis)])
      enriched++
      console.log('Edital enriquecido com evidências:',item.id)
    }catch(error){errors++;console.warn('Falha ao enriquecer edital existente:',item.id,String(error).slice(0,220))}
  })
  return {enriched,errors}
}

export async function runOpportunityMonitor(){
  const sources=(await db.query(`SELECT id,source_key AS "sourceKey",institution,source_url AS "sourceUrl",source_type AS "sourceType"
    FROM official_sources WHERE active=TRUE AND source_type='exam_board' ORDER BY institution`)).rows as Source[]
  const targets=(await db.query(`SELECT DISTINCT o.id,o.institution,o.position_title AS "positionTitle",o.source_url AS "sourceUrl",o.notice_url AS "noticeUrl"
    FROM opportunities o LEFT JOIN user_applications a ON a.opportunity_id=o.id
    LEFT JOIN opportunity_favorites f ON f.opportunity_id=o.id
    WHERE o.verified_at IS NOT NULL AND o.status NOT IN ('completed','cancelled')
      AND (a.id IS NOT NULL OR f.user_id IS NOT NULL)
    ORDER BY o.institution,o.position_title LIMIT 250`)).rows as Target[]
  let checked=0,changed=0,updates=0,discovered=0,errors=0
  const enrichment=await enrichVerifiedOpportunities().catch(error=>{console.warn('Enriquecimento de editais falhou:',String(error).slice(0,180));return {enriched:0,errors:1}})
  await mapLimit(sources,4,async source=>{
    try{discovered+=await discoverLinks(source,'Links oficiais encontrados na página da banca.')}catch(e){errors++;console.warn('Falha ao descobrir links',source.sourceKey,String(e).slice(0,160))}
    await db.query('UPDATE official_sources SET last_checked_at=NOW() WHERE id=$1',[source.id]).catch(e=>{errors++;console.warn('Falha ao registrar checagem da banca',source.sourceKey,String(e).slice(0,120))})
  })
  await mapLimit(targets,6,async target=>{
    const urls=[target.noticeUrl||target.sourceUrl].filter((v):v is string=>Boolean(v))
    for(const url of urls){
      try{
        const fetched=await fetchOfficial(url);if(!fetched)continue
        checked++
        const previous=await db.query('SELECT content_hash AS "contentHash",content_excerpt AS "contentExcerpt" FROM opportunity_monitor_snapshots WHERE opportunity_id=$1 AND source_url=$2',[target.id,url])
        if(!previous.rowCount){
          await db.query(`INSERT INTO opportunity_monitor_snapshots(opportunity_id,source_url,content_hash,checked_at,http_status,content_excerpt)
            VALUES($1,$2,$3,NOW(),$4,$5) ON CONFLICT(opportunity_id,source_url) DO UPDATE SET content_hash=EXCLUDED.content_hash,checked_at=NOW(),http_status=EXCLUDED.http_status,content_excerpt=EXCLUDED.content_excerpt`,[target.id,url,fetched.hash,fetched.status,fetched.excerpt])
          continue
        }
        if(previous.rows[0].contentHash===fetched.hash){
          await db.query('UPDATE opportunity_monitor_snapshots SET checked_at=NOW(),http_status=$3,etag=$4,last_modified=$5 WHERE opportunity_id=$1 AND source_url=$2',[target.id,url,fetched.status,fetched.etag,fetched.lastModified])
          continue
        }
        changed++
        const kind=classify(fetched.text)
        const summary=(previous.rows[0].contentExcerpt||'')===fetched.excerpt?'A página oficial foi alterada, inclusive possivelmente em seus links ou documentos associados. Confira os novos arquivos e comunicados publicados na página.':await summarize(previous.rows[0].contentExcerpt||'',fetched.excerpt,kind,target.positionTitle)
        updates+=await writeUpdate(target,kind,summary,url,fetched.hash,fetched.text)
        await db.query(`UPDATE opportunity_monitor_snapshots SET content_hash=$3,checked_at=NOW(),http_status=$4,content_excerpt=$5,etag=$6,last_modified=$7 WHERE opportunity_id=$1 AND source_url=$2`,[target.id,url,fetched.hash,fetched.status,fetched.excerpt,fetched.etag,fetched.lastModified])
      }catch(e){errors++;console.warn('Falha ao monitorar concurso',target.id,String(e).slice(0,180))}
    }
  })
  return {sourcesChecked:sources.length,opportunitiesMonitored:targets.length,documentsChecked:checked,changesDetected:changed,notificationsCreated:updates,newDiscoveries:discovered,opportunitiesEnriched:enrichment.enriched,errors:errors+enrichment.errors,completedAt:new Date().toISOString()}
}

export async function verifyGithubMonitorToken(token:string){
  try{
    const parts=token.split('.');if(parts.length!==3)return false
    const header=JSON.parse(Buffer.from(parts[0],'base64url').toString('utf8'))
    const claims=JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'))
    if(header.alg!=='RS256'||!header.kid)return false
    if(claims.iss!=='https://token.actions.githubusercontent.com'||claims.aud!=='sinco-monitor')return false
    if(claims.repository!=='brunobeloteofc-collab/sinco'||claims.ref!=='refs/heads/main')return false
    if(!['schedule','workflow_dispatch','push'].includes(claims.event_name)||!String(claims.workflow_ref||'').startsWith('brunobeloteofc-collab/sinco/.github/workflows/monitor-opportunities.yml@refs/heads/main'))return false
    if(Number(claims.exp)*1000<Date.now()||Number(claims.nbf)*1000>Date.now()+30000)return false
    const jwks:any=await (await fetch('https://token.actions.githubusercontent.com/.well-known/jwks',{signal:AbortSignal.timeout(10000)})).json()
    const jwk=jwks.keys?.find((key:any)=>key.kid===header.kid);if(!jwk)return false
    const key=createPublicKey({key:jwk,format:'jwk'})
    const valid=verifySignature('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),key,Buffer.from(parts[2],'base64url'))
    return valid
  }catch{return false}
}
