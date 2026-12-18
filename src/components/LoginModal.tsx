'use client'

import { useEffect, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { toKoreanAuthError } from '@/lib/supabase'

const inputClass =
  'w-full rounded-xl border border-slate-900/15 bg-white/70 px-4 py-3 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-sky-500 dark:border-white/20 dark:bg-white/10 dark:text-white dark:placeholder:text-white/40 dark:focus:border-sky-400'

// 이메일 + 비밀번호 로그인 작은 창. 가계부와 같은 계정을 쓴다.
// 네이티브 <dialog> 를 써서 Esc 로 닫기, 포커스 가두기, 뒷배경 처리를 브라우저가 해준다.
export default function LoginModal({
  supabase,
  onClose,
}: {
  supabase: SupabaseClient
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) {
        // 화면에는 쉬운 안내만 보이고, 실제 오류 내용(이메일·비밀번호는 제외)은 콘솔에서 확인할 수 있게 남긴다.
        console.error('[SC 로그인] 실패', { name: error.name, code: error.code, status: error.status, message: error.message })
        setError(toKoreanAuthError(error))
      }
      // 성공하면 AuthProvider 가 로그인 상태를 알아채고 이 창을 닫는다.
    } catch (err) {
      const e = err as { name?: string; code?: string; status?: number; message?: string } | null
      console.error('[SC 로그인] 예기치 못한 오류', { name: e?.name, code: e?.code, status: e?.status, message: e?.message })
      setError(toKoreanAuthError(e ?? {}))
    } finally {
      setLoading(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // 창 바깥(어두운 배경)을 누르면 닫기
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current?.close()
      }}
      aria-labelledby="login-title"
      className="m-auto w-[min(22rem,calc(100vw-2rem))] rounded-3xl border border-white/30 bg-white/95 p-0 text-slate-900 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm dark:border-white/15 dark:bg-[#141a3a]/95 dark:text-white"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <div>
          <h2 id="login-title" className="text-xl font-semibold">
            로그인
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-white/70">가계부와 같은 계정으로 로그인해요.</p>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          이메일
          <input
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          비밀번호
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="flex-1 touch-manipulation rounded-xl border border-slate-900/15 px-4 py-3 text-base font-medium transition-transform active:scale-95 dark:border-white/20"
          >
            닫기
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 touch-manipulation rounded-xl bg-sky-600 px-4 py-3 text-base font-semibold text-white transition-transform active:scale-95 disabled:opacity-60"
          >
            {loading ? '로그인 중…' : '로그인'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
