'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import AppIcon from '@/components/AppIcon'
import { useSummary } from '@/components/SummaryProvider'
import { services } from '@/data/services'
import { setIconEditing, useIconEditing, isIconEditing } from '@/lib/iconEdit'
import { badgeLabel, orderServices } from '@/lib/iconOrder'
import { useHomeSettings } from '@/lib/homeSettings'

const LONG_PRESS_MS = 500 // 길게 누르기 시간
const PRESS_SLOP_PX = 10 // 누르는 동안 이만큼 움직이면 "길게 누르기"가 아니라 스크롤/드래그로 본다
const DRAG_START_PX = 6 // 편집 모드에서 이만큼 움직이면 끌기 시작
const SETTLE_MS = 220 // 놓았을 때 제자리로 들어가는 시간

interface Gesture {
  id: string
  pointerId: number
  startX: number
  startY: number
  /** pending: 길게 누르는 중 / armed: 편집 모드(끌기 대기) / dragging: 끄는 중 */
  state: 'pending' | 'armed' | 'dragging'
  timer?: ReturnType<typeof setTimeout>
  /** 끄는 동안의 순서 */
  order: string[]
  /** 아이콘 안에서 잡은 위치 */
  grabX: number
  grabY: number
  /** 격자 기준 포인터 위치 */
  px: number
  py: number
  cleanup: () => void
}

// 앱 아이콘 격자: 아이콘 순서 바꾸기(길게 눌러 편집 모드 → 끌기)와 빨간 숫자 배지를 맡는다.
// 편집 모드가 아닐 때는 지금처럼 누르면 바로 앱이 열린다.
export default function IconGrid() {
  const [settings, update] = useHomeSettings()
  const editing = useIconEditing()
  const { badges } = useSummary() // 로그인한 사용자의 실제 숫자(예: 노트 = 오늘 일정 + 마감 지난 할 일)

  const saved = useMemo(() => orderServices(services, settings.iconOrder), [settings.iconOrder])
  // 끄는 동안에는 화면에서만 바뀌는 임시 순서를 쓰고, 놓을 때 저장한다.
  const [liveIds, setLiveIds] = useState<string[] | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const ids = useMemo(() => liveIds ?? saved.map((s) => s.id), [liveIds, saved])

  const containerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef(new Map<string, HTMLDivElement>())
  const gestureRef = useRef<Gesture | null>(null)
  const suppressClickRef = useRef(false)
  const lastPointerTypeRef = useRef('mouse')
  const idsRef = useRef(ids)
  // 순서가 바뀌기 직전의 화면상 위치(자리를 비켜주는 애니메이션용)
  const beforeRef = useRef(new Map<string, { x: number; y: number }>())
  const animateRef = useRef(false)

  useEffect(() => {
    idsRef.current = ids
  })

  // 격자 안에서의 각 아이콘 "지금 눈에 보이는" 위치
  const snapshot = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    const base = container.getBoundingClientRect()
    const map = new Map<string, { x: number; y: number }>()
    itemRefs.current.forEach((el, id) => {
      const r = el.getBoundingClientRect()
      map.set(id, { x: r.left - base.left, y: r.top - base.top })
    })
    beforeRef.current = map
  }, [])

  const applyDragTransform = (g: Gesture) => {
    const el = itemRefs.current.get(g.id)
    if (!el) return
    const x = g.px - g.grabX - el.offsetLeft
    const y = g.py - g.grabY - el.offsetTop
    el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.1)`
  }

  // 순서가 바뀌면: 다른 아이콘들이 이전 자리에서 새 자리로 부드럽게 미끄러지고, 끄는 아이콘은 포인터를 계속 따라간다.
  useLayoutEffect(() => {
    const g = gestureRef.current?.state === 'dragging' ? gestureRef.current : null
    if (animateRef.current) {
      itemRefs.current.forEach((el, id) => {
        if (g && id === g.id) return
        const before = beforeRef.current.get(id)
        if (!before) return
        const dx = before.x - el.offsetLeft
        const dy = before.y - el.offsetTop
        if (dx === 0 && dy === 0) return
        el.style.transition = 'none'
        el.style.transform = `translate(${dx}px, ${dy}px)`
        void el.offsetWidth // 시작 위치를 먼저 적용
        el.style.transition = `transform ${SETTLE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`
        el.style.transform = ''
      })
      animateRef.current = false
    }
    if (g) applyDragTransform(g)
  }, [ids])

  // 편집 모드: 빈 곳을 누르거나 Esc 를 누르면 끝낸다.
  useEffect(() => {
    if (!editing) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (!target?.closest('[data-icon-tile], [data-keep-editing]')) setIconEditing(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIconEditing(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [editing])

  // 끄는 동안(또는 편집 모드에서 아이콘을 누른 동안) 화면이 같이 스크롤되지 않게 한다.
  // 터치는 길게 누른 "그 손가락" 그대로 끌 수 있어야 해서, CSS touch-action 만으로는 부족하다.
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const block = (e: TouchEvent) => {
      if (gestureRef.current && isIconEditing() && e.cancelable) e.preventDefault()
    }
    container.addEventListener('touchmove', block, { passive: false })
    return () => container.removeEventListener('touchmove', block)
  }, [])

  // 이 컴포넌트가 사라질 때 편집 모드와 진행 중인 동작을 정리한다.
  useEffect(() => {
    return () => {
      gestureRef.current?.cleanup()
      setIconEditing(false)
    }
  }, [])

  const orderRef = useRef(settings.iconOrder)
  useEffect(() => {
    orderRef.current = settings.iconOrder
  })

  const commitOrder = useCallback(
    (next: string[]) => {
      const current = orderServices(services, orderRef.current).map((s) => s.id)
      if (next.length === current.length && next.every((id, i) => id === current[i])) return
      update({ iconOrder: next })
    },
    [update],
  )

  const startGesture = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (gestureRef.current) return // 손가락이 둘이면 처음 것만
    lastPointerTypeRef.current = e.pointerType

    const g: Gesture = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      state: isIconEditing() ? 'armed' : 'pending',
      order: idsRef.current,
      grabX: 0,
      grabY: 0,
      px: 0,
      py: 0,
      cleanup: () => {},
    }
    gestureRef.current = g

    const finish = () => {
      clearTimeout(g.timer)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (gestureRef.current === g) gestureRef.current = null
      if (g.state === 'dragging') {
        const el = itemRefs.current.get(g.id)
        if (el) {
          // 놓으면 자기 자리로 부드럽게 들어간다.
          el.style.transition = `transform ${SETTLE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`
          el.style.transform = ''
          setTimeout(() => {
            el.style.zIndex = ''
          }, SETTLE_MS)
        }
        setDragId(null)
        commitOrder(g.order)
        setLiveIds(null)
      }
      // 길게 누르거나 끈 뒤 손을 뗄 때 따라오는 클릭(앱 열기)은 무시한다.
      if (suppressClickRef.current) setTimeout(() => (suppressClickRef.current = false), 80)
    }
    g.cleanup = finish

    const beginDrag = (ev: PointerEvent) => {
      const el = itemRefs.current.get(g.id)
      const container = containerRef.current
      if (!el || !container) return
      const cr = container.getBoundingClientRect()
      g.px = ev.clientX - cr.left
      g.py = ev.clientY - cr.top
      g.grabX = g.px - el.offsetLeft
      g.grabY = g.py - el.offsetTop
      g.state = 'dragging'
      suppressClickRef.current = true
      el.style.transition = 'none'
      el.style.zIndex = '20'
      setDragId(g.id)
      applyDragTransform(g)
    }

    const dragMove = (ev: PointerEvent) => {
      const container = containerRef.current
      if (!container) return
      const cr = container.getBoundingClientRect()
      g.px = ev.clientX - cr.left
      g.py = ev.clientY - cr.top
      applyDragTransform(g)

      // 포인터가 다른 아이콘 자리 위로 들어오면 그 자리로 옮기고, 나머지는 비켜준다.
      for (const otherId of g.order) {
        if (otherId === g.id) continue
        const o = itemRefs.current.get(otherId)
        if (!o) continue
        if (
          g.px >= o.offsetLeft &&
          g.px < o.offsetLeft + o.offsetWidth &&
          g.py >= o.offsetTop &&
          g.py < o.offsetTop + o.offsetHeight
        ) {
          const next = g.order.filter((x) => x !== g.id)
          next.splice(g.order.indexOf(otherId), 0, g.id)
          g.order = next
          snapshot()
          animateRef.current = true
          setLiveIds(next)
          break
        }
      }
    }

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== g.pointerId) return
      const dist = Math.hypot(ev.clientX - g.startX, ev.clientY - g.startY)
      if (g.state === 'pending') {
        // 길게 누르기 전에 움직였다면(스크롤 등) 취소
        if (dist > PRESS_SLOP_PX) finish()
        return
      }
      if (g.state === 'armed') {
        if (dist < DRAG_START_PX) return
        beginDrag(ev)
        return
      }
      dragMove(ev)
    }

    const up = (ev: PointerEvent) => {
      if (ev.pointerId === g.pointerId) finish()
    }

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)

    if (g.state === 'pending') {
      g.timer = setTimeout(() => {
        if (gestureRef.current !== g) return
        g.state = 'armed'
        suppressClickRef.current = true
        setIconEditing(true)
        try {
          navigator.vibrate?.(12)
        } catch {
          // 진동을 못 쓰는 기기는 그냥 넘어간다.
        }
      }, LONG_PRESS_MS)
    }
  }

  // 키보드: 편집 모드에서 방향키로 아이콘을 옮긴다.
  const onKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (!isIconEditing()) return
    const delta = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0
    if (!delta) return
    e.preventDefault()
    const order = idsRef.current
    const from = order.indexOf(id)
    const to = from + delta
    if (to < 0 || to >= order.length) return
    const next = [...order]
    next.splice(to, 0, next.splice(from, 1)[0])
    snapshot()
    animateRef.current = true
    update({ iconOrder: next })
  }

  const byId = useMemo(() => new Map(services.map((s) => [s.id, s])), [])

  return (
    <>
      <div
        ref={containerRef}
        // 한 줄 4칸, 줄에 4개보다 적으면 가운데로 모인다
        className="relative mt-2 flex flex-wrap justify-center gap-x-1 gap-y-7 md:gap-x-2"
      >
        {ids.map((id) => {
          const service = byId.get(id)
          if (!service) return null
          // 처음 나타나는 순서·흔들림 번호는 원래 목록 순서로 고정한다(순서를 바꿔도 다시 떠오르지 않게).
          const index = services.indexOf(service)
          return (
            <div
              key={id}
              ref={(el) => {
                if (el) itemRefs.current.set(id, el)
                else itemRefs.current.delete(id)
              }}
              data-icon-tile
              onPointerDown={(e) => startGesture(e, id)}
              onKeyDown={(e) => onKeyDown(e, id)}
              // 편집 모드에서 누르면 클릭(앱 열기)을 막는다. 길게 누르거나 끈 직후의 클릭도 막는다.
              onClickCapture={(e) => {
                if (isIconEditing() || suppressClickRef.current) {
                  e.preventDefault()
                  e.stopPropagation()
                }
              }}
              // 터치로 길게 누르면 뜨는 기본 메뉴(링크 미리보기 등)를 막는다. 마우스 오른쪽 버튼 메뉴는 편집 중이 아니면 그대로 둔다.
              onContextMenu={(e) => {
                if (lastPointerTypeRef.current !== 'mouse' || isIconEditing()) e.preventDefault()
              }}
              className={`relative w-[calc((100%-0.75rem)/4)] md:w-[calc((100%-1.5rem)/4)] ${editing ? 'touch-none' : ''}`}
            >
              <AppIcon
                service={service}
                delayMs={160 + index * 80}
                editing={editing}
                dragging={dragId === id}
                badge={settings.badgesVisible ? badgeLabel((service.badge ?? 0) + (badges[service.id] ?? 0)) : null}
                wiggleIndex={index}
              />
            </div>
          )
        })}
      </div>
      <p role="status" className="sr-only">
        {editing ? '아이콘 편집 중이에요. 끌거나 방향키로 순서를 바꾸고, 완료 버튼을 눌러 끝내세요.' : ''}
      </p>
    </>
  )
}
