'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Subscription, SubscriptionInsert, BILLING_CYCLE_MONTHS, Category, CATEGORY_LABELS } from '@/types/subscription'
import SubscriptionCard from '@/components/SubscriptionCard'
import SubscriptionModal from '@/components/SubscriptionModal'

type FilterType = 'all' | 'active' | 'inactive'
type SortType = 'name' | 'price' | 'date'

export default function DashboardPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<Subscription | null>(null)
  const [filter, setFilter] = useState<FilterType>('all')
  const [sort, setSort] = useState<SortType>('date')
  const [categoryFilter, setCategoryFilter] = useState<Category | 'all'>('all')
  const [userName, setUserName] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const loadSubscriptions = useCallback(async () => {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('*')
      .order('next_billing_date', { ascending: true })
    if (!error && data) setSubscriptions(data)
  }, [supabase])

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUserName(user.email?.split('@')[0] ?? '사용자')
      await loadSubscriptions()
      setLoading(false)
    }
    init()
  }, [supabase, router, loadSubscriptions])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  async function handleSave(data: SubscriptionInsert) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (editTarget) {
      await supabase.from('subscriptions').update(data).eq('id', editTarget.id)
    } else {
      await supabase.from('subscriptions').insert({ ...data, user_id: user.id })
    }
    await loadSubscriptions()
    setShowModal(false)
    setEditTarget(null)
  }

  async function handleDelete(id: string) {
    await supabase.from('subscriptions').delete().eq('id', id)
    await loadSubscriptions()
    setDeleteConfirm(null)
  }

  async function handleToggle(s: Subscription) {
    await supabase.from('subscriptions').update({ is_active: !s.is_active }).eq('id', s.id)
    await loadSubscriptions()
  }

  function openEdit(s: Subscription) {
    setEditTarget(s)
    setShowModal(true)
  }

  function openAdd() {
    setEditTarget(null)
    setShowModal(true)
  }

  // 통계 계산
  const activeSubscriptions = subscriptions.filter(s => s.is_active)
  const monthlyTotal = activeSubscriptions.reduce((sum, s) => {
    return sum + s.price / BILLING_CYCLE_MONTHS[s.billing_cycle]
  }, 0)
  const yearlyTotal = monthlyTotal * 12

  const upcomingBillings = subscriptions.filter(s => {
    const days = Math.ceil((new Date(s.next_billing_date).getTime() - new Date().setHours(0,0,0,0)) / 86400000)
    return days >= 0 && days <= 7 && s.is_active
  })

  // 필터링 & 정렬
  const filtered = subscriptions
    .filter(s => {
      if (filter === 'active' && !s.is_active) return false
      if (filter === 'inactive' && s.is_active) return false
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false
      return true
    })
    .sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'price') return b.price - a.price
      return new Date(a.next_billing_date).getTime() - new Date(b.next_billing_date).getTime()
    })

  const usedCategories = [...new Set(subscriptions.map(s => s.category))]

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">불러오는 중...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* 헤더 */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <span className="font-bold text-white text-lg">SubTrack</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-slate-400 text-sm hidden sm:block">👋 {userName}</span>
            <button
              onClick={handleSignOut}
              className="text-slate-400 hover:text-white text-sm transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-800"
            >
              로그아웃
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* 통계 카드 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="월 지출"
            value={`${Math.round(monthlyTotal).toLocaleString('ko-KR')}원`}
            icon="💳"
            color="purple"
          />
          <StatCard
            label="연 지출"
            value={`${Math.round(yearlyTotal).toLocaleString('ko-KR')}원`}
            icon="📅"
            color="blue"
          />
          <StatCard
            label="활성 구독"
            value={`${activeSubscriptions.length}개`}
            icon="✅"
            color="green"
          />
          <StatCard
            label="이번 주 결제"
            value={`${upcomingBillings.length}건`}
            icon="🔔"
            color={upcomingBillings.length > 0 ? 'orange' : 'slate'}
          />
        </div>

        {/* 이번 주 결제 알림 */}
        {upcomingBillings.length > 0 && (
          <div className="mb-6 p-4 bg-orange-900/20 border border-orange-800/40 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-orange-400 font-medium text-sm">이번 주 결제 예정</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {upcomingBillings.map(s => {
                const days = Math.ceil((new Date(s.next_billing_date).getTime() - new Date().setHours(0,0,0,0)) / 86400000)
                return (
                  <span key={s.id} className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-900/30 text-orange-300 text-xs rounded-full">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                    {s.name} · {days === 0 ? '오늘' : `${days}일 후`} · {s.price.toLocaleString()}원
                  </span>
                )
              })}
            </div>
          </div>
        )}

        {/* 필터 & 정렬 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 flex-wrap">
            {(['all', 'active', 'inactive'] as FilterType[]).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${filter === f ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
              >
                {f === 'all' ? '전체' : f === 'active' ? '활성' : '비활성'}
              </button>
            ))}
            {usedCategories.length > 1 && (
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value as Category | 'all')}
                className="px-3 py-1.5 text-sm bg-slate-800 text-slate-400 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="all">모든 카테고리</option>
                {usedCategories.map(c => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sort}
              onChange={e => setSort(e.target.value as SortType)}
              className="px-3 py-1.5 text-sm bg-slate-800 text-slate-400 rounded-lg border-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="date">결제일순</option>
              <option value="price">금액순</option>
              <option value="name">이름순</option>
            </select>
            <button
              onClick={openAdd}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              추가
            </button>
          </div>
        </div>

        {/* 구독 목록 */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-slate-400 text-lg mb-2">구독 서비스가 없습니다</p>
            <p className="text-slate-500 text-sm mb-6">첫 번째 구독을 추가해보세요</p>
            <button
              onClick={openAdd}
              className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            >
              구독 추가하기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(s => (
              <SubscriptionCard
                key={s.id}
                subscription={s}
                onEdit={openEdit}
                onDelete={(id) => setDeleteConfirm(id)}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}
      </main>

      {/* 모달 */}
      {showModal && (
        <SubscriptionModal
          subscription={editTarget}
          onClose={() => { setShowModal(false); setEditTarget(null) }}
          onSave={handleSave}
        />
      )}

      {/* 삭제 확인 */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-white font-semibold mb-2">구독 삭제</h3>
            <p className="text-slate-400 text-sm mb-5">이 구독을 삭제하면 복구할 수 없습니다.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors">취소</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium">삭제</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  const colors: Record<string, string> = {
    purple: 'from-purple-900/40 to-purple-800/20 border-purple-800/40',
    blue: 'from-blue-900/40 to-blue-800/20 border-blue-800/40',
    green: 'from-green-900/40 to-green-800/20 border-green-800/40',
    orange: 'from-orange-900/40 to-orange-800/20 border-orange-800/40',
    slate: 'from-slate-800 to-slate-800/60 border-slate-700',
  }
  return (
    <div className={`bg-gradient-to-br ${colors[color] ?? colors.slate} border rounded-xl p-4`}>
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-xl font-bold text-white leading-tight">{value}</div>
      <div className="text-slate-400 text-xs mt-0.5">{label}</div>
    </div>
  )
}
