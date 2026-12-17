'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useHomeSettings } from '@/lib/homeSettings'
import { effectFor, useWeatherCondition } from '@/lib/weatherCondition'

// ───────────── 기기의 "동작 줄이기" 설정 ─────────────
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeReduced(listener: () => void) {
  const media = window.matchMedia(REDUCED_QUERY)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  )
}

// ───────────── 비 / 눈: 가벼운 canvas ─────────────
// 배터리를 아끼려고 ① 입자 수를 적게 ② 초당 30프레임만 그리고 ③ 화면이 가려지면(다른 탭/앱) 멈춘다.
const FRAME_MS = 1000 / 30

interface Particle {
  x: number
  y: number
  /** 크기(눈: 반지름, 비: 길이) */
  size: number
  /** 떨어지는 속도(px/초) */
  speed: number
  alpha: number
  /** 눈 흔들림용 */
  phase: number
}

function ParticleCanvas({ kind }: { kind: 'rain' | 'snow' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const isRain = kind === 'rain'
    let width = 0
    let height = 0
    let particles: Particle[] = []
    let frame = 0
    let last = 0
    const slant = isRain ? 0.28 : 0 // 비는 오른쪽 아래로 비스듬히

    const spawn = (initial: boolean): Particle => ({
      x: Math.random() * (width + 80) - 40,
      y: initial ? Math.random() * height : -20,
      size: isRain ? 10 + Math.random() * 12 : 1 + Math.random() * 1.8,
      speed: isRain ? 520 + Math.random() * 280 : 22 + Math.random() * 28,
      alpha: isRain ? 0.2 + Math.random() * 0.2 : 0.45 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // 화면이 클수록 조금 더 많이, 하지만 상한을 둔다.
      const count = Math.round(Math.min(Math.max((width * height) / (isRain ? 14000 : 15000), 28), isRain ? 70 : 55))
      particles = Array.from({ length: count }, () => spawn(true))
    }

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw)
      if (time - last < FRAME_MS) return
      const dt = Math.min((time - last) / 1000, 0.1)
      last = time

      const darkTone = document.documentElement.classList.contains('tone-dark')
      ctx.clearRect(0, 0, width, height)

      if (isRain) {
        ctx.lineWidth = 1
        ctx.lineCap = 'round'
        for (const p of particles) {
          p.y += p.speed * dt
          p.x += p.speed * slant * dt
          if (p.y > height + 20 || p.x > width + 40) Object.assign(p, spawn(false))
          ctx.strokeStyle = darkTone ? `rgba(200,222,255,${p.alpha})` : `rgba(70,100,150,${p.alpha})`
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x - p.size * slant, p.y - p.size)
          ctx.stroke()
        }
      } else {
        ctx.lineWidth = 0.6
        for (const p of particles) {
          p.y += p.speed * dt
          p.phase += dt * 0.8
          const x = p.x + Math.sin(p.phase) * 14
          if (p.y > height + 10) Object.assign(p, spawn(false))
          ctx.fillStyle = `rgba(255,255,255,${p.alpha})`
          ctx.strokeStyle = darkTone ? 'rgba(255,255,255,0)' : 'rgba(110,140,190,0.35)'
          ctx.beginPath()
          ctx.arc(x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
      }
    }

    const start = () => {
      cancelAnimationFrame(frame)
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') start()
      else cancelAnimationFrame(frame)
    }

    resize()
    start()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [kind])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
}

// ───────────── 별 / 구름 / 햇빛: CSS 애니메이션만(자바스크립트가 매 프레임 일하지 않음) ─────────────
// 위치를 항상 같은 값으로 만들기 위해 난수 대신 고정된 수식을 쓴다.
const STARS = Array.from({ length: 36 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * n) * 10000
    return v - Math.floor(v)
  }
  return {
    left: `${(r(12.9898) * 100).toFixed(1)}%`,
    top: `${(r(78.233) * 70).toFixed(1)}%`, // 화면 위쪽 70% 안에만
    size: 1 + r(39.346) * 1.8,
    duration: 2.6 + r(11.135) * 3.4,
    delay: -r(83.155) * 6,
  }
})

function Stars() {
  return (
    <>
      {STARS.map((s, i) => (
        <span
          key={i}
          className="fx-star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </>
  )
}

const CLOUDS = [
  { top: '6%', width: '75vw', height: '20vh', duration: 190, delay: -20, opacity: 1 },
  { top: '30%', width: '95vw', height: '24vh', duration: 240, delay: -120, opacity: 0.8 },
  { top: '56%', width: '70vw', height: '18vh', duration: 210, delay: -70, opacity: 0.9 },
  { top: '78%', width: '85vw', height: '20vh', duration: 260, delay: -180, opacity: 0.7 },
]

function Clouds({ count }: { count: number }) {
  return (
    <>
      {CLOUDS.slice(0, count).map((c, i) => (
        <span
          key={i}
          className="fx-cloud"
          style={{
            top: c.top,
            width: c.width,
            height: c.height,
            opacity: c.opacity,
            animationDuration: `${c.duration}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
    </>
  )
}

// ───────────── 효과 층 ─────────────
// 배경(z-0)과 내용(z-10) 사이(z-5)에 놓이고 pointer-events: none 이라 아이콘 클릭을 막지 않는다.
export default function WeatherEffects() {
  const [settings] = useHomeSettings()
  const reduced = usePrefersReducedMotion()
  const condition = useWeatherCondition()
  const kind = effectFor(condition)

  if (!settings.weatherEffects || reduced || !kind) return null

  return (
    <div key={kind} aria-hidden="true" className="fx-layer pointer-events-none fixed inset-0 z-[5] overflow-hidden">
      {kind === 'rain' && <ParticleCanvas kind="rain" />}
      {kind === 'snow' && <ParticleCanvas kind="snow" />}
      {kind === 'stars' && <Stars />}
      {kind === 'clouds' && <Clouds count={condition?.code === 2 ? 2 : 4} />}
      {kind === 'sun' && <span className="fx-sun" />}
    </div>
  )
}
