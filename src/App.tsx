import { useState } from 'react'
import {
  LayoutDashboard, Search, BookOpen, GraduationCap, Library, Users,
  ChartNoAxesCombined, MessageCircle, Bell, CalendarDays, ChevronDown,
  Menu, X, ArrowUpRight, Clock3, Target, Flame, Sparkles, Settings
} from 'lucide-react'

const groups = [
  { title: 'Visão geral', items: [['Início', LayoutDashboard]] },
  { title: 'Jornada', items: [['Concursos e oportunidades', Search], ['Preparação', GraduationCap], ['Biblioteca', Library], ['Comunidade', Users]] },
  { title: 'Acompanhamento', items: [['Meu desempenho', ChartNoAxesCombined], ['Diário do concurseiro', BookOpen]] },
  { title: 'Inteligência', items: [['SinCo Assistente', MessageCircle], ['Mundo do Alex', Sparkles]] },
] as const

const opportunities = [
  { initials: 'TJ', agency: 'Tribunal de Justiça de São Paulo', role: 'Escrevente Técnico Judiciário', level: 'Nível médio' },
  { initials: 'MP', agency: 'Ministério Público de São Paulo', role: 'Oficial de Promotoria I', level: 'Nível médio' },
]

export default function App() {
  const [active, setActive] = useState('Início')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [notice, setNotice] = useState(false)

  return <div className="app-shell">
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand"><div className="brand-mark">S<span>✦</span></div>{!collapsed && <div><strong>SinCo</strong><small>INTELIGÊNCIA QUE APROVA</small></div>}<button className="icon-btn mobile-close" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"><X size={18}/></button></div>
      <div className="profile-mini"><div className="avatar">S</div>{!collapsed && <div className="profile-copy"><strong>Olá, estudante!</strong><span>Sua jornada continua.</span></div>}{!collapsed && <ChevronDown size={15}/>}</div>
      <nav>{groups.map(group => <section className="nav-group" key={group.title}>{!collapsed && <p className="nav-heading">{group.title}</p>}{group.items.map(([label, Icon]) => <button key={label} onClick={() => {setActive(label);setMobileOpen(false)}} className={`nav-item ${active === label ? 'active' : ''}`} title={collapsed ? label : undefined}><Icon size={18}/>{!collapsed && <span>{label}</span>}</button>)}</section>)}</nav>
      <div className="sidebar-bottom">{!collapsed && <div className="plus-card"><Sparkles size={17}/><strong>Conheça o SinCo Plus</strong><p>Mais recursos para acelerar sua preparação.</p><button onClick={() => setActive('SinCo Plus')}>Explorar benefícios <ArrowUpRight size={14}/></button></div>}<button className="nav-item" onClick={() => setActive('Configurações')}><Settings size={18}/>{!collapsed && <span>Configurações</span>}</button><button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>{collapsed ? '›' : '‹'} {!collapsed && 'Recolher menu'}</button></div>
    </aside>
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Fechar navegação"/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={21}/></button><div className="breadcrumb">SinCo <span>/</span> <strong>{active}</strong></div></div><div className="top-actions"><div className="search-box"><Search size={16}/><input placeholder="Buscar no SinCo..." aria-label="Buscar no SinCo"/></div><button className="icon-btn notification" onClick={() => setNotice(!notice)} aria-label="Notificações"><Bell size={19}/><i/></button><div className="top-avatar">S</div></div></header>
      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> SUA JORNADA COMEÇA AQUI</div><h1>Seu próximo passo começa <em>agora.</em></h1><p className="welcome-sub">Um plano consistente transforma objetivos em conquistas.</p></div><button className="daily-button" onClick={() => setActive('Preparação')}><CalendarDays size={17}/> Meu plano de hoje</button></div>
        <section className="alex-banner"><div className="alex-orb"><div className="owl-face"><span className="owl-eyes">●　●</span><span className="owl-beak">◆</span><span className="owl-glasses"/></div><span className="orb-spark">✦</span></div><div className="alex-copy"><div className="alex-label"><Sparkles size={13}/> ALEX · SEU ASSISTENTE</div><h2>Vamos avançar um pouco hoje?</h2><p>Seu progresso é construído passo a passo. Alex está pronto para acompanhar sua jornada de estudos.</p><button onClick={() => setActive('SinCo Assistente')}>Conversar com Alex <ArrowUpRight size={15}/></button></div><div className="alex-decoration">SINCO<br/><b>INTELLIGENCE</b></div></section>
        <div className="section-title"><div><span className="eyebrow">SEU PAINEL</span><h2>Visão geral</h2></div><button className="text-button" onClick={() => setActive('Meu desempenho')}>Ver desempenho completo <ArrowUpRight size={15}/></button></div>
        <section className="stats-grid"><article className="stat-card"><div className="stat-top"><span>Ritmo de estudos</span><span className="stat-icon blue-bg"><Clock3 size={17}/></span></div><strong>--<small> h</small></strong><p>Tempo registrado nesta semana</p><div className="stat-foot">Aguardando seus registros</div></article><article className="stat-card"><div className="stat-top"><span>Questões resolvidas</span><span className="stat-icon violet-bg"><Target size={17}/></span></div><strong>--</strong><p>Questões nesta semana</p><div className="stat-foot">Sua evolução aparecerá aqui</div></article><article className="stat-card"><div className="stat-top"><span>Sequência de estudos</span><span className="stat-icon orange-bg"><Flame size={17}/></span></div><strong>-- <small>dias</small></strong><p>Consistência da sua rotina</p><div className="stat-foot">Comece no seu ritmo</div></article><article className="stat-card"><div className="stat-top"><span>Metas concluídas</span><span className="stat-icon green-bg"><Target size={17}/></span></div><strong>--</strong><p>Conquistas nesta semana</p><div className="stat-foot">Suas metas começam aqui</div></article></section>
        <div className="lower-grid"><section className="panel"><div className="panel-head"><div><span className="eyebrow">ACOMPANHE</span><h3>Oportunidades em destaque</h3></div><button className="text-button" onClick={() => setActive('Concursos e oportunidades')}>Ver todas <ArrowUpRight size={14}/></button></div>{opportunities.map((o,i)=><div className="opportunity" key={o.initials}><div className={`agency-mark ${i===0?'blue':'gold'}`}>{o.initials}</div><div className="op-copy"><span>{o.agency}</span><strong>{o.role}</strong><small>{o.level} · Exemplo demonstrativo</small></div><button className="status-button" onClick={() => setActive('Concursos e oportunidades')}>Detalhes <ArrowUpRight size={13}/></button></div>)}</section><section className="panel"><div className="panel-head"><div><span className="eyebrow">ORGANIZE-SE</span><h3>Agenda de estudos</h3></div><CalendarDays size={18} className="panel-muted"/></div><div className="empty-agenda"><div className="empty-icon"><CalendarDays size={20}/></div><strong>Sua agenda está esperando por você</strong><p>Organize sessões de estudo, revisões e datas importantes em um só lugar.</p><button onClick={() => setActive('Preparação')}>Montar meu plano <ArrowUpRight size={14}/></button></div></section></div>
        <footer><span>© 2026 SinCo. Todos os direitos reservados.</span><span>Uma jornada de cada vez. <b>✦</b></span></footer>
      </div>
      {notice && <div className="toast"><Bell size={16}/> Você está em uma versão inicial de demonstração. <button onClick={() => setNotice(false)}>Fechar</button></div>}
    </main>
  </div>
}
