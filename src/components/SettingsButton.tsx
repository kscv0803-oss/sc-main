'use client'

import { useState } from 'react'
import HomeSettingsSheet from '@/components/HomeSettingsSheet'

// 오른쪽 위 작은 원형 ⚙️ 버튼. 누르면 "홈 꾸미기" 설정판이 열린다.
export default function SettingsButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="홈 꾸미기 설정"
        aria-haspopup="dialog"
        className="glass flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full text-lg transition-transform duration-150 [-webkit-tap-highlight-color:transparent] active:scale-90"
      >
        <span aria-hidden="true">⚙️</span>
      </button>
      {open && <HomeSettingsSheet onClose={() => setOpen(false)} />}
    </>
  )
}
