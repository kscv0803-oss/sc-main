'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import LoginModal from '@/components/LoginModal'
import { getSupabase } from '@/lib/supabase'

type AuthStatus = 'loading' | 'out' | 'in'

interface AuthValue {
  status: AuthStatus
  email: string | null
  supabase: SupabaseClient | null
  openLogin: () => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function useAuth(): AuthValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}

// 로그인 상태를 한 곳에서 들고 있다가 프로필 버튼과 요약 위젯이 함께 쓴다.
// 세션은 Supabase 가 쿠키에 저장하므로 새로고침/재방문해도 로그인이 유지된다.
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [email, setEmail] = useState<string | null>(null)
  const [loginOpen, setLoginOpen] = useState(false)
  const supabase = useMemo(() => getSupabase(), [])

  useEffect(() => {
    if (!supabase) {
      queueMicrotask(() => setStatus('out'))
      return
    }
    // 구독하자마자 현재 세션으로 INITIAL_SESSION 이벤트가 한 번 온다.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus(session ? 'in' : 'out')
      setEmail(session?.user.email ?? null)
      if (session) setLoginOpen(false)
    })
    return () => data.subscription.unsubscribe()
  }, [supabase])

  const openLogin = useCallback(() => setLoginOpen(true), [])
  const signOut = useCallback(async () => {
    // scope 'local': 이 기기의 SC 포털 로그인만 해제한다. 기본값(global)을 쓰면 같은 계정을 쓰는
    // 가계부·노트의 로그인까지 모두 풀리고, 서버에 연결이 안 될 때는 로그아웃이 실패하기도 한다.
    await supabase?.auth.signOut({ scope: 'local' })
  }, [supabase])

  const value = useMemo(
    () => ({ status, email, supabase, openLogin, signOut }),
    [status, email, supabase, openLogin, signOut],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
      {loginOpen && supabase && <LoginModal supabase={supabase} onClose={() => setLoginOpen(false)} />}
    </AuthContext.Provider>
  )
}
