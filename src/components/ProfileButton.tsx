'use client'

import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/components/AuthProvider'

// 로그인했을 때만 다크 모드 버튼 옆에 나타나는 작은 프로필 아이콘.
// 누르면 내 이메일과 [로그아웃] 이 있는 작은 메뉴가 열린다(실수로 바로 로그아웃되지 않게).
export default function ProfileButton() {
  const { status, email, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (status !== 'in') return null

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="내 계정"
        aria-expanded={open}
        aria-haspopup="menu"
        className="glass flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full text-slate-800 transition-transform duration-150 [-webkit-tap-highlight-color:transparent] active:scale-90 dark:text-white"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 z-30 w-56 rounded-2xl border border-white/30 bg-white/95 p-3 text-slate-900 shadow-xl dark:border-white/15 dark:bg-[#141a3a]/95 dark:text-white"
        >
          {email && <p className="truncate px-1 pb-2 text-sm text-slate-600 dark:text-white/70">{email}</p>}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              void signOut()
            }}
            className="w-full touch-manipulation rounded-xl bg-slate-900/8 px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:bg-slate-900/12 dark:bg-white/10 dark:hover:bg-white/15"
          >
            로그아웃
          </button>
        </div>
      )}
    </div>
  )
}
