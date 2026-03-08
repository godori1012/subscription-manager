'use client'

import { Subscription, CATEGORY_LABELS, BILLING_CYCLE_LABELS } from '@/types/subscription'

interface Props {
  subscription: Subscription
  onEdit: (s: Subscription) => void
  onDelete: (id: string) => void
  onToggle: (s: Subscription) => void
}

function getDaysUntil(dateStr: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

function formatPrice(price: number, currency: string) {
  if (currency === 'KRW') return price.toLocaleString('ko-KR') + '원'
  return `${currency} ${price.toLocaleString()}`
}

// 서비스명으로 이니셜 2글자 뽑기
function getInitials(name: string) {
  const words = name.trim().split(/\s+/)
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export default function SubscriptionCard({ subscription: s, onEdit, onDelete, onToggle }: Props) {
  const days = getDaysUntil(s.next_billing_date)
  const isUrgent = days <= 3 && days >= 0
  const isOverdue = days < 0

  const billingStatus = isOverdue
    ? { text: `${Math.abs(days)}일 연체`, cls: 'text-red-400 bg-red-500/10 border-red-500/20' }
    : days === 0
    ? { text: '오늘 결제', cls: 'text-orange-400 bg-orange-500/10 border-orange-500/20' }
    : isUrgent
    ? { text: `${days}일 후 결제`, cls: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' }
    : { text: `${days}일 후 · ${s.next_billing_date}`, cls: 'text-slate-500 bg-transparent border-transparent' }

  return (
    <div className={`group relative flex flex-col bg-white/[0.03] border rounded-2xl p-4 transition-all duration-200 hover:bg-white/[0.06] hover:shadow-xl hover:shadow-black/30 hover:-translate-y-0.5 ${
      s.is_active ? 'border-white/[0.08]' : 'border-white/[0.04] opacity-50'
    }`}>
      {/* 상단: 아이콘 + 이름 + 액션 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* 서비스 아이콘 */}
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0 relative overflow-hidden"
            style={{ backgroundColor: s.color + '22', border: `1px solid ${s.color}33` }}
          >
            <div
              className="absolute inset-0 opacity-20"
              style={{ background: `radial-gradient(circle at 30% 30%, ${s.color}, transparent 70%)` }}
            />
            <span className="relative text-sm font-bold" style={{ color: s.color }}>
              {getInitials(s.name)}
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-white text-sm leading-tight truncate">{s.name}</h3>
            <span className="text-xs text-slate-500 font-medium">{CATEGORY_LABELS[s.category]}</span>
          </div>
        </div>

        {/* 액션 버튼 - hover 시 표시 */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all duration-150 -mr-1">
          <button
            onClick={() => onToggle(s)}
            title={s.is_active ? '비활성화' : '활성화'}
            className="p-1.5 text-slate-500 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {s.is_active
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              }
            </svg>
          </button>
          <button
            onClick={() => onEdit(s)}
            className="p-1.5 text-slate-500 hover:text-violet-400 hover:bg-violet-400/10 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(s.id)}
            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* 금액 */}
      <div className="mb-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl font-bold text-white tracking-tight">
            {formatPrice(s.price, s.currency)}
          </span>
          <span className="text-slate-500 text-xs">/ {BILLING_CYCLE_LABELS[s.billing_cycle]}</span>
        </div>
      </div>

      {/* 구분선 */}
      <div className="h-px bg-white/5 mb-3" />

      {/* 결제일 */}
      <div className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border ${billingStatus.cls}`}>
        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        {billingStatus.text}
      </div>

      {/* 비활성 뱃지 */}
      {!s.is_active && (
        <div className="absolute top-3 right-3 px-2 py-0.5 bg-white/5 text-slate-500 text-xs rounded-full border border-white/10 font-medium">
          비활성
        </div>
      )}
    </div>
  )
}
