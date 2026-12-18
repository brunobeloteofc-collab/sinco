export type TransactionalEmail = {
  to: string
  subject: string
  html: string
  text: string
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!)
}

function brandEmailHtml(content: string, subject: string) {
  const baseUrl = (process.env.APP_BASE_URL || 'https://sinco-9wjf.onrender.com').replace(/\/$/, '')
  const logoUrl = `${baseUrl}/images/sinco-logo.svg`
  const alexUrl = `${baseUrl}/images/alex-mascot.svg`
  const safeSubject = escapeHtml(subject)
  return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:28px 12px;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#26364b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e4e9f0;border-radius:18px;overflow:hidden;">
    <tr><td style="padding:24px 28px;background:#101f3a;text-align:center;">
      <img src="${logoUrl}" width="230" alt="SinCo — Gestor do Concurseiro" style="display:block;width:230px;max-width:100%;height:auto;margin:0 auto;border:0;">
    </td></tr>
    <tr><td style="padding:34px 32px 20px;font-size:15px;line-height:1.7;color:#334155;">
      <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#a17b37;font-weight:bold;margin-bottom:12px;">${safeSubject}</div>
      ${content}
    </td></tr>
    <tr><td style="padding:8px 32px 30px;text-align:center;">
      <div style="height:1px;background:#e8edf3;margin:8px 0 22px;"></div>
      <img src="${alexUrl}" width="150" alt="Alex, mascote do SinCo" style="display:block;width:150px;max-width:45%;height:auto;margin:0 auto 12px;border:0;">
      <div style="font-size:16px;font-weight:bold;color:#172b49;">Até a próxima conquista!</div>
      <div style="font-size:14px;color:#64748b;margin-top:4px;">Com carinho, <strong style="color:#294c78;">Alex</strong> 🦉</div>
      <div style="font-size:11px;color:#94a3b8;margin-top:18px;">SinCo — O melhor concurso é sempre o próximo.</div>
    </td></tr>
  </table>
  <div style="max-width:600px;margin:14px auto 0;text-align:center;font-size:11px;line-height:1.5;color:#94a3b8;">Esta é uma mensagem automática enviada pelo SinCo. Não responda a este endereço.</div>
</body></html>`
}

export async function sendTransactionalEmail(message: TransactionalEmail) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!apiKey || !from) throw new Error('O serviço de e-mail transacional não está configurado.')

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [message.to],
      subject: message.subject,
      html: brandEmailHtml(message.html, message.subject),
      text: `${message.text}\n\nAté a próxima conquista!\nCom carinho, Alex 🦉\nSinCo — O melhor concurso é sempre o próximo.`,
    }),
    signal: AbortSignal.timeout(15000),
  })
  const payload = await response.json().catch(() => ({})) as { id?: string; message?: string }
  if (!response.ok || !payload.id) {
    throw new Error(`Falha no envio do e-mail transacional (HTTP ${response.status}).`)
  }
  return { id: payload.id }
}
