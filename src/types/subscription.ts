export type BillingCycle = 'monthly' | 'yearly' | 'weekly' | 'quarterly'
export type Category = 'streaming' | 'music' | 'software' | 'gaming' | 'cloud' | 'news' | 'fitness' | 'education' | 'other'

export interface Subscription {
  id: string
  user_id: string
  name: string
  description: string | null
  price: number
  currency: string
  billing_cycle: BillingCycle
  next_billing_date: string
  category: Category
  color: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type SubscriptionInsert = Omit<Subscription, 'id' | 'user_id' | 'created_at' | 'updated_at'>
export type SubscriptionUpdate = Partial<SubscriptionInsert>

export const CATEGORY_LABELS: Record<Category, string> = {
  streaming: '스트리밍',
  music: '음악',
  software: '소프트웨어',
  gaming: '게임',
  cloud: '클라우드',
  news: '뉴스',
  fitness: '피트니스',
  education: '교육',
  other: '기타',
}

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  weekly: '주간',
  monthly: '월간',
  quarterly: '분기',
  yearly: '연간',
}

export const BILLING_CYCLE_MONTHS: Record<BillingCycle, number> = {
  weekly: 1 / 4,
  monthly: 1,
  quarterly: 3,
  yearly: 12,
}

export const POPULAR_SERVICES = [
  { name: 'Netflix', category: 'streaming' as Category, color: '#E50914' },
  { name: 'YouTube Premium', category: 'streaming' as Category, color: '#FF0000' },
  { name: 'Spotify', category: 'music' as Category, color: '#1DB954' },
  { name: 'Apple Music', category: 'music' as Category, color: '#FC3C44' },
  { name: 'Disney+', category: 'streaming' as Category, color: '#0063E5' },
  { name: 'Tving', category: 'streaming' as Category, color: '#FF153C' },
  { name: 'Watcha', category: 'streaming' as Category, color: '#FF0558' },
  { name: 'Wavve', category: 'streaming' as Category, color: '#1A4FBA' },
  { name: 'Apple iCloud', category: 'cloud' as Category, color: '#3693F3' },
  { name: 'Google One', category: 'cloud' as Category, color: '#4285F4' },
  { name: 'ChatGPT Plus', category: 'software' as Category, color: '#10A37F' },
  { name: 'GitHub Copilot', category: 'software' as Category, color: '#24292E' },
]
