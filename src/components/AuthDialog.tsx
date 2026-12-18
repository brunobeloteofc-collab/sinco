import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { sincoApi, type SinCoUser } from '../lib/api'

type Props = { onClose: () => void; onAuthenticated: (user: SinCoUser) => void }
export default function AuthDialog({ onClose, onAuthenticated }: Props) {
  const [mode, setMode] = useState<'login'|'register'>('login')
  const [registrationEnabled, setRegistrationEnabled] = useState(false)
  const [betaInvitesEnabled, setBetaInvitesEnabled] = useState(false)
  const betaInviteToken = new URLSearchParams(window.location.search).get('beta_invite') || undefined
  const canRegister = registrationEnabled || (betaInvitesEnabled && Boolean(betaInviteToken))
  useEffect(() => { let active = true; sincoApi.publicConfig().then(config => { if (active) { setRegistrationEnabled(config.registrationEnabled); setBetaInvitesEnabled(config.betaInvitesEnabled); if (betaInviteToken && config.betaInvitesEnabled) setMode('register') } }).catch(() => {}); return () => { active = false } }, [])
  const [form, setForm] = useState({ email: '', password: '', displayName: '', acceptedTerms: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      const result = mode === 'register'
        ? await sincoApi.register({ email: form.email, password: form.password, displayName: form.displayName, acceptedTerms: true, ...(betaInviteToken ? { betaInviteToken } : {}) })
        : await sincoApi.login({ email: form.email, password: form.password })
      onAuthenticated(result.user)
      onClose()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível autenticar.')
    } finally { setBusy(false) }
  }
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="preferences-modal account-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div className="modal-head"><div><span className="eyebrow">ACESSO SINCO</span><h2 id="auth-title">{mode === 'login' ? 'Entrar na conta' : 'Criar minha conta'}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
      <form className="account-form" onSubmit={submit}>
        {mode === 'register' && canRegister && <label>Nome de exibição<input required minLength={2} maxLength={80} value={form.displayName} onChange={e => setForm(p => ({...p, displayName:e.target.value}))}/></label>}
        <label>E-mail<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={e => setForm(p => ({...p,email:e.target.value}))}/></label>
        <label>Senha<input required type="password" minLength={12} maxLength={128} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={e => setForm(p => ({...p,password:e.target.value}))}/><small>Mínimo de 12 caracteres.</small></label>
        {mode === 'register' && canRegister && <label className="privacy-toggle"><span><strong>Li e aceito as minutas provisórias de uso e privacidade, sujeitas à revisão antes do lançamento público.</strong><small><a href="https://github.com/brunobeloteofc-collab/sinco/blob/main/docs/TERMS_DRAFT.md" target="_blank" rel="noreferrer">Termos provisórios</a> · <a href="https://github.com/brunobeloteofc-collab/sinco/blob/main/docs/PRIVACY_DRAFT.md" target="_blank" rel="noreferrer">Privacidade provisória</a></small></span><input required type="checkbox" checked={form.acceptedTerms} onChange={e => setForm(p => ({...p,acceptedTerms:e.target.checked}))}/></label>}
        {error && <p role="alert" className="auth-error">{error}</p>}
        <div className="modal-actions"><button className="primary-action" type="submit" disabled={busy || (mode === 'register' && (!canRegister || !form.acceptedTerms))}>{busy ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}</button></div>
      </form>
      {canRegister ? <button className="text-button" onClick={() => {setMode(mode === 'login' ? 'register' : 'login');setError('')}}>{mode === 'login' ? 'Ainda não tem conta? Criar agora' : 'Já tem uma conta? Entrar'}</button> : <p className="modal-description" role="status">O cadastro está fechado. O beta funciona por convites individuais, enviados pela equipe SinCo. Se você recebeu um convite, abra o link completo enviado por e-mail. Se já possui uma conta, pode entrar normalmente.</p>}
    </section>
  </div>
}
