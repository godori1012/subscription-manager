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

  function openEdit(s: Subscription) { setEditTarget(s); setShowModal(true) }
  function openAdd() { setEditTarget(null); setShowModal(true) }

  const activeSubscriptions = subscriptions.filter(s => s.is_active)
  const monthlyTotal = activeSubscriptions.reduce((sum, s) =>
    sum + s.price / BILLING_CYCLE_MONTHS[s.billing_cycle], 0)
  const yearlyTotal = monthlyTotal * 12

  const upcomingBillings = subscriptions.filter(s => {
    const days = Math.ceil((new Date(s.next_billing_date).getTime() - new Date().setHours(0,0,0,0)) / 86400000)
    return days >= 0 && days <= 7 && s.is_active
  })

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
      <div className="min-h-screen bg-[#0f1117] flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          불러오는 중...
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f1117]">
      {/* 헤더 */}
      <header className="border-b border-white/5 bg-[#0f1117]/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <span className="font-bold text-white text-lg tracking-tight">SubTrack</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
              <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-400 to-violet-500 flex items-center justify-center text-[10px] font-bold text-white">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="text-slate-300 text-sm">{userName}</span>
            </div>
            <button
              onClick={handleSignOut}
              className="text-slate-400 hover:text-white text-sm transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5 flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">로그아웃</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8">
        {/* 페이지 타이틀 */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">구독 현황</h1>
          <p className="text-slate-500 text-sm mt-1">등록된 구독 서비스를 한눈에 확인하세요</p>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="월 지출"
            value={`${Math.round(monthlyTotal).toLocaleString('ko-KR')}원`}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            }
            iconBg="bg-violet-500/15 text-violet-400"
            trend={null}
          />
          <StatCard
            label="연 지출"
            value={`${Math.round(yearlyTotal).toLocaleString('ko-KR')}원`}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
            iconBg="bg-blue-500/15 text-blue-400"
            trend={null}
          />
          <StatCard
            label="활성 구독"
            value={`${activeSubscriptions.length}개`}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
            iconBg="bg-emerald-500/15 text-emerald-400"
            trend={null}
          />
          <StatCard
            label="이번 주 결제"
            value={`${upcomingBillings.length}건`}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            }
            iconBg={upcomingBillings.length > 0 ? 'bg-orange-500/15 text-orange-400' : 'bg-slate-500/15 text-slate-400'}
            trend={null}
          />
        </div>

        {/* 이번 주 결제 알림 */}
        {upcomingBillings.length > 0 && (
          <div className="mb-6 p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
              <span className="text-orange-400 font-medium text-sm">이번 주 결제 예정</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {upcomingBillings.map(s => {
                const days = Math.ceil((new Date(s.next_billing_date).getTime() - new Date().setHours(0,0,0,0)) / 86400000)
                return (
                  <span key={s.id} className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/5 text-slate-300 text-xs rounded-lg border border-white/10">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                    <span className="font-medium">{s.name}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-orange-400">{days === 0 ? '오늘' : `${days}일 후`}</span>
                    <span className="text-slate-500">·</span>
                    <span>{s.price.toLocaleString()}원</span>
                  </span>
                )
              })}
            </div>
          </div>
        )}

        {/* 필터 & 정렬 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', 'active', 'inactive'] as FilterType[]).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-all font-medium ${
                  filter === f
                    ? 'bg-violet-600 text-white shadow-sm shadow-violet-500/30'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {f === 'all' ? '전체' : f === 'active' ? '활성' : '비활성'}
              </button>
            ))}
            {usedCategories.length > 1 && (
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value as Category | 'all')}
                className="px-3 py-1.5 text-sm bg-white/5 text-slate-400 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-violet-500"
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
              className="px-3 py-1.5 text-sm bg-white/5 text-slate-400 rounded-lg border border-white/10 focus:outline-none focus:ring-1 focus:ring-violet-500"
            >
              <option value="date">결제일순</option>
              <option value="price">금액순</option>
              <option value="name">이름순</option>
            </select>
            <button
              onClick={openAdd}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-lg transition-all shadow-sm shadow-violet-500/30 hover:shadow-violet-500/50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              추가
            </button>
          </div>
        </div>

        {/* 구독 목록 */}
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-slate-400 font-medium mb-1">구독 서비스가 없습니다</p>
            <p className="text-slate-600 text-sm mb-6">첫 번째 구독을 추가해보세요</p>
            <button
              onClick={openAdd}
              className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-all text-sm font-semibold shadow-sm shadow-violet-500/30"
            >
              구독 추가하기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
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

      {showModal && (
        <SubscriptionModal
          subscription={editTarget}
          onClose={() => { setShowModal(false); setEditTarget(null) }}
          onSave={handleSave}
        />
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-[#1a1d27] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-white font-semibold text-center mb-1">구독 삭제</h3>
            <p className="text-slate-400 text-sm text-center mb-6">이 구독을 삭제하면 복구할 수 없습니다.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-colors text-sm">취소</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors font-semibold text-sm">삭제</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label, value, icon, iconBg, trend,
}: {
  label: string
  value: string
  icon: React.ReactNode
  iconBg: string
  trend: number | null
}) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-5 hover:bg-white/[0.05] transition-colors">
      <div className={`inline-flex items-center justify-center w-9 h-9 rounded-xl mb-4 ${iconBg}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-white tracking-tight leading-none mb-1">{value}</div>
      <div className="text-slate-500 text-xs font-medium">{label}</div>
      {trend !== null && (
        <div className={`text-xs mt-2 font-medium ${trend >= 0 ? 'text-red-400' : 'text-emerald-400'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}% 전월 대비
        </div>
      )}
    </div>
  )
}
