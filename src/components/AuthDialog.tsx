import { useEffect, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { sincoApi, type SinCoUser } from '../lib/api'

type Mode = 'login' | 'register' | 'forgot' | 'reset' | 'adminBootstrapRequest' | 'adminBootstrapComplete'
type Props = { onClose: () => void; onAuthenticated: (user: SinCoUser) => void }
export default function AuthDialog({ onClose, onAuthenticated }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [registrationEnabled, setRegistrationEnabled] = useState(false)
  const [betaInvitesEnabled, setBetaInvitesEnabled] = useState(false)
  const [adminBootstrapEnabled, setAdminBootstrapEnabled] = useState(false)
  const [betaInviteToken] = useState(() => new URLSearchParams(window.location.search).get('beta_invite') || undefined)
  const [resetToken] = useState(() => new URLSearchParams(window.location.search).get('reset_password') || undefined)
  const [verifyEmailToken] = useState(() => new URLSearchParams(window.location.search).get('verify_email') || undefined)
  const [adminBootstrapToken] = useState(() => new URLSearchParams(window.location.search).get('admin_bootstrap') || undefined)
  const [verificationPending, setVerificationPending] = useState(false)
  const canRegister = registrationEnabled || (betaInvitesEnabled && Boolean(betaInviteToken))
  useEffect(() => {
    if (betaInviteToken || resetToken || verifyEmailToken || adminBootstrapToken) {
      const cleanUrl = new URL(window.location.href)
      cleanUrl.searchParams.delete('beta_invite')
      cleanUrl.searchParams.delete('reset_password')
      cleanUrl.searchParams.delete('verify_email')
      cleanUrl.searchParams.delete('admin_bootstrap')
      window.history.replaceState({}, '', cleanUrl)
    }
    let active = true
    sincoApi.publicConfig().then(config => {
      if (!active) return
      setRegistrationEnabled(config.registrationEnabled)
      setBetaInvitesEnabled(config.betaInvitesEnabled)
      setAdminBootstrapEnabled(config.adminBootstrapEnabled)
      if (verifyEmailToken) {
        sincoApi.verifyEmail(verifyEmailToken).then(result => { if (active) { onAuthenticated(result.user); onClose() } }).catch(cause => { if (active) { setError(cause instanceof Error ? cause.message : 'Não foi possível confirmar seu e-mail.'); setMode('login') } })
      } else if (adminBootstrapToken) setMode('adminBootstrapComplete')
      else if (resetToken) setMode('reset')
      else if (betaInviteToken && config.betaInvitesEnabled) setMode('register')
    }).catch(() => {})
    return () => { active = false }
  }, [])
  const [form, setForm] = useState({ email: '', password: '', displayName: '', acceptedTerms: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      if (mode === 'register') {
        const result = await sincoApi.register({
          email: form.email, password: form.password, displayName: form.displayName,
          acceptedTerms: true, ...(betaInviteToken ? { betaInviteToken } : {}),
        })
        if (result.user) { onAuthenticated(result.user); onClose() }
        else { setVerificationPending(true); setNotice(result.message || 'Confira seu e-mail para confirmar a conta.'); setMode('login') }
      } else if (mode === 'adminBootstrapRequest') {
        const result = await sincoApi.requestAdminBootstrap(form.email)
        setNotice(result.message)
      } else if (mode === 'adminBootstrapComplete') {
        if (!adminBootstrapToken) throw new Error('O link de ativação não contém um token válido.')
        const result = await sincoApi.completeAdminBootstrap({ token: adminBootstrapToken, displayName: form.displayName, password: form.password })
        onAuthenticated(result.user)
        onClose()
      } else if (mode === 'forgot') {
        const result = await sincoApi.requestPasswordReset(form.email)
        setNotice(result.message)
      } else if (mode === 'reset') {
        if (!resetToken) throw new Error('O link de redefinição não contém um token válido.')
        const result = await sincoApi.resetPassword(resetToken, form.password)
        setNotice(result.message)
        setMode('login')
        const next = new URL(window.location.href)
        next.searchParams.delete('reset_password')
        window.history.replaceState({}, '', next)
      } else {
        const result = await sincoApi.login({ email: form.email, password: form.password })
        onAuthenticated(result.user)
        onClose()
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a solicitação.')
    } finally { setBusy(false) }
  }

  const title = mode === 'login' ? 'Entrar na conta' : mode === 'register' ? 'Criar minha conta' : mode === 'forgot' ? 'Recuperar senha' : mode === 'reset' ? 'Definir nova senha' : mode === 'adminBootstrapRequest' ? 'Ativar administração inicial' : 'Criar conta administradora'
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="preferences-modal account-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div className="modal-head"><div><span className="eyebrow">ACESSO SINCO</span><h2 id="auth-title">{title}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={19}/></button></div>
      <form className="account-form" onSubmit={submit}>
        {(mode === 'login' || mode === 'register' || mode === 'forgot' || mode === 'adminBootstrapRequest') && <label>E-mail<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={e => setForm(p => ({...p,email:e.target.value}))}/></label>}
        {(mode === 'register' && canRegister || mode === 'adminBootstrapComplete') && <label>Nome de exibição<input required minLength={2} maxLength={80} value={form.displayName} onChange={e => setForm(p => ({...p,displayName:e.target.value}))}/></label>}
        {(mode === 'login' || mode === 'register' || mode === 'reset' || mode === 'adminBootstrapComplete') && <label>Senha<input required type="password" minLength={mode === 'login' ? 1 : 6} maxLength={mode === 'login' ? 128 : 12} pattern={mode === 'login' ? undefined : '(?=.*[0-9])(?=.*[^A-Za-z0-9]).{6,12}'} title="Use de 6 a 12 caracteres, incluindo ao menos um número e um caractere especial." autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={e => setForm(p => ({...p,password:e.target.value}))}/>{mode !== 'login' && <small>De 6 a 12 caracteres, com pelo menos 1 número e 1 caractere especial (ex.: ! @ # $ %).</small>}</label>}
        {mode === 'register' && canRegister && <label className="privacy-toggle"><span><strong>Li e aceito as minutas provisórias de uso e privacidade, sujeitas à revisão antes do lançamento público.</strong><small><a href="https://github.com/brunobeloteofc-collab/sinco/blob/main/docs/TERMS_DRAFT.md" target="_blank" rel="noreferrer">Termos provisórios</a> · <a href="https://github.com/brunobeloteofc-collab/sinco/blob/main/docs/PRIVACY_DRAFT.md" target="_blank" rel="noreferrer">Privacidade provisória</a></small></span><input required type="checkbox" checked={form.acceptedTerms} onChange={e => setForm(p => ({...p,acceptedTerms:e.target.checked}))}/></label>}
        {notice && <p role="status" className="modal-description">{notice}</p>}
        {error && <p role="alert" className="auth-error">{error}</p>}
        <div className="modal-actions"><button className="primary-action" type="submit" disabled={busy || (mode === 'register' && (!canRegister || !form.acceptedTerms))}>{busy ? 'Aguarde...' : mode === 'login' ? 'Entrar' : mode === 'register' ? 'Criar conta' : mode === 'forgot' ? 'Enviar instruções' : mode === 'reset' ? 'Redefinir senha' : mode === 'adminBootstrapRequest' ? 'Enviar link de ativação' : 'Ativar conta administradora'}</button></div>
      </form>
      {verificationPending && mode === 'login' && <button className="text-button" disabled={busy} onClick={async () => { setBusy(true); setError(''); try { const result = await sincoApi.resendVerification(form.email); setNotice(result.message) } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível reenviar o link.') } finally { setBusy(false) } }}>Reenviar confirmação de e-mail</button>}
      {mode === 'login' && <button className="text-button" onClick={() => {setMode('forgot');setError('');setNotice('')}}>Esqueci minha senha</button>}
      {mode === 'login' && adminBootstrapEnabled && <button className="text-button" onClick={() => {setMode('adminBootstrapRequest');setError('');setNotice('')}}>Ativar conta administradora inicial</button>}
      {canRegister && (mode === 'login' || mode === 'register') && <button className="text-button" onClick={() => {setMode(mode === 'login' ? 'register' : 'login');setError('');setNotice('')}}>{mode === 'login' ? 'Ainda não tem conta? Criar agora' : 'Já tem uma conta? Entrar'}</button>}
      {(mode === 'forgot' || mode === 'adminBootstrapRequest') && <button className="text-button" onClick={() => {setMode('login');setError('');setNotice('')}}>Voltar para entrar</button>}
      {(mode === 'register' && !canRegister) && <p className="modal-description" role="status">O cadastro está fechado. O beta funciona por convites individuais, enviados pela equipe SinCo. Se você recebeu um convite, abra o link completo enviado por e-mail. Se já possui uma conta, pode entrar normalmente.</p>}
    </section>
  </div>
}
