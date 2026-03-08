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
  if (currency === 'KRW') return `${price.toLocaleString('ko-KR')}원`
  return `${currency} ${price.toLocaleString()}`
}

export default function SubscriptionCard({ subscription: s, onEdit, onDelete, onToggle }: Props) {
  const days = getDaysUntil(s.next_billing_date)
  const isUrgent = days <= 3 && days >= 0
  const isOverdue = days < 0

  return (
    <div className={`group relative bg-slate-800/60 border rounded-xl p-4 transition-all hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 ${s.is_active ? 'border-slate-700 hover:border-slate-600' : 'border-slate-700/40 opacity-60'}`}>
      {/* 상단: 아이콘 + 이름 + 메뉴 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0"
            style={{ backgroundColor: s.color }}
          >
            {s.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-white text-sm leading-tight">{s.name}</h3>
            <span className="text-xs text-slate-400">{CATEGORY_LABELS[s.category]}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onToggle(s)}
            className="p-1.5 text-slate-400 hover:text-yellow-400 transition-colors rounded-lg hover:bg-slate-700"
            title={s.is_active ? '비활성화' : '활성화'}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.is_active ? "M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" : "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z"} />
            </svg>
          </button>
          <button
            onClick={() => onEdit(s)}
            className="p-1.5 text-slate-400 hover:text-purple-400 transition-colors rounded-lg hover:bg-slate-700"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(s.id)}
            className="p-1.5 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-slate-700"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* 금액 */}
      <div className="mb-3">
        <span className="text-xl font-bold text-white">{formatPrice(s.price, s.currency)}</span>
        <span className="text-slate-400 text-sm ml-1">/ {BILLING_CYCLE_LABELS[s.billing_cycle]}</span>
      </div>

      {/* 다음 결제일 */}
      <div className={`flex items-center gap-1.5 text-xs rounded-lg px-2.5 py-1.5 ${
        isOverdue ? 'bg-red-900/30 text-red-400 border border-red-800' :
        isUrgent ? 'bg-orange-900/30 text-orange-400 border border-orange-800' :
        'bg-slate-700/50 text-slate-400'
      }`}>
        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        {isOverdue
          ? `${Math.abs(days)}일 연체`
          : days === 0
          ? '오늘 결제'
          : `${days}일 후 결제 · ${s.next_billing_date}`
        }
      </div>

      {!s.is_active && (
        <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-slate-700 text-slate-400 text-xs rounded">
          비활성
        </div>
      )}
    </div>
  )
}
