const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:4000/api')).replace(/\/$/, '')
export type SinCoUser = { id: string; email: string; displayName: string; createdAt: string }
export class SinCoApiError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'SinCoApiError'
    this.status = status
  }
}
export type Opportunity = { id: string; status: string; positionTitle: string; institution: string; state: string | null; municipality: string | null; educationLevel: string | null; applicationsEndAt: string | null; verifiedAt: string | null; noticeUrl: string | null; sourceUrl: string | null }

export type SinCoProfile = SinCoUser & { profileData: { education?: string; interests?: string; region?: string } }
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method || 'GET').toUpperCase()
  const safeToRetry = method === 'GET' || method === 'HEAD'
  const maxAttempts = safeToRetry ? 3 : 1
  let response: Response | undefined
  let lastError: unknown

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      response = await fetch(`${API_URL}${path}`, {
        ...init, credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...init.headers },
      })
      if (safeToRetry && [502, 503, 504].includes(response.status) && attempt < maxAttempts) {
        await new Promise(resolve => window.setTimeout(resolve, 300 * attempt))
        continue
      }
      break
    } catch (error) {
      response = undefined
      lastError = error
      if (!safeToRetry || attempt === maxAttempts || (error instanceof DOMException && error.name === 'AbortError')) throw error
      await new Promise(resolve => window.setTimeout(resolve, 300 * attempt))
    }
  }

  if (!response) throw lastError instanceof Error ? lastError : new Error('Não foi possível conectar ao SinCo. Verifique sua internet e tente novamente.')
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new SinCoApiError(payload.error || 'Não foi possível concluir a solicitação.', response.status)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
export const sincoApi = {
  publicConfig: () => request<{ registrationEnabled: boolean; betaInvitesEnabled: boolean; adminBootstrapEnabled: boolean; sincoPlusLaunchDate: string | null }>('/config'),
  aiConsent: () => request<{ granted: boolean }>('/account/consents/ai'),
  setAiConsent: (granted: boolean) => request<{ granted: boolean }>('/account/consents/ai', { method: 'PUT', body: JSON.stringify({ granted }) }),
  register: (data: { email: string; password: string; displayName: string; acceptedTerms: true; betaInviteToken?: string }) =>
    request<{ user?: SinCoUser; verificationRequired?: boolean; message?: string }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  requestAdminBootstrap: (email: string) => request<{ message: string }>('/admin/bootstrap/request', { method: 'POST', body: JSON.stringify({ email }) }),
  completeAdminBootstrap: (data: { token: string; displayName: string; password: string }) => request<{ user: SinCoUser }>('/admin/bootstrap/complete', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ user: SinCoUser }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  resendVerification: (email: string) => request<{ message: string }>('/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyEmail: (token: string) => request<{ user: SinCoUser }>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
  requestPasswordReset: (email: string) => request<{ message: string }>('/auth/request-password-reset', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token: string, password: string) => request<{ message: string }>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
  me: () => request<{ user: SinCoUser }>('/auth/me'),
  assistantChat: (messages: Array<{ role: 'user'|'assistant'; content: string }>) => request<{ answer: string; model: string }>('/assistant/chat', { method: 'POST', body: JSON.stringify({ messages }) }),
  analyzeEdict: (data:{filename:string;pageCount:number;text:string}) => request<{analysis:string;model:string;pageCount:number;filename:string}>('/assistant/analyze-edital',{method:'POST',body:JSON.stringify(data)}),
  adminCapabilities: () => request<{ isAdmin: boolean; permissions: string[] }>('/admin/capabilities'),
  createBetaInvite: (email: string) => request<{ invite: { id: string; email: string; expiresAt: string; inviteUrl: string } }>('/admin/beta-invites', { method: 'POST', body: JSON.stringify({ email }) }),
  adminSources: () => request<{ sources: Array<{ sourceKey: string; institution: string; sourceUrl: string; sourceType: string }> }>('/admin/sources'),
  adminOpportunities: () => request<{ opportunities: Array<Record<string, unknown>> }>('/admin/opportunities'),
  adminOpportunityDiscoveries: () => request<{discoveries:Array<{id:string;title:string;sourceUrl:string;snippet:string|null;discoveredAt:string;lastSeenAt:string;sourceInstitution:string;sourceKey:string}>}>('/admin/opportunity-discoveries'),
  reviewOpportunityDiscovery: (id:string,status:'approved'|'rejected') => request<{discovery:Record<string,unknown>}>(`/admin/opportunity-discoveries/${id}`,{method:'PATCH',body:JSON.stringify({status})}),
  createAdminOpportunity: (data: Record<string, unknown>) => request<{ opportunity: Record<string, unknown> }>('/admin/opportunities', { method: 'POST', body: JSON.stringify(data) }),
  updateAdminOpportunity: (id: string, data: Record<string, unknown>) => request<{ opportunity: Record<string, unknown> }>(`/admin/opportunities/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  createAdminQuestion: (data: Record<string, unknown>) => request<{ question: Record<string, unknown> }>('/admin/questions', { method: 'POST', body: JSON.stringify(data) }),
  accountSessions: () => request<{ sessions: Array<{ id: string; createdAt: string; expiresAt: string; lastSeenAt: string | null; userAgent: string | null; current: boolean }> }>('/account/sessions'),
  revokeSession: (sessionId: string) => request<void>(`/account/sessions/${sessionId}`, { method: 'DELETE' }),
  getProfile: () => request<{ profile: SinCoProfile }>('/account/profile'),
  updateProfile: (data: { displayName?: string; education?: string; interests?: string; region?: string }) => request<{ profile: SinCoProfile }>('/account/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  getPreferences: () => request<{ preferences: Record<string, unknown> }>('/account/preferences'),
  savePreferences: (preferences: Record<string, unknown>) => request<{ preferences: Record<string, unknown> }>('/account/preferences', { method: 'PUT', body: JSON.stringify(preferences) }),
  exportAccountData: () => request<Record<string, unknown>>('/account/export'),
  requestAccountDeletion: () => request<{ request: { id: string; status: string; requestedAt: string } }>('/account/deletion-request', { method: 'POST', body: JSON.stringify({ confirm: true }) }),
  subjects: () => request<{ subjects: Array<{ id: string; name: string; category: string | null }> }>('/subjects'),
  applications: () => request<{applications:Array<Record<string,any>>}>('/applications'),
  activateApplication: (opportunityId:string) => request<{application:{id:string;opportunityId:string;alreadyTracked:boolean;checklist:Array<Record<string,any>>;calendarDatesAdded:number};notice:string}>(`/opportunities/${opportunityId}/apply`,{method:'POST',body:JSON.stringify({})}),
  updateApplicationCandidate: (applicationId:string,data:{candidateRegistrationNumber?:string|null;candidateName?:string|null}) => request<{application:Record<string,any>}>(`/applications/${applicationId}/candidate`,{method:'PATCH',body:JSON.stringify(data)}),
  updateApplicationChecklist: (itemId:string,completed:boolean) => request<{item:Record<string,any>}>(`/applications/checklist/${itemId}`,{method:'PATCH',body:JSON.stringify({completed})}),
  opportunities: (filters: { status?: string; state?: string; q?: string } = {}) => { const params = new URLSearchParams(); Object.entries(filters).forEach(([key,value]) => { if (value) params.set(key,value) }); return request<{ opportunities: Opportunity[] }>(`/opportunities?${params.toString()}`) },
  opportunity: (id: string) => request<{ opportunity: Record<string, unknown> }>(`/opportunities/${id}`),
  favoriteOpportunities: () => request<{ favorites: Array<Record<string, unknown>> }>('/opportunities/favorites'),
  addOpportunityFavorite: (id: string) => request<void>(`/opportunities/${id}/favorite`, { method: 'POST' }),
  removeOpportunityFavorite: (id: string) => request<void>(`/opportunities/${id}/favorite`, { method: 'DELETE' }),
  communityPosts: (filters: { subjectId?: string; groupId?: string } = {}) => { const params = new URLSearchParams(); if(filters.subjectId)params.set('subjectId',filters.subjectId);if(filters.groupId)params.set('groupId',filters.groupId);return request<{ posts: Array<{ id: string; title: string; body: string; subjectId: string | null; subjectName: string | null; groupId: string | null; createdAt: string; isMine: boolean; authorName: string }> }>(`/community/posts?${params.toString()}`) },
  libraryResources: (filters:{category?:string;subjectId?:string;q?:string}={}) => {const params=new URLSearchParams();Object.entries(filters).forEach(([key,value])=>{if(value)params.set(key,value)});return request<{resources:Array<{id:string;title:string;description:string|null;category:string;resourceType:string;subjectId:string|null;subjectName:string|null;resourceUrl:string;licenseNote:string;sourceInstitution:string;sourceUrl:string}>}>(`/library/resources?${params.toString()}`)},
  createLibraryResource: (data:Record<string,unknown>) => request<{resource:Record<string,unknown>}>('/admin/library/resources',{method:'POST',body:JSON.stringify(data)}),
  communityGroups: () => request<{ groups: Array<{ id:string; name:string; description:string|null; visibility:'private'|'public'; inviteCode:string|null; isOwner:boolean; isMember:boolean; ownerName:string; memberCount:number }> }>('/community/groups'),
  createCommunityGroup: (data: { name:string; description?:string; visibility:'private'|'public' }) => request<{ group: Record<string,unknown> }>('/community/groups', { method:'POST', body:JSON.stringify(data) }),
  joinCommunityGroup: (id:string) => request<void>(`/community/groups/${id}/join`, { method:'POST' }),
  joinCommunityGroupByCode: (inviteCode:string) => request<{ joined:boolean }>('/community/groups/join-by-code', { method:'POST', body:JSON.stringify({inviteCode}) }),
  leaveCommunityGroup: (id:string) => request<void>(`/community/groups/${id}/leave`, { method:'DELETE' }),
  createCommunityPost: (data: { title: string; body: string; subjectId?: string; groupId?: string }) => request<{ post: Record<string, unknown> }>('/community/posts', { method: 'POST', body: JSON.stringify(data) }),
  reportCommunityPost: (id: string, data: { reason: 'spam'|'harassment'|'misinformation'|'copyright'|'other'; details?: string }) => request<{ report: Record<string, unknown> }>(`/community/posts/${id}/report`, { method: 'POST', body: JSON.stringify(data) }),
  moderateCommunityPost: (id: string, status: 'published'|'hidden'|'removed') => request<{ post: Record<string, unknown> }>(`/admin/community/posts/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  communityReports: () => request<{ reports: Array<Record<string, unknown>> }>('/admin/community/reports'),
  reviewCommunityReport: (id: string, status: 'reviewing'|'resolved'|'dismissed') => request<{ report: Record<string, unknown> }>(`/admin/community/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  gamificationSummary: () => request<{ balance: number; achievements: Array<Record<string, unknown>>; ledger: Array<Record<string, unknown>> }>('/gamification/summary'),
  alexProfile: () => request<{ profile: { appearance: Record<string, unknown>; equippedItems: string[]; updatedAt: string } }>('/alex/profile'),
  saveAlexProfile: (data: { appearance?: Record<string, unknown>; equippedItems?: string[] }) => request<{ profile: { appearance: Record<string, unknown>; equippedItems: string[]; updatedAt: string } }>('/alex/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  alexStore: () => request<{ items: Array<{ id: string; itemKey: string; name: string; description: string | null; category: string; unlockCost: number; unlocked: boolean }> }>('/alex/store'),
  unlockAlexItem: (itemId: string) => request<{ unlocked: boolean; item: string; balance: number }>(`/alex/store/${itemId}/unlock`, { method: 'POST' }),
  notifications: (unread = false) => request<{ notifications: Array<{ id: string; category: string; title: string; body: string; targetUrl: string | null; readAt: string | null; createdAt: string }>; unreadCount: number }>(`/notifications${unread ? '?unread=true' : ''}`),
  markNotificationRead: (id: string) => request<void>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () => request<void>('/notifications/read-all', { method: 'POST' }),
  calendar: (from?:string,to?:string) => { const params=new URLSearchParams();if(from)params.set('from',from);if(to)params.set('to',to);return request<{events:Array<{id:string;title:string;description:string|null;eventType:string;startsAt:string;endsAt:string|null;allDay:boolean;source:string;sourceId?:string}>}>(`/calendar?${params.toString()}`) },
  createCalendarEvent: (data:{title:string;description?:string;eventType:'personal'|'exam'|'deadline'|'revision'|'study';startsAt:string;endsAt?:string;allDay?:boolean}) => request<{event:Record<string,unknown>}>('/calendar/events',{method:'POST',body:JSON.stringify(data)}),
  updateCalendarEvent: (id:string,data:Record<string,unknown>) => request<{event:Record<string,unknown>}>(`/calendar/events/${id}`,{method:'PATCH',body:JSON.stringify(data)}),
  deleteCalendarEvent: (id:string) => request<void>(`/calendar/events/${id}`,{method:'DELETE'}),
  performance: () => request<{ totals: { totalMinutes: number; totalSessions: number; totalQuestions: number; correctQuestions: number; diaryEntries: number }; daily: Array<{ day: string; minutes: number }>; subjects: Array<{ subject: string; minutes: number }>; questionSubjects: Array<{ subject: string; questions: number; correct: number }>; recent: Array<{ title: string; durationMinutes: number; studiedAt: string }> }>('/performance'),
  dashboardSummary: () => request<{ summary: { minutesThisWeek: number; questionsThisWeek: number; correctThisWeek: number; diaryEntries: number; studyDaysThisWeek: number; achievementsEarned: number } }>('/dashboard/summary'),
  studyPlans: () => request<{ plans: Array<Record<string, unknown>> }>('/study/plans'),
  studyPlanProgress: (planId: string) => request<{ progress: { minutesThisWeek: number; sessionsThisWeek: number } }>(`/study/plans/${planId}/progress`),
  createStudyPlan: (data: { title: string; targetExam?: string; targetDate?: string; weeklyMinutes?: number }) => request<{ plan: Record<string, unknown> }>('/study/plans', { method: 'POST', body: JSON.stringify(data) }),
  deleteStudyPlan: (planId: string) => request<void>(`/study/plans/${planId}`,{method:'DELETE'}),
  studyPlanItems: (planId: string) => request<{ items: Array<Record<string, unknown>> }>(`/study/plans/${planId}/items`),
  addStudyPlanItem: (planId: string, data: { title: string; subjectId?: string; weekday?: number; durationMinutes: number; position?: number }) => request<{ item: Record<string, unknown> }>(`/study/plans/${planId}/items`, { method: 'POST', body: JSON.stringify(data) }),
  removeStudyPlanItem: (planId: string, itemId: string) => request<void>(`/study/plans/${planId}/items/${itemId}`, { method: 'DELETE' }),
  studySessions: (planId?: string) => request<{ sessions: Array<{ id: string; title: string; notes: string | null; durationMinutes: number; studiedAt: string; subjectId: string | null; planId: string | null }> }>(`/study/sessions${planId ? '?planId=' + encodeURIComponent(planId) : ''}`),
  createStudySession: (data: { title: string; notes?: string; durationMinutes: number; subjectId?: string; planId?: string; studiedAt?: string }) => request<{ session: { id: string; title: string; durationMinutes: number; studiedAt: string } }>('/study/sessions', { method: 'POST', body: JSON.stringify(data) }),
  diaryEntries: () => request<{ entries: Array<{ id: string; title: string; body: string | null; mood: string | null; createdAt: string }> }>('/diary'),
  questions: (subjectId?: string, limit = 20, origin?: 'official'|'generated') => request<{ questions: Array<{ id: string; subjectId: string | null; origin: 'official'|'generated'; institution: string | null; examBoard: string | null; examYear: number | null; statement: string; alternatives: unknown[]; sourceUrl: string | null }> }>(`/questions?limit=${limit}${subjectId ? '&subjectId=' + encodeURIComponent(subjectId) : ''}${origin ? '&origin=' + origin : ''}`),
  submitQuestionAttempt: (questionId: string, data: { selectedAnswer: string; elapsedSeconds: number }) => request<{ isCorrect: boolean; explanation: string | null }>(`/questions/${questionId}/attempt`, { method: 'POST', body: JSON.stringify(data) }),
  createDiaryEntry: (data: { title: string; body?: string; mood?: 'motivated'|'focused'|'tired'|'anxious'|'neutral' }) => request<{ entry: { id: string; title: string; body: string | null; createdAt: string } }>('/diary', { method: 'POST', body: JSON.stringify(data) }),
  updateDiaryEntry: (id: string, data: { title?: string; body?: string; mood?: 'motivated'|'focused'|'tired'|'anxious'|'neutral'|null }) => request<{ entry: { id: string; title: string; body: string | null; mood: string | null; createdAt: string; updatedAt: string } }>(`/diary/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteDiaryEntry: (id: string) => request<void>(`/diary/${id}`, { method: 'DELETE' }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
}
