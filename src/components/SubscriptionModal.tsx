'use client'

import { useState, useEffect } from 'react'
import { Subscription, SubscriptionInsert, CATEGORY_LABELS, BILLING_CYCLE_LABELS, POPULAR_SERVICES, Category, BillingCycle } from '@/types/subscription'

interface Props {
  subscription?: Subscription | null
  onClose: () => void
  onSave: (data: SubscriptionInsert) => Promise<void>
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#06b6d4', '#E50914', '#1DB954']

export default function SubscriptionModal({ subscription, onClose, onSave }: Props) {
  const [form, setForm] = useState<SubscriptionInsert>({
    name: '',
    description: '',
    price: 0,
    currency: 'KRW',
    billing_cycle: 'monthly',
    next_billing_date: new Date().toISOString().split('T')[0],
    category: 'other',
    color: '#6366f1',
    is_active: true,
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (subscription) {
      setForm({
        name: subscription.name,
        description: subscription.description ?? '',
        price: subscription.price,
        currency: subscription.currency,
        billing_cycle: subscription.billing_cycle,
        next_billing_date: subscription.next_billing_date,
        category: subscription.category,
        color: subscription.color,
        is_active: subscription.is_active,
      })
    }
  }, [subscription])

  function applyPreset(service: typeof POPULAR_SERVICES[0]) {
    setForm(f => ({ ...f, name: service.name, category: service.category, color: service.color }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await onSave(form)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              {subscription ? '구독 수정' : '구독 추가'}
            </h2>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 빠른 선택 */}
          {!subscription && (
            <div className="mb-5">
              <p className="text-sm text-slate-400 mb-2">인기 서비스</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SERVICES.slice(0, 8).map(s => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => applyPreset(s)}
                    className="px-3 py-1 text-xs rounded-full border border-slate-600 text-slate-300 hover:border-purple-500 hover:text-purple-400 transition-colors"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 색상 + 이름 */}
            <div className="flex gap-3">
              <div className="flex-shrink-0">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">색상</label>
                <div className="flex flex-wrap gap-1.5 w-32">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, color: c }))}
                      className={`w-6 h-6 rounded-full transition-transform ${form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110' : ''}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">서비스명 *</label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Netflix"
                  className="w-full px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* 카테고리 */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">카테고리</label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value as Category }))}
                className="w-full px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>

            {/* 금액 + 주기 */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">금액 *</label>
                <div className="relative">
                  <input
                    required
                    type="number"
                    min="0"
                    step="100"
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2.5 pr-12 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">원</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">결제 주기</label>
                <select
                  value={form.billing_cycle}
                  onChange={e => setForm(f => ({ ...f, billing_cycle: e.target.value as BillingCycle }))}
                  className="w-full px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {Object.entries(BILLING_CYCLE_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 다음 결제일 */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">다음 결제일 *</label>
              <input
                required
                type="date"
                value={form.next_billing_date}
                onChange={e => setForm(f => ({ ...f, next_billing_date: e.target.value }))}
                className="w-full px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 [color-scheme:dark]"
              />
            </div>

            {/* 메모 */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">메모</label>
              <input
                value={form.description ?? ''}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="선택사항"
                className="w-full px-3 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* 활성화 */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
                className={`relative w-10 h-5 rounded-full transition-colors ${form.is_active ? 'bg-purple-600' : 'bg-slate-600'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
              <span className="text-sm text-slate-300">구독 활성화</span>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white font-semibold rounded-lg transition-colors"
              >
                {loading ? '저장 중...' : '저장'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
