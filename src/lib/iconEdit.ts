'use client'

import { useSyncExternalStore } from 'react'

// 아이콘 "편집 모드" 상태. 아이콘 격자와 맨 위 [완료] 버튼이 함께 쓰는 작은 저장소다.
// 저장하지 않는다(새로고침하면 편집 모드는 꺼진다).
let editing = false
const listeners = new Set<() => void>()

export function isIconEditing(): boolean {
  return editing
}

export function setIconEditing(next: boolean) {
  if (editing === next) return
  editing = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useIconEditing(): boolean {
  return useSyncExternalStore(subscribe, isIconEditing, () => false)
}
