'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback` },
      })
      if (error) {
        if (error.message.toLowerCase().includes('rate limit') || error.status === 429) {
          setError('이메일 발송 한도를 초과했습니다. 잠시 후 다시 시도하거나, 관리자에게 문의하세요.')
        } else if (error.message.toLowerCase().includes('already registered') || error.message.toLowerCase().includes('user already')) {
          setError('이미 가입된 이메일입니다. 로그인을 시도해보세요.')
        } else if (error.message.toLowerCase().includes('not authorized')) {
          setError('현재 초대된 이메일만 가입할 수 있습니다. 관리자에게 초대를 요청하세요.')
        } else {
          setError(error.message)
        }
      } else if (data.session) {
        router.push('/dashboard')
      } else {
        setMessage('확인 이메일을 전송했습니다. 받은 편지함을 확인해주세요.')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          setError('이메일 인증이 완료되지 않았습니다. 받은 편지함을 확인해주세요.')
        } else {
          setError('이메일 또는 비밀번호가 올바르지 않습니다.')
        }
      } else {
        router.push('/dashboard')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0f1117] flex">
      {/* 왼쪽 - 데코 패널 (데스크탑) */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gradient-to-br from-violet-950 via-purple-900 to-[#0f1117] items-center justify-center p-12">
        {/* 배경 글로우 */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-sm">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">SubTrack</span>
          </div>

          <h2 className="text-3xl font-bold text-white leading-snug mb-4">
            구독 서비스를<br />한눈에 관리하세요
          </h2>
          <p className="text-purple-200/60 text-sm leading-relaxed mb-10">
            넷플릭스, 유튜브 프리미엄, 스포티파이 등<br />
            모든 구독을 한 곳에서 추적하고<br />
            불필요한 지출을 파악하세요.
          </p>

          {/* 피처 리스트 */}
          {[
            '월/연간 지출 자동 계산',
            '결제일 7일 전 알림',
            '카테고리별 구독 분류',
          ].map(f => (
            <div key={f} className="flex items-center gap-3 mb-3">
              <div className="w-5 h-5 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-purple-100/70 text-sm">{f}</span>
            </div>
          ))}

          {/* 샘플 구독 카드들 */}
          <div className="mt-10 space-y-2.5">
            {[
              { name: 'Netflix', price: '17,000원', color: '#E50914', cycle: '월간' },
              { name: 'Spotify', price: '10,900원', color: '#1DB954', cycle: '월간' },
              { name: 'iCloud', price: '1,100원', color: '#3693F3', cycle: '월간' },
            ].map(item => (
              <div key={item.name} className="flex items-center gap-3 px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: item.color + '22', color: item.color, border: `1px solid ${item.color}33` }}>
                  {item.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm font-medium">{item.name}</div>
                  <div className="text-slate-500 text-xs">{item.cycle}</div>
                </div>
                <div className="text-white text-sm font-semibold">{item.price}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 오른쪽 - 로그인 폼 */}
      <div className="flex-1 lg:max-w-md flex flex-col items-center justify-center px-6 py-12">
        {/* 모바일 로고 */}
        <div className="lg:hidden text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl mb-4 shadow-lg shadow-violet-500/30">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">SubTrack</h1>
          <p className="text-slate-500 text-sm mt-1">구독 서비스를 한눈에 관리하세요</p>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">{isSignUp ? '시작하기' : '다시 만나요'}</h2>
            <p className="text-slate-500 text-sm mt-1">
              {isSignUp ? '새 계정을 만들어 구독을 관리하세요' : '계정에 로그인하세요'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">이메일</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="name@example.com"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">비밀번호</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                minLength={6}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all text-sm"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}
            {message && (
              <div className="flex items-start gap-2.5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all text-sm shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30"
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    처리 중...
                  </span>
                : isSignUp ? '계정 만들기' : '로그인'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsSignUp(!isSignUp); setError(null); setMessage(null) }}
              className="text-slate-500 hover:text-slate-300 text-sm transition-colors"
            >
              {isSignUp
                ? <span>이미 계정이 있나요? <span className="text-violet-400 font-medium">로그인</span></span>
                : <span>계정이 없나요? <span className="text-violet-400 font-medium">회원가입</span></span>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
