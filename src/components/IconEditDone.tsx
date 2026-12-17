'use client'

import { setIconEditing, useIconEditing } from '@/lib/iconEdit'

// 아이콘 편집 모드일 때만 나타나는 [완료] 버튼. 위쪽 버튼 줄의 왼쪽 끝에 고정되어,
// 화면이 아래로 스크롤된 상태에서도(PC처럼 화면이 낮을 때) 항상 보인다.
export default function IconEditDone() {
  const editing = useIconEditing()
  if (!editing) return null

  return (
    <button
      type="button"
      data-keep-editing
      onClick={() => setIconEditing(false)}
      className="glass fixed left-[calc(50%-min(50%,14rem)+1.5rem)] top-[calc(env(safe-area-inset-top)+2rem)] z-40 h-10 shrink-0 touch-manipulation rounded-full px-5 text-[15px] font-semibold text-slate-900 transition-transform duration-150 [-webkit-tap-highlight-color:transparent] active:scale-95 dark:text-white"
    >
      완료
    </button>
  )
}
