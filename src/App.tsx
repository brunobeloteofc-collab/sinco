import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { sincoApi, SinCoApiError, type SinCoUser } from './lib/api'

const AuthDialog = lazy(() => import('./components/AuthDialog'))
const LearningDialog = lazy(() => import('./components/LearningDialog'))
const OpportunityDialog = lazy(() => import('./components/OpportunityDialog'))
const QuestionPracticeDialog = lazy(() => import('./components/QuestionPracticeDialog'))
const StudyPlannerDialog = lazy(() => import('./components/StudyPlannerDialog'))
const AssistantDialog = lazy(() => import('./components/AssistantDialog'))
const FavoritesDialog = lazy(() => import('./components/FavoritesDialog'))
const NotificationCenter = lazy(() => import('./components/NotificationCenter'))
const AdminConsoleDialog = lazy(() => import('./components/AdminConsoleDialog'))
const AlexWorldDialog = lazy(() => import('./components/AlexWorldDialog'))
const PerformanceDialog = lazy(() => import('./components/PerformanceDialog'))
const DiaryDialog = lazy(() => import('./components/DiaryDialog'))
const CommunityDialog = lazy(() => import('./components/CommunityDialog'))
const CalendarDialog = lazy(() => import('./components/CalendarDialog'))
const LibraryDialog = lazy(() => import('./components/LibraryDialog'))
const EdictReaderDialog = lazy(() => import('./components/EdictReaderDialog'))
import {
  LayoutDashboard, Search, BookOpen, GraduationCap, Library, Users,
  ChartNoAxesCombined, MessageCircle, Bell, CalendarDays, ChevronDown, WifiOff,
  Menu, X, ArrowUpRight, Clock3, Target, Flame, Sparkles, Settings,
  FileText, Bookmark, ClipboardList, Brain, Trophy, Bot, ShieldCheck,
  Plus, SlidersHorizontal, BookMarked, CircleHelp, CalendarCheck,
  Headphones, Send, Star, Compass
} from 'lucide-react'

const groups = [
  { title: 'Visão geral', items: [['Início', LayoutDashboard]] },
  { title: 'Jornada', items: [['Concursos e oportunidades', Search], ['Preparação', GraduationCap], ['Biblioteca', Library], ['Comunidade', Users]] },
  { title: 'Acompanhamento', items: [['Meu desempenho', ChartNoAxesCombined], ['Diário do concurseiro', BookOpen], ['Calendário', CalendarDays]] },
  { title: 'Inteligência', items: [['SinCo Assistente', MessageCircle], ['Mundo do Alex', Sparkles]] },
] as const

type ModuleCard = { title: string; description: string; icon: typeof Search; action: string; tag?: string }
const modules: Record<string, { eyebrow: string; title: string; description: string; cards: ModuleCard[]; quick: string[] }> = {
  'Concursos e oportunidades': {
    eyebrow: 'CENTRAL DE OPORTUNIDADES', title: 'Encontre seu próximo objetivo.',
    description: 'Explore concursos, acompanhe editais e organize oportunidades em um só lugar.',
    cards: [
      { title: 'Para você', description: 'Oportunidades compatíveis com sua formação, área e preferências.', icon: Star, action: 'Recomendações', tag: 'PERSONALIZADO' },
      { title: 'Todos os concursos', description: 'Pesquise por órgão, estado, escolaridade, banca e situação.', icon: Search, action: 'Explorar concursos' },
      { title: 'Meus acompanhamentos', description: 'Reúna concursos favoritos e acompanhe mudanças importantes.', icon: Bookmark, action: 'Ver acompanhamentos' },
      { title: 'Leitor de editais', description: 'Organize requisitos, conteúdo programático e datas a partir de um edital.', icon: FileText, action: 'Abrir leitor', tag: 'INTELIGÊNCIA IA' },
    ], quick: ['Inscrições abertas', 'Editais publicados', 'Bancas definidas', 'Retificações']
  },
  'Preparação': {
    eyebrow: 'CENTRAL DE ESTUDOS', title: 'Estude com direção e estratégia.',
    description: 'Transforme seus objetivos em uma rotina possível, adaptável e acompanhada.',
    cards: [
      { title: 'Meu plano de estudos', description: 'Monte uma rotina por disciplina, disponibilidade e data da prova.', icon: CalendarCheck, action: 'Abrir planejamento' },
      { title: 'Questões e simulados', description: 'Pratique por matéria, banca, concurso e nível de dificuldade.', icon: ClipboardList, action: 'Acessar questões' },
      { title: 'Revisão inteligente', description: 'Organize revisões e retome conteúdos no momento adequado.', icon: Brain, action: 'Começar revisão', tag: 'ADAPTATIVO' },
      { title: 'Aulas e trilhas', description: 'Aprenda por explicações, exemplos, mapas e estudos de caso.', icon: BookOpen, action: 'Explorar trilhas' },
    ], quick: ['Plano semanal', 'Resolver questões', 'Revisar conteúdos', 'Continuar de onde parei']
  },
  'Biblioteca': {
    eyebrow: 'CENTRAL DE CONHECIMENTO', title: 'Conhecimento organizado para consultar.',
    description: 'Encontre materiais oficiais, legislação, provas anteriores e produções da comunidade.',
    cards: [
      { title: 'Biblioteca oficial', description: 'Editais, legislação, provas, gabaritos e documentos públicos.', icon: ShieldCheck, action: 'Consultar acervo' },
      { title: 'Biblioteca comunitária', description: 'Resumos, mapas mentais e materiais compartilhados por estudantes.', icon: Users, action: 'Ver contribuições' },
      { title: 'Legislação', description: 'Consulte normas e referências jurídicas por assunto.', icon: BookMarked, action: 'Pesquisar legislação' },
      { title: 'Meus materiais', description: 'Organize seus arquivos e conteúdos salvos.', icon: Bookmark, action: 'Abrir coleção' },
    ], quick: ['Editais', 'Provas anteriores', 'Legislação', 'Resumos e mapas']
  },
  'Comunidade': {
    eyebrow: 'ESPAÇO COLABORATIVO', title: 'Aprender também é trocar ideias.',
    description: 'Participe de conversas, grupos de estudo e discussões por disciplina ou concurso.',
    cards: [
      { title: 'Fóruns por disciplina', description: 'Tire dúvidas e acompanhe discussões temáticas.', icon: MessageCircle, action: 'Explorar fóruns' },
      { title: 'Grupos de estudo', description: 'Organize encontros e rotinas colaborativas.', icon: Users, action: 'Encontrar grupos' },
      { title: 'Perguntas e respostas', description: 'Compartilhe dúvidas e contribua com a comunidade.', icon: CircleHelp, action: 'Ver perguntas' },
      { title: 'Materiais compartilhados', description: 'Descubra contribuições publicadas por estudantes.', icon: Library, action: 'Ver materiais' },
    ], quick: ['Minhas discussões', 'Grupos', 'Perguntas recentes', 'Regras da comunidade']
  },
  'Meu desempenho': {
    eyebrow: 'CENTRAL DE EVOLUÇÃO', title: 'Acompanhe sua evolução com clareza.',
    description: 'Visualize seus registros, resultados e metas. Seus indicadores aparecerão conforme você usar a plataforma.',
    cards: [
      { title: 'Visão de desempenho', description: 'Acompanhe sua evolução por período e disciplina.', icon: ChartNoAxesCombined, action: 'Ver indicadores' },
      { title: 'Resultados de simulados', description: 'Revise acertos, erros, tempo e pontos de atenção.', icon: ClipboardList, action: 'Ver resultados' },
      { title: 'Metas e conquistas', description: 'Defina objetivos pessoais e acompanhe cada etapa.', icon: Trophy, action: 'Acessar conquistas' },
      { title: 'Relatório de evolução', description: 'Reúna seus dados e recomendações de estudo.', icon: FileText, action: 'Gerar relatório' },
    ], quick: ['Desempenho por matéria', 'Histórico', 'Metas', 'Relatórios']
  },
  'Calendário': {
    eyebrow: 'AGENDA E PRAZOS', title: 'Cada compromisso no seu lugar.',
    description: 'Organize sessões, revisões, provas e encerramentos de inscrições em uma agenda pessoal.',
    cards: [
      { title: 'Minha agenda', description: 'Visualize seus compromissos e eventos do mês.', icon: CalendarDays, action: 'Abrir calendário' },
      { title: 'Provas e prazos', description: 'Acompanhe datas de concursos que você salvou.', icon: CalendarCheck, action: 'Ver datas' },
      { title: 'Adicionar evento', description: 'Registre uma revisão, sessão ou compromisso pessoal.', icon: Plus, action: 'Criar evento' },
    ], quick: ['Abrir calendário', 'Adicionar evento']
  },
  'Diário do concurseiro': {
    eyebrow: 'REGISTRO DE JORNADA', title: 'Sua trajetória, registrada por você.',
    description: 'Anote sessões de estudo, dificuldades, descobertas e pequenas vitórias.',
    cards: [
      { title: 'Novo registro', description: 'Registre o que estudou, por quanto tempo e como foi.', icon: Plus, action: 'Criar registro' },
      { title: 'Histórico de estudos', description: 'Consulte suas anotações e atividades anteriores.', icon: Clock3, action: 'Abrir histórico' },
      { title: 'Reflexões e metas', description: 'Registre aprendizados e defina próximos passos.', icon: Target, action: 'Registrar reflexão' },
      { title: 'Análise do Alex', description: 'Identifique padrões e oportunidades de melhoria nos seus registros.', icon: Sparkles, action: 'Analisar jornada' },
    ], quick: ['Registrar sessão', 'Ver semana', 'Minhas metas', 'Privacidade do diário']
  },
  'SinCo Assistente': {
    eyebrow: 'INTELIGÊNCIA SINCO', title: 'Converse com Alex.',
    description: 'Um espaço para tirar dúvidas, compreender conteúdos e organizar sua preparação.',
    cards: [
      { title: 'Tirar uma dúvida', description: 'Converse sobre disciplinas, conceitos e questões.', icon: MessageCircle, action: 'Iniciar conversa' },
      { title: 'Analisar um edital', description: 'Entenda requisitos, etapas e conteúdo programático.', icon: FileText, action: 'Analisar documento' },
      { title: 'Organizar meus estudos', description: 'Pense em estratégias e próximos passos com Alex.', icon: CalendarDays, action: 'Planejar comigo' },
      { title: 'Histórico de conversas', description: 'Retome conversas e assuntos anteriores.', icon: Clock3, action: 'Ver histórico' },
    ], quick: ['Direito', 'Língua Portuguesa', 'Raciocínio lógico', 'Concursos públicos']
  },
  'Mundo do Alex': {
    eyebrow: 'UM UNIVERSO SINCO', title: 'Entre no Mundo do Alex.',
    description: 'Um espaço especial para conhecer a mascote, acompanhar conquistas e personalizar sua experiência.',
    cards: [
      { title: 'Meu Alex', description: 'Conheça a identidade, expressões e personalização da mascote.', icon: Sparkles, action: 'Personalizar Alex' },
      { title: 'Loja e inventário', description: 'Explore itens visuais e acompanhe seus itens desbloqueados.', icon: Star, action: 'Abrir loja' },
      { title: 'Conquistas', description: 'Veja medalhas e marcos da sua jornada.', icon: Trophy, action: 'Ver conquistas' },
      { title: 'SinCoins', description: 'Consulte seu saldo e o histórico de recompensas.', icon: Flame, action: 'Ver carteira' },
    ], quick: ['Personalização', 'Conquistas', 'Minha carteira', 'Novidades']
  },
  'Configurações': {
    eyebrow: 'PREFERÊNCIAS', title: 'Configure seu espaço.',
    description: 'Ajuste sua experiência, acessibilidade, privacidade e notificações.',
    cards: [
      { title: 'Minha conta', description: 'Dados de perfil e preferências pessoais.', icon: Users, action: 'Editar perfil' },
      { title: 'Aparência e acessibilidade', description: 'Tema, tamanho de texto, contraste e movimento.', icon: SlidersHorizontal, action: 'Personalizar interface' },
      { title: 'Privacidade e segurança', description: 'Gerencie seus dados, consentimentos e sessões.', icon: ShieldCheck, action: 'Central de privacidade' },
      { title: 'Notificações', description: 'Escolha assuntos, canais e frequência dos avisos.', icon: Bell, action: 'Configurar alertas' },
      { title: 'Painel administrativo', description: 'Cadastre oportunidades verificadas e publique questões revisadas.', icon: ShieldCheck, action: 'Abrir área restrita', tag: 'EQUIPE' },
    ], quick: ['Perfil', 'Acessibilidade', 'Privacidade', 'Notificações']
  },
  'SinCo Plus': {
    eyebrow: 'SUA JORNADA, COM MAIS RECURSOS', title: 'Conheça o SinCo Plus.',
    description: 'Uma experiência ampliada para estudar com mais inteligência, estratégia e acompanhamento.',
    cards: [
      { title: 'Inteligência ampliada', description: 'Recursos avançados de apoio e análise de estudos.', icon: Bot, action: 'Conhecer recursos' },
      { title: 'Simulados e análises', description: 'Ferramentas para acompanhar sua preparação.', icon: ClipboardList, action: 'Ver possibilidades' },
      { title: 'Planejamento adaptativo', description: 'Organização inteligente da sua rotina.', icon: CalendarDays, action: 'Conhecer planejamento' },
      { title: 'Biblioteca de estudos', description: 'Mais formas de explorar e organizar conteúdos.', icon: Library, action: 'Explorar biblioteca' },
    ], quick: ['Recursos', 'Planos', 'Perguntas frequentes', 'Falar com suporte']
  },
}

export default function App() {
  const [active, setActive] = useState('Início')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [notice, setNotice] = useState(false)
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)
  const [query, setQuery] = useState('')
  const [selectedAction, setSelectedAction] = useState('')
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [learningMode, setLearningMode] = useState<'session'|'plan'|'diary'|null>(null)
  const [opportunitiesOpen, setOpportunitiesOpen] = useState(false)
  const [questionsOpen, setQuestionsOpen] = useState(false)
  const [plannerOpen, setPlannerOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [favoritesOpen, setFavoritesOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [alexOpen, setAlexOpen] = useState(false)
  const [performanceOpen, setPerformanceOpen] = useState(false)
  const [diaryOpen, setDiaryOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [edictReaderOpen, setEdictReaderOpen] = useState(false)
  const [communityOpen, setCommunityOpen] = useState(false)
  const [alexTab, setAlexTab] = useState<'alex'|'store'|'achievements'|'wallet'>('alex')
  const [adminPermissions, setAdminPermissions] = useState<string[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [authUser, setAuthUser] = useState<SinCoUser | null>(null)
  const [authRestoring, setAuthRestoring] = useState(true)
  const [authRestoreError, setAuthRestoreError] = useState(false)
  const [authRestoreAttempt, setAuthRestoreAttempt] = useState(0)
  const [plusLaunchDate, setPlusLaunchDate] = useState<string | null>(null)
  const [summary, setSummary] = useState<{minutesThisWeek:number;questionsThisWeek:number;correctThisWeek:number;diaryEntries:number;studyDaysThisWeek:number;achievementsEarned:number}|null>(null)
  const [featuredOpportunities, setFeaturedOpportunities] = useState<Array<{id:string;institution:string;positionTitle:string;state:string|null;educationLevel:string|null;noticeUrl:string|null;sourceUrl:string|null}>>([])
  const [sessions, setSessions] = useState<Array<{id:string;createdAt:string;userAgent:string|null;current:boolean}>>([])
  const [remotePrefsLoaded, setRemotePrefsLoaded] = useState(false)
  const [aiConsentGranted, setAiConsentGranted] = useState(false)
  const [aiConsentLoading, setAiConsentLoading] = useState(false)
  const [accountTab, setAccountTab] = useState<'profile'|'privacy'|'alerts'>('profile')
  const [profile, setProfile] = useState<any>(() => {
    try { return { displayName: 'Estudante SinCo', email: '', education: '', interests: '', region: '', ...JSON.parse(localStorage.getItem('sinco-profile') || '{}') } }
    catch { return { displayName: 'Estudante SinCo', email: '', education: '', interests: '', region: '' } }
  })
  const [privacy, setPrivacy] = useState<any>(() => {
    try { return { aiPersonalization: true, analytics: true, productEmails: false, ...JSON.parse(localStorage.getItem('sinco-privacy') || '{}') } }
    catch { return { aiPersonalization: true, analytics: true, productEmails: false } }
  })
  const [alertPrefs, setAlertPrefs] = useState<any>(() => {
    try { return { opportunities: true, studyReminders: true, community: false, frequency: 'daily', ...JSON.parse(localStorage.getItem('sinco-alerts') || '{}') } }
    catch { return { opportunities: true, studyReminders: true, community: false, frequency: 'daily' } }
  })
  const [preferences, setPreferences] = useState<any>(() => {
    const defaults = { theme: 'light', fontScale: 'normal', widgets: { rhythm: true, questions: true, streak: true, goals: true } }
    try { return { ...defaults, ...JSON.parse(localStorage.getItem('sinco-preferences') || '{}') } }
    catch { return defaults }
  })
  useEffect(() => { sincoApi.publicConfig().then(config => setPlusLaunchDate(config.sincoPlusLaunchDate)).catch(() => setPlusLaunchDate(null)) }, [])
  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', updateConnection)
    window.addEventListener('offline', updateConnection)
    return () => {
      window.removeEventListener('online', updateConnection)
      window.removeEventListener('offline', updateConnection)
    }
  }, [])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    let mounted = true
    let backListener: { remove: () => Promise<void> } | undefined
    CapacitorApp.addListener('backButton', () => {
      if (mobileOpen) { setMobileOpen(false); return }
      if (edictReaderOpen) { setEdictReaderOpen(false); return }
      if (assistantOpen) { setAssistantOpen(false); return }
      if (questionsOpen) { setQuestionsOpen(false); return }
      if (plannerOpen) { setPlannerOpen(false); return }
      if (opportunitiesOpen) { setOpportunitiesOpen(false); return }
      if (favoritesOpen) { setFavoritesOpen(false); return }
      if (notificationOpen) { setNotificationOpen(false); return }
      if (adminOpen) { setAdminOpen(false); return }
      if (alexOpen) { setAlexOpen(false); return }
      if (performanceOpen) { setPerformanceOpen(false); return }
      if (diaryOpen) { setDiaryOpen(false); return }
      if (calendarOpen) { setCalendarOpen(false); return }
      if (libraryOpen) { setLibraryOpen(false); return }
      if (communityOpen) { setCommunityOpen(false); return }
      if (learningMode) { setLearningMode(null); return }
      if (authOpen) { setAuthOpen(false); return }
      if (accountOpen) { setAccountOpen(false); return }
      if (customizeOpen) { setCustomizeOpen(false); return }
      if (notice) { setNotice(false); return }
      if (active !== 'Início') { navigate('Início'); return }
      void CapacitorApp.minimizeApp()
    }).then(listener => {
      if (mounted) backListener = listener
      else void listener.remove()
    }).catch(() => {})
    return () => {
      mounted = false
      if (backListener) void backListener.remove()
    }
  }, [active, mobileOpen, edictReaderOpen, assistantOpen, questionsOpen, plannerOpen, opportunitiesOpen, favoritesOpen, notificationOpen, adminOpen, alexOpen, performanceOpen, diaryOpen, calendarOpen, libraryOpen, communityOpen, learningMode, authOpen, accountOpen, customizeOpen, notice])
  useEffect(() => {
    let active = true
    setAuthRestoring(true)
    setAuthRestoreError(false)
    sincoApi.me().then(({ user }) => {
      if (!active) return
      setAuthUser(user)
      setProfile((p: any) => ({ ...p, displayName: user.displayName, email: user.email }))
    }).catch(error => {
      if (!active) return
      if (error instanceof SinCoApiError && error.status === 401) setAuthUser(null)
      else setAuthRestoreError(true)
    }).finally(() => { if (active) setAuthRestoring(false) })
    return () => { active = false }
  }, [authRestoreAttempt])
  useEffect(() => { if (authUser) sincoApi.dashboardSummary().then(({summary}) => setSummary(summary)).catch(() => setSummary(null)); else setSummary(null) }, [authUser?.id])
  useEffect(() => { sincoApi.opportunities({status:'applications_open'}).then(({opportunities}) => setFeaturedOpportunities(opportunities as unknown as typeof featuredOpportunities)).catch(() => setFeaturedOpportunities([])) }, [])
  useEffect(() => { if (authUser && accountOpen && accountTab === 'privacy') sincoApi.accountSessions().then(({sessions}) => setSessions(sessions)).catch(() => setSessions([])) }, [authUser?.id, accountOpen, accountTab])
  useEffect(() => {
    if (!authUser || !accountOpen || accountTab !== 'privacy') return
    let active = true
    setAiConsentLoading(true)
    sincoApi.aiConsent().then(({granted}) => { if (active) setAiConsentGranted(granted) }).catch(() => { if (active) setAiConsentGranted(false) }).finally(() => { if (active) setAiConsentLoading(false) })
    return () => { active = false }
  }, [authUser?.id, accountOpen, accountTab])
  useEffect(() => { if (!authUser) { setUnreadCount(0); return } sincoApi.notifications().then(({unreadCount}) => setUnreadCount(unreadCount)).catch(() => setUnreadCount(0)) }, [authUser?.id])
  useEffect(() => { if (!authUser) { setAdminPermissions([]); return } sincoApi.adminCapabilities().then(({permissions}) => setAdminPermissions(permissions)).catch(() => setAdminPermissions([])) }, [authUser?.id])
  useEffect(() => {
    if (!authUser) { setRemotePrefsLoaded(false); return }
    setRemotePrefsLoaded(false)
    Promise.all([sincoApi.getProfile(), sincoApi.getPreferences()]).then(([account, saved]) => {
      setProfile((p: any) => ({ ...p, displayName: account.profile.displayName, email: account.profile.email, ...(account.profile.profileData || {}) }))
      const data = saved.preferences as any
      if (data.preferences) setPreferences((p: any) => ({ ...p, ...data.preferences }))
      if (data.privacy) setPrivacy((p: any) => ({ ...p, ...data.privacy }))
      if (data.alertPrefs) setAlertPrefs((p: any) => ({ ...p, ...data.alertPrefs }))
      setRemotePrefsLoaded(true)
    }).catch(() => setRemotePrefsLoaded(true))
  }, [authUser?.id])
  useEffect(() => {
    if (!authUser || !remotePrefsLoaded) return
    const timer = window.setTimeout(() => { sincoApi.savePreferences({ preferences, privacy, alertPrefs }).catch(() => {}) }, 700)
    return () => window.clearTimeout(timer)
  }, [authUser?.id, remotePrefsLoaded, preferences, privacy, alertPrefs])
  useEffect(() => {
    localStorage.setItem('sinco-preferences', JSON.stringify(preferences))
    document.documentElement.dataset.theme = preferences.theme
    document.documentElement.dataset.font = preferences.fontScale
    localStorage.setItem('sinco-profile', JSON.stringify(profile))
    localStorage.setItem('sinco-privacy', JSON.stringify(privacy))
    localStorage.setItem('sinco-alerts', JSON.stringify(alertPrefs))
  }, [preferences, profile, privacy, alertPrefs])
  const toggleWidget = (key: string) => setPreferences((p: any) => ({ ...p, widgets: { ...p.widgets, [key]: !p.widgets[key] } }))
  const currentModule = modules[active]
  const plusLaunch = plusLaunchDate && /^\\d{4}-\\d{2}-\\d{2}$/.test(plusLaunchDate) ? new Date(plusLaunchDate + 'T00:00:00') : null
  const plusLaunchEnd = plusLaunch ? new Date(plusLaunch.getFullYear(), plusLaunch.getMonth(), plusLaunch.getDate() + 40) : null
  const plusNow = new Date()
  const plusCampaignActive = Boolean(plusLaunch && plusLaunchEnd && plusNow >= plusLaunch && plusNow < plusLaunchEnd)
  const plusRegularPricing = Boolean(plusLaunchEnd && plusNow >= plusLaunchEnd)
  const plusPrices = plusRegularPricing ? [{ current: '30,99', launch: '25,99' }, { current: '55,99', launch: '50,99' }, { current: '106,99', launch: '101,99' }] : [{ current: '25,99', launch: '25,99' }, { current: '50,99', launch: '50,99' }, { current: '101,99', launch: '101,99' }]
  const plusCampaignLabel = plusCampaignActive ? 'Oferta de lançamento ativa · 40 dias' : plusRegularPricing ? 'Valores regulares' : 'Valores de lançamento planejados'

  const filteredQuick = useMemo(() => currentModule?.quick.filter(item => item.toLowerCase().includes(query.toLowerCase())) ?? [], [currentModule, query])

  const navigate = (label: string) => { setActive(label); setMobileOpen(false); setQuery(''); setSelectedAction('') }
  const exportAccountData = async () => {
    try {
      const data = authUser ? await sincoApi.exportAccountData() : { profile, privacy, alertPrefs, preferences }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'meus-dados-sinco.json'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Não foi possível exportar seus dados.')
    }
  }

  return <div className="app-shell">
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand" aria-label="SinCo — Gestor do Concurseiro"><div className="brand-mark" aria-hidden="true"><img src="/images/alex-mascot.svg" alt="" /></div>{!collapsed && <div><strong>SinCo</strong><small>O MELHOR CONCURSO É SEMPRE O PRÓXIMO</small></div>}<button className="icon-btn mobile-close" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"><X size={18}/></button></div>
      <div className="profile-mini"><div className="avatar">{(authUser?.displayName?.[0] || 'S').toUpperCase()}</div>{!collapsed && <div className="profile-copy"><strong>Olá, {authUser?.displayName || 'estudante'}!</strong><span>Sua jornada continua.</span></div>}{!collapsed && <ChevronDown size={15}/>}</div>
      <nav>{groups.map(group => <section className="nav-group" key={group.title}>{!collapsed && <p className="nav-heading">{group.title}</p>}{group.items.map(([label, Icon]) => <button key={label} onClick={() => navigate(label)} className={`nav-item ${active === label ? 'active' : ''}`} title={collapsed ? label : undefined}><Icon size={18}/>{!collapsed && <span>{label}</span>}</button>)}</section>)}</nav>
      <div className="sidebar-bottom">{!collapsed && <div className="plus-card"><Sparkles size={17}/><strong>Conheça o SinCo Plus</strong><p>Mais recursos para aprofundar sua preparação.</p><button onClick={() => navigate('SinCo Plus')}>Explorar benefícios <ArrowUpRight size={14}/></button></div>}<button className={`nav-item ${active === 'Configurações' ? 'active' : ''}`} onClick={() => navigate('Configurações')}><Settings size={18}/>{!collapsed && <span>Configurações</span>}</button><button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>{collapsed ? '›' : '‹'} {!collapsed && 'Recolher menu'}</button></div>
    </aside>
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Fechar navegação"/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={21}/></button><div className="breadcrumb">SinCo <span>/</span> <strong>{active}</strong></div></div><div className="top-actions"><div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder={currentModule ? 'Buscar nesta área...' : 'Buscar no SinCo...'} aria-label="Buscar"/></div><button className="icon-btn notification" onClick={() => setNotificationOpen(true)} aria-label="Notificações"><Bell size={19}/>{unreadCount>0 && <span className="notification-count">{unreadCount>9? "9+" : unreadCount}</span>}</button><button className="top-avatar profile-trigger" onClick={() => { setAccountTab('profile'); setAccountOpen(true) }} aria-label="Abrir meu perfil">{(profile.displayName.trim()[0] || 'S').toUpperCase()}</button></div></header>
      {!isOnline && <div className="connection-banner" role="status" aria-live="polite"><WifiOff size={17}/><div><strong>Você está sem conexão com a internet.</strong><span>Recursos que dependem do servidor podem ficar indisponíveis. Verifique sua conexão para continuar sincronizando.</span></div></div>}
      {authRestoreError && isOnline && <div className="connection-banner auth-restore-banner" role="status" aria-live="polite"><div><strong>Não foi possível confirmar sua sessão.</strong><span>Seus dados de conta não foram carregados. Verifique a conexão com o SinCo e tente novamente.</span><button className="text-button" type="button" disabled={authRestoring} onClick={() => { setAuthRestoreError(false); setAuthRestoreAttempt(value => value + 1) }}>{authRestoring ? 'Verificando...' : 'Tentar novamente'}</button></div></div>}
      <div className="content">
        {active === 'Início' ? <>
          <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> SUA JORNADA COMEÇA AQUI</div><h1>Seu próximo passo começa <em>agora.</em></h1><p className="welcome-sub">Um plano consistente transforma objetivos em conquistas.</p></div><button className="daily-button" onClick={() => navigate('Preparação')}><CalendarDays size={17}/> Meu plano de hoje</button></div>
          <section className="alex-banner"><div className="alex-mascot-wrap"><img className="alex-mascot" src="/images/alex-mascot.svg" alt="Alex, a coruja mascote do SinCo" /></div><div className="alex-copy"><div className="alex-label"><Sparkles size={13}/> ALEX · SEU COMPANHEIRO DE JORNADA</div><h2>Olá! Vamos conquistar mais um passo?</h2><p>Sou Alex. Vou ajudar você a organizar os estudos, entender seus avanços e manter o foco — sem esquecer que cada jornada tem seu próprio ritmo.</p><button onClick={() => navigate('SinCo Assistente')}>Conversar com Alex <ArrowUpRight size={15}/></button></div><div className="alex-decoration">SINCO<br/><b>INTELLIGENCE</b></div></section>
          <div className="section-title"><div><span className="eyebrow">SEU PAINEL</span><h2>Visão geral</h2></div><div className="section-actions"><button className="text-button" onClick={() => setCustomizeOpen(true)}><SlidersHorizontal size={14}/> Personalizar painel</button><button className="text-button" onClick={() => navigate('Meu desempenho')}>Ver desempenho completo <ArrowUpRight size={15}/></button></div></div>
          <section className="stats-grid">{preferences.widgets.rhythm && <article className="stat-card"><div className="stat-top"><span>Ritmo de estudos</span><span className="stat-icon blue-bg"><Clock3 size={17}/></span></div><strong>{summary ? (summary.minutesThisWeek / 60).toFixed(1) : "--"}<small> h</small></strong><p>Tempo registrado nesta semana</p><div className="stat-foot">Aguardando seus registros</div></article>}{preferences.widgets.questions && <article className="stat-card"><div className="stat-top"><span>Questões resolvidas</span><span className="stat-icon violet-bg"><Target size={17}/></span></div><strong>{summary ? summary.questionsThisWeek : "--"}</strong><p>Questões nesta semana</p><div className="stat-foot">Sua evolução aparecerá aqui</div></article>}{preferences.widgets.streak && <article className="stat-card"><div className="stat-top"><span>Sequência de estudos</span><span className="stat-icon orange-bg"><Flame size={17}/></span></div><strong>{summary ? summary.studyDaysThisWeek : "--"} <small>dias</small></strong><p>Dias de estudo nesta semana</p><div className="stat-foot">Sua constância em construção</div></article>}{preferences.widgets.goals && <article className="stat-card"><div className="stat-top"><span>Metas concluídas</span><span className="stat-icon green-bg"><Target size={17}/></span></div><strong>{summary ? summary.achievementsEarned : "--"}</strong><p>Conquistas desbloqueadas</p><div className="stat-foot">Cada avanço conta</div></article>}</section>
          <div className="lower-grid"><section className="panel"><div className="panel-head"><div><span className="eyebrow">ACOMPANHE</span><h3>Oportunidades em destaque</h3></div><button className="text-button" onClick={() => navigate('Concursos e oportunidades')}>Ver todas <ArrowUpRight size={14}/></button></div>{featuredOpportunities.length ? featuredOpportunities.slice(0,3).map((o,i)=><div className="opportunity" key={o.id}><div className={`agency-mark ${i%2===0?'blue':'gold'}`}>{o.institution.slice(0,2).toUpperCase()}</div><div className="op-copy"><span>{o.institution}</span><strong>{o.positionTitle}</strong><small>{o.educationLevel || 'Escolaridade não informada'} · {o.state || 'Brasil'}</small></div><button className="status-button" onClick={() => navigate('Concursos e oportunidades')}>Detalhes <ArrowUpRight size={13}/></button></div>) : <div className="empty-agenda"><strong>Nenhuma inscrição aberta cadastrada.</strong><p>As oportunidades aparecerão aqui após cadastro e verificação de fonte.</p><button onClick={() => navigate('Concursos e oportunidades')}>Consultar central <ArrowUpRight size={14}/></button></div>}</section><section className="panel"><div className="panel-head"><div><span className="eyebrow">ORGANIZE-SE</span><h3>Agenda de estudos</h3></div><CalendarDays size={18} className="panel-muted"/></div><div className="empty-agenda"><div className="empty-icon"><CalendarDays size={20}/></div><strong>Sua agenda está esperando por você</strong><p>Organize sessões de estudo, revisões e datas importantes em um só lugar.</p><button onClick={() => setCalendarOpen(true)}>Abrir calendário <ArrowUpRight size={14}/></button></div></section></div>
        </> : active === 'Concursos e oportunidades' ? <OpportunityDialog onClose={() => navigate('Início')} authenticated={!!authUser} /> : currentModule ? <>
          <div className="module-heading"><div><div className="eyebrow"><span className="eyebrow-line"/>{currentModule.eyebrow}</div><h1>{currentModule.title}</h1><p>{currentModule.description}</p></div><div className="module-mark"><Compass size={25}/></div></div>
          <div className="module-toolbar"><div><span className="eyebrow">CENTRAL DA ÁREA</span><h2>O que você deseja fazer?</h2></div><span className="module-count">{currentModule.cards.length} áreas disponíveis</span></div>
          <section className="module-grid">{currentModule.cards.filter(card => (card.title !== 'Painel administrativo' || adminPermissions.length > 0) && (!query || (card.title+' '+card.description).toLowerCase().includes(query.toLowerCase()))).map((card,i)=>{const Icon=card.icon;return <button className="module-card" key={card.title} onClick={()=>{if(active==='Concursos e oportunidades' && card.title==='Leitor de editais')setEdictReaderOpen(true);else if(active==='Concursos e oportunidades' && card.title==='Meus acompanhamentos')setFavoritesOpen(true);else if(active==='Concursos e oportunidades')setOpportunitiesOpen(true);else if(active==='Preparação' && card.title==='Meu plano de estudos')setPlannerOpen(true);else if(active==='Preparação' && (card.title==='Questões e simulados'||card.title==='Revisão inteligente'))setQuestionsOpen(true);else if(active==='Preparação' && card.title==='Aulas e trilhas')setLibraryOpen(true);else if(active==='Biblioteca')setLibraryOpen(true);else if(active==='Comunidade')setCommunityOpen(true);else if(active==='Meu desempenho' && card.title==='Metas e conquistas'){setAlexTab('achievements');setAlexOpen(true)}else if(active==='Meu desempenho')setPerformanceOpen(true);else if(active==='Calendário')setCalendarOpen(true);else if(active==='Mundo do Alex'){setAlexTab(card.title==='Loja e inventário'?'store':card.title==='Conquistas'?'achievements':card.title==='SinCoins'?'wallet':'alex');setAlexOpen(true)}else if(active==='Configurações' && card.title==='Painel administrativo')setAdminOpen(true);else if(active==='Configurações' && card.title==='Aparência e acessibilidade')setCustomizeOpen(true);else if(active==='Configurações' && card.title==='Privacidade e segurança'){setAccountTab('privacy');setAccountOpen(true)}else if(active==='Configurações' && card.title==='Notificações'){setAccountTab('alerts');setAccountOpen(true)}else if(active==='Configurações' && card.title==='Minha conta'){setAccountTab('profile');setAccountOpen(true)}else if(active==='SinCo Assistente' && card.title==='Analisar um edital')setEdictReaderOpen(true);else if(active==='SinCo Assistente' && (card.title==='Tirar uma dúvida'||card.title==='Organizar meus estudos'))setAssistantOpen(true);else if(active==='Diário do concurseiro' && card.title==='Novo registro')setLearningMode('diary');else if(active==='Diário do concurseiro' && (card.title==='Histórico de estudos'||card.title==='Reflexões e metas'))setDiaryOpen(true);else if(active==='Diário do concurseiro' && card.title==='Análise do Alex')setAssistantOpen(true);else if(active==='SinCo Plus' && card.title==='Inteligência ampliada')setAssistantOpen(true);else if(active==='SinCo Plus' && card.title==='Simulados e análises')setQuestionsOpen(true);else if(active==='SinCo Plus' && card.title==='Planejamento adaptativo')setPlannerOpen(true);else if(active==='SinCo Plus' && card.title==='Biblioteca de estudos')setLibraryOpen(true);else setSelectedAction(card.title)}}><div className="module-card-top"><span className={`module-icon tone-${i%4}`}><Icon size={20}/></span>{card.tag && <span className="module-tag">{card.tag}</span>}</div><h3>{card.title}</h3><p>{card.description}</p><span className="module-action">{card.action} <ArrowUpRight size={14}/></span></button>})}</section>
          {active === 'SinCo Plus' && <section className="plus-pricing" aria-labelledby="plus-pricing-title">
            <div className="plus-pricing-heading"><div><span className="eyebrow">PLANOS DE ASSINATURA</span><h2 id="plus-pricing-title">Escolha o seu ritmo de evolução.</h2><p>Valores totais por período de acesso, sem cobrança mensal indicada.</p></div><span className="launch-badge"><Sparkles size={14}/>{plusCampaignLabel}</span></div>
            <div className="plus-plan-grid">
              {([{period:'3 MESES',name:'Trimestral',description:'Pagamento pelo período completo de três meses.'},{period:'6 MESES',name:'Semestral',description:'Pagamento pelo período completo de seis meses.'},{period:'12 MESES',name:'Anual',description:'Pagamento pelo período completo de doze meses.'}] as const).map((plan,index)=><article className={'plus-plan '+(index===2?'plus-plan-featured':'')} key={plan.name}><span className="plus-plan-period">{plan.period}</span>{index===2&&<span className="plus-best-value">MAIOR ECONOMIA</span>}<h3>{plan.name}</h3><div className="plus-price">R$ {plusPrices[index].current}</div><p>{plan.description}</p><small>{plusRegularPricing?'Preço de lançamento: R$ '+plusPrices[index].launch:'Após a oferta: R$ '+['30,99','55,99','106,99'][index]}</small><button type="button" disabled>Assinaturas em breve</button></article>)}
            </div>
            <p className="plus-pricing-note">{!plusLaunch?'A data oficial de lançamento ainda não foi definida. Os valores exibidos são os preços planejados para os primeiros 40 dias. ':plusCampaignActive?'A oferta está ativa e termina ao final do 40º dia corrido contado da data oficial de lançamento. ':'A oferta de lançamento foi encerrada após os primeiros 40 dias corridos. '}Depois da oferta, cada plano custa R$ 5,00 a mais. A contratação e a cobrança ainda não estão habilitadas.</p>
          </section>}
          <section className="quick-panel"><div><span className="eyebrow">ATALHOS</span><h3>Acesse rapidamente</h3></div><div className="quick-list">{filteredQuick.map(item=><button key={item} onClick={()=>{if(item==='Registrar sessão')setLearningMode('session');else if(active==='Concursos e oportunidades' && item==='Meus acompanhamentos')setFavoritesOpen(true);else if(active==='Concursos e oportunidades')setOpportunitiesOpen(true);else if(active==='Preparação' && item==='Plano semanal')setPlannerOpen(true);else if(active==='Biblioteca')setLibraryOpen(true);else if(active==='Calendário')setCalendarOpen(true);else if(active==='Comunidade')setCommunityOpen(true);else if(active==='Diário do concurseiro' && item==='Ver semana')setPerformanceOpen(true);else if(active==='Diário do concurseiro' && item==='Minhas metas'){setAlexTab('achievements');setAlexOpen(true)}else if(active==='Meu desempenho' && item==='Metas'){setAlexTab('achievements');setAlexOpen(true)}else if(active==='Meu desempenho')setPerformanceOpen(true);else if(active==='SinCo Assistente')setAssistantOpen(true);else if(active==='Mundo do Alex'){setAlexTab(item==='Conquistas'?'achievements':item==='Minha carteira'?'wallet':item==='Personalização'?'alex':'store');setAlexOpen(true)}else setSelectedAction(item)}}>{item}<ArrowUpRight size={13}/></button>)}{filteredQuick.length===0 && <span className="no-results">Nenhum atalho corresponde à busca.</span>}</div></section>
          {selectedAction && <div className="action-notice"><div className="action-notice-icon"><Sparkles size={18}/></div><div><strong>{selectedAction}</strong><p>Esta área está na estrutura inicial do SinCo. A próxima etapa é conectar este módulo aos seus recursos e dados.</p></div><button onClick={()=>setSelectedAction('')} aria-label="Fechar"><X size={17}/></button></div>}
        </> : <div className="module-heading"><div><div className="eyebrow">SINCO</div><h1>{active}</h1><p>Esta área está sendo preparada.</p></div></div>}
        <Suspense fallback={null}>
        {edictReaderOpen && <EdictReaderDialog onClose={() => setEdictReaderOpen(false)} authenticated={!!authUser} />}
        {libraryOpen && <LibraryDialog onClose={() => setLibraryOpen(false)} />}
        {calendarOpen && <CalendarDialog onClose={() => setCalendarOpen(false)} />}
        {communityOpen && <CommunityDialog onClose={() => setCommunityOpen(false)} authenticated={!!authUser} canModerate={adminPermissions.includes('*')||adminPermissions.includes('community.moderate')} />}
        {diaryOpen && <DiaryDialog onClose={() => setDiaryOpen(false)} />}
        {performanceOpen && <PerformanceDialog onClose={() => setPerformanceOpen(false)} />}
        {alexOpen && <AlexWorldDialog onClose={() => setAlexOpen(false)} authenticated={!!authUser} initialTab={alexTab} />}
        {adminOpen && <AdminConsoleDialog onClose={() => setAdminOpen(false)} permissions={adminPermissions} />}
        {notificationOpen && <NotificationCenter onClose={() => setNotificationOpen(false)} authenticated={!!authUser} onUnreadChange={setUnreadCount} />}
        {favoritesOpen && <FavoritesDialog onClose={() => setFavoritesOpen(false)} />}
        {assistantOpen && <AssistantDialog onClose={() => setAssistantOpen(false)} authenticated={!!authUser} />}
        {plannerOpen && <StudyPlannerDialog onClose={() => setPlannerOpen(false)} />}
        {questionsOpen && <QuestionPracticeDialog onClose={() => setQuestionsOpen(false)} authenticated={!!authUser} />}
        {opportunitiesOpen && <OpportunityDialog onClose={() => setOpportunitiesOpen(false)} authenticated={!!authUser} />}
        {learningMode && <LearningDialog mode={learningMode} onClose={() => setLearningMode(null)} onSaved={() => { if (authUser) sincoApi.dashboardSummary().then(({summary}) => setSummary(summary)).catch(() => {}) }} />}
        {authOpen && <AuthDialog onClose={() => setAuthOpen(false)} onAuthenticated={user => { setAuthRestoreError(false); setAuthUser(user); setProfile((p: any) => ({ ...p, displayName: user.displayName, email: user.email })) }} />}
        </Suspense>
        {accountOpen && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAccountOpen(false)}}><section className="preferences-modal account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
          <div className="modal-head"><div><span className="eyebrow">CENTRAL DA CONTA</span><h2 id="account-title">Minha conta</h2></div><button className="icon-btn" onClick={()=>setAccountOpen(false)} aria-label="Fechar"><X size={19}/></button></div>
          <div className="account-tabs"><button className={accountTab==='profile'?'selected':''} onClick={()=>setAccountTab('profile')}>Perfil</button><button className={accountTab==='privacy'?'selected':''} onClick={()=>setAccountTab('privacy')}>Privacidade</button><button className={accountTab==='alerts'?'selected':''} onClick={()=>setAccountTab('alerts')}>Alertas</button></div>
          {accountTab==='profile' && <div className="account-form"><p className="modal-description">{authUser ? "Conta conectada: " + authUser.email : "Você ainda está usando o SinCo sem uma conta."}</p><div className="account-auth-actions">{authUser ? <button className="secondary-action" onClick={async () => { try { await sincoApi.logout() } finally { setAuthUser(null) } }}>Sair da conta</button> : <button className="secondary-action" onClick={() => setAuthOpen(true)}>Entrar ou criar conta</button>}</div><p className="modal-description">{authUser ? "Seu perfil é sincronizado com sua conta." : "Sem uma conta, as alterações ficam salvas somente neste navegador."}</p><label>Nome de exibição<input value={profile.displayName} onChange={e=>setProfile((p:any)=>({...p,displayName:e.target.value}))} placeholder="Como devemos chamar você?"/></label><label>E-mail<input type="email" value={profile.email} onChange={e=>setProfile((p:any)=>({...p,email:e.target.value}))} placeholder="seu@email.com"/></label><label>Escolaridade<input value={profile.education} onChange={e=>setProfile((p:any)=>({...p,education:e.target.value}))} placeholder="Ex.: Ensino médio, graduação..."/></label><label>Áreas de interesse<input value={profile.interests} onChange={e=>setProfile((p:any)=>({...p,interests:e.target.value}))} placeholder="Ex.: área jurídica, administrativa..."/></label><label>Estado ou região<input value={profile.region} onChange={e=>setProfile((p:any)=>({...p,region:e.target.value}))} placeholder="Ex.: São Paulo"/></label></div>}
          {accountTab==='privacy' && <div className="account-form"><p className="modal-description">Controle suas preferências de personalização, métricas e comunicações. {authUser ? "As preferências são sincronizadas com sua conta." : "Sem conta, elas ficam neste dispositivo."}</p>{[['analytics','Métricas de uso','Permitir métricas agregadas para melhorar a plataforma.'],['productEmails','Comunicações e novidades','Receber comunicações não essenciais do SinCo.']].map(([key,label,desc])=><label className="privacy-toggle" key={key}><span><strong>{label}</strong><small>{desc}</small></span><input type="checkbox" checked={!!privacy[key]} onChange={()=>setPrivacy((p:any)=>({...p,[key]:!p[key]}))}/></label>)}{authUser ? <label className="privacy-toggle"><span><strong>Processamento de mensagens pela IA</strong><small>Autoriza o envio das mensagens e do texto de editais ao provedor de IA para gerar respostas. Você pode revogar quando quiser.</small></span><input type="checkbox" checked={aiConsentGranted} disabled={aiConsentLoading} onChange={async e=>{const next=e.target.checked;setAiConsentLoading(true);try{const result=await sincoApi.setAiConsent(next);setAiConsentGranted(result.granted)}catch(error){window.alert(error instanceof Error?error.message:'Não foi possível atualizar o consentimento.')}finally{setAiConsentLoading(false)}}}/></label> : <p className="modal-description">Entre na sua conta para gerenciar o consentimento de processamento por IA.</p>}{authUser && <div className="session-list"><h3>Sessões ativas</h3>{sessions.map(session=><div className="session-row" key={session.id}><span><strong>{session.current?"Este dispositivo":"Outra sessão"}</strong><small>{session.userAgent || "Navegador não identificado"} · {new Date(session.createdAt).toLocaleString("pt-BR")}</small></span>{!session.current && <button className="secondary-action" onClick={async ()=>{await sincoApi.revokeSession(session.id);setSessions(items=>items.filter(item=>item.id!==session.id))}}>Encerrar</button>}</div>)}</div>}<button className="secondary-action" onClick={exportAccountData}>Exportar meus dados</button>{authUser && <button className="secondary-action danger-action" onClick={async ()=>{if(window.confirm("Deseja registrar uma solicitação de exclusão da conta? A solicitação será analisada e não apagará seus dados imediatamente.")){try{const result=await sincoApi.requestAccountDeletion();window.alert("Solicitação registrada: "+result.request.id)}catch(error){window.alert(error instanceof Error?error.message:"Não foi possível solicitar a exclusão.")}}}}>Solicitar exclusão da conta</button>}</div>}
          {accountTab==='alerts' && <div className="account-form"><p className="modal-description">Escolha quais lembretes deseja visualizar. {authUser ? "Suas preferências são sincronizadas com a conta." : "Sem conta, ficam salvas neste dispositivo."}</p>{[['opportunities','Oportunidades e concursos'],['studyReminders','Lembretes de estudo'],['community','Atividades da comunidade']].map(([key,label])=><label className="privacy-toggle" key={key}><span><strong>{label}</strong></span><input type="checkbox" checked={!!alertPrefs[key]} onChange={()=>setAlertPrefs((p:any)=>({...p,[key]:!p[key]}))}/></label>)}<label className="select-label">Frequência<select value={alertPrefs.frequency} onChange={e=>setAlertPrefs((p:any)=>({...p,frequency:e.target.value}))}><option value="immediate">Imediata</option><option value="daily">Resumo diário</option><option value="weekly">Resumo semanal</option></select></label></div>}
          <div className="modal-actions"><button className="primary-action" onClick={async ()=>{if(authUser && accountTab==='profile'){try{const result=await sincoApi.updateProfile({displayName:profile.displayName,education:profile.education,interests:profile.interests,region:profile.region});setProfile((p:any)=>({...p,...(result.profile.profileData||{}),displayName:result.profile.displayName,email:result.profile.email}))}catch(error){setSelectedAction(error instanceof Error?error.message:'Não foi possível salvar o perfil.')}}setAccountOpen(false)}}>Salvar e fechar</button></div></section></div>}
        {customizeOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setCustomizeOpen(false) }}><section className="preferences-modal" role="dialog" aria-modal="true" aria-labelledby="preferences-title"><div className="modal-head"><div><span className="eyebrow">SEU ESPAÇO, SUAS REGRAS</span><h2 id="preferences-title">Personalizar painel</h2></div><button className="icon-btn" onClick={() => setCustomizeOpen(false)} aria-label="Fechar"><X size={19}/></button></div><p className="modal-description">Escolha os indicadores e a aparência do SinCo. Suas preferências ficam salvas neste dispositivo.</p><h3>Indicadores do painel</h3><div className="preference-list">{[['rhythm','Ritmo de estudos'],['questions','Questões resolvidas'],['streak','Sequência de estudos'],['goals','Metas concluídas']].map(([key,label])=><label className="preference-row" key={key}><span>{label}</span><input type="checkbox" checked={!!preferences.widgets[key]} onChange={()=>toggleWidget(key)}/></label>)}</div><h3>Aparência</h3><div className="preference-options"><button className={preferences.theme==='light'?'chosen':''} onClick={()=>setPreferences((p:any)=>({...p,theme:'light'}))}>☀ Claro</button><button className={preferences.theme==='dark'?'chosen':''} onClick={()=>setPreferences((p:any)=>({...p,theme:'dark'}))}>☾ Escuro</button></div><div className="preference-row font-row"><span>Tamanho do texto</span><select value={preferences.fontScale} onChange={e=>setPreferences((p:any)=>({...p,fontScale:e.target.value}))}><option value="normal">Normal</option><option value="large">Grande</option><option value="larger">Muito grande</option></select></div><div className="modal-actions"><button className="primary-action" onClick={()=>setCustomizeOpen(false)}>Concluir</button></div></section></div>}
      <nav className="mobile-tabbar" aria-label="Navegação principal">
        <button className={active === 'Início' ? 'active' : ''} onClick={() => navigate('Início')} aria-current={active === 'Início' ? 'page' : undefined}><LayoutDashboard size={19}/><span>Início</span></button>
        <button className={active === 'Concursos e oportunidades' ? 'active' : ''} onClick={() => navigate('Concursos e oportunidades')} aria-current={active === 'Concursos e oportunidades' ? 'page' : undefined}><Search size={19}/><span>Concursos</span></button>
        <button className={active === 'Preparação' ? 'active' : ''} onClick={() => navigate('Preparação')} aria-current={active === 'Preparação' ? 'page' : undefined}><GraduationCap size={19}/><span>Estudar</span></button>
        <button className={active === 'Meu desempenho' ? 'active' : ''} onClick={() => navigate('Meu desempenho')} aria-current={active === 'Meu desempenho' ? 'page' : undefined}><ChartNoAxesCombined size={19}/><span>Desempenho</span></button>
        <button onClick={() => { setAlexTab('alex'); setAlexOpen(true) }}><img className="mobile-alex-icon" src="/images/alex-mascot.svg" alt="" /><span>Alex</span></button>
      </nav>
      <footer><span>© 2026 SinCo. Todos os direitos reservados.</span><span>Uma jornada de cada vez. <b>✦</b></span></footer>
      </div>
      {notice && <div className="toast"><Bell size={16}/> Você está em uma versão inicial de demonstração. <button onClick={() => setNotice(false)}>Fechar</button></div>}
    </main>
  </div>
}
