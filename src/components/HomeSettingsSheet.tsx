'use client'

import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/components/WeatherEffects'
import { PHASES, PRESETS, type BgChoice } from '@/lib/background'
import { useHomeSettings, type ClockStyle } from '@/lib/homeSettings'

const CLOSE_ANIMATION_MS = 220

// "자동" 동그라미: 아침·낮·저녁·밤 색이 네 조각으로 보인다.
const AUTO_PREVIEW = `conic-gradient(from 0deg, ${PHASES.morning.stops[2]} 0 25%, ${PHASES.day.stops[0]} 0 50%, ${PHASES.evening.stops[1]} 0 75%, ${PHASES.night.stops[1]} 0 100%)`

const OPTIONS: { id: BgChoice; name: string; preview: string }[] = [
  { id: 'auto', name: '자동', preview: AUTO_PREVIEW },
  ...PRESETS.map((p) => ({
    id: p.id,
    name: p.name,
    preview: `linear-gradient(160deg, ${p.stops[0]}, ${p.stops[1]} 55%, ${p.stops[2]})`,
  })),
]

// 시계 스타일 미리보기: 실제 모양을 작게 그린 그림
function ClockPreview({ style }: { style: ClockStyle }) {
  if (style === 'digital') return <span className="text-2xl font-light tabular-nums">12:34</span>
  if (style === 'analog') {
    return (
      <svg viewBox="0 0 40 40" className="h-11 w-11" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.5" />
        <line x1="20" y1="21" x2="20" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="21" x2="28" y2="21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="20" cy="20" r="1.6" fill="#ff6b35" />
      </svg>
    )
  }
  return (
    <span className="flex flex-col items-center leading-none">
      <span className="text-[10px] font-semibold text-rose-500 dark:text-rose-300">12월</span>
      <span className="text-3xl font-light tabular-nums">17</span>
    </span>
  )
}

const CLOCK_OPTIONS: { id: ClockStyle; name: string }[] = [
  { id: 'digital', name: '숫자' },
  { id: 'analog', name: '아날로그' },
  { id: 'calendar', name: '달력' },
]

// 켜기/끄기 스위치 한 줄
function SwitchRow({
  label,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className={`flex items-center justify-between gap-4 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <span className="flex flex-col gap-0.5">
        <span className="text-base font-medium">{label}</span>
        {description && <span className="text-xs text-slate-500 dark:text-white/60">{description}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      {/* 스위치 모양 */}
      <span
        aria-hidden="true"
        className="relative h-7 w-12 shrink-0 rounded-full bg-slate-900/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-sky-500 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-500 peer-focus-visible:ring-offset-2 dark:bg-white/25"
      />
    </label>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-slate-600 dark:text-white/70">{title}</h3>
      {children}
    </section>
  )
}

// 아래에서 올라오는 시트(PC는 오른쪽 패널). 네이티브 <dialog> 라서 Esc 로 닫기·포커스 가두기를 브라우저가 해준다.
export default function HomeSettingsSheet({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closingRef = useRef(false)
  const reduced = usePrefersReducedMotion()
  const [settings, update] = useHomeSettings()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // 닫을 때 내려가는 애니메이션을 보여준 뒤 실제로 닫는다(동작 줄이기가 켜져 있으면 바로).
  const requestClose = () => {
    const dialog = dialogRef.current
    if (!dialog || closingRef.current) return
    closingRef.current = true
    if (reduced) {
      dialog.close()
      return
    }
    dialog.setAttribute('data-closing', '')
    setTimeout(() => dialog.close(), CLOSE_ANIMATION_MS)
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // Esc 도 같은 닫기 애니메이션을 타게 한다.
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      // 어두운 바깥 영역을 누르면 닫기
      onClick={(e) => {
        if (e.target === dialogRef.current) requestClose()
      }}
      aria-labelledby="home-settings-title"
      className="settings-sheet fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-3xl border border-white/30 bg-white/95 p-0 text-slate-900 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:h-full md:w-[22rem] md:rounded-l-3xl md:rounded-tr-none dark:border-white/15 dark:bg-[#141a3a]/95 dark:text-white"
    >
      <div className="flex min-h-full flex-col gap-7 px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-5 md:pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        {/* 휴대폰 시트의 손잡이 모양 */}
        <div aria-hidden="true" className="mx-auto -mb-3 h-1.5 w-10 rounded-full bg-slate-900/15 md:hidden dark:bg-white/20" />

        <div className="flex items-center justify-between">
          <h2 id="home-settings-title" className="text-xl font-semibold">
            홈 꾸미기
          </h2>
          <button
            type="button"
            onClick={requestClose}
            aria-label="닫기"
            className="flex h-9 w-9 touch-manipulation items-center justify-center rounded-full bg-slate-900/8 text-lg transition-transform active:scale-90 dark:bg-white/10"
          >
            ✕
          </button>
        </div>

        <Section title="배경화면">
          <div role="radiogroup" aria-label="배경화면" className="grid grid-cols-4 gap-x-3 gap-y-4">
            {OPTIONS.map((option) => {
              const selected = settings.background === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => update({ background: option.id })}
                  className="group flex touch-manipulation flex-col items-center gap-1.5 outline-none [-webkit-tap-highlight-color:transparent]"
                >
                  <span
                    aria-hidden="true"
                    className={`relative flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white shadow-md transition-transform duration-150 group-active:scale-90 group-focus-visible:ring-2 group-focus-visible:ring-sky-500 group-focus-visible:ring-offset-2 ${
                      selected ? 'ring-[3px] ring-sky-500 ring-offset-2 ring-offset-white dark:ring-offset-[#141a3a]' : ''
                    }`}
                    style={{ background: option.preview }}
                  >
                    {selected && <span className="drop-shadow">✓</span>}
                  </span>
                  <span className={`text-xs ${selected ? 'font-semibold' : 'text-slate-600 dark:text-white/70'}`}>
                    {option.name}
                  </span>
                </button>
              )
            })}
          </div>
          {settings.background === 'auto' && (
            <p className="text-xs text-slate-500 dark:text-white/60">
              아침·낮·저녁·밤에 맞춰 배경이 저절로 바뀌어요.
            </p>
          )}
        </Section>

        <Section title="시계 스타일">
          <div role="radiogroup" aria-label="시계 스타일" className="grid grid-cols-3 gap-3">
            {CLOCK_OPTIONS.map((option) => {
              const selected = settings.clockStyle === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => update({ clockStyle: option.id })}
                  className="group flex touch-manipulation flex-col items-center gap-1.5 outline-none [-webkit-tap-highlight-color:transparent]"
                >
                  <span
                    className={`flex h-[76px] w-full items-center justify-center rounded-2xl bg-slate-900/8 text-slate-900 transition-transform duration-150 group-active:scale-95 group-focus-visible:ring-2 group-focus-visible:ring-sky-500 dark:bg-white/10 dark:text-white ${
                      selected ? 'ring-[3px] ring-sky-500' : ''
                    }`}
                  >
                    <ClockPreview style={option.id} />
                  </span>
                  <span className={`text-xs ${selected ? 'font-semibold' : 'text-slate-600 dark:text-white/70'}`}>
                    {option.name}
                  </span>
                </button>
              )
            })}
          </div>
        </Section>

        <Section title="효과">
          <SwitchRow
            label="날씨 효과"
            description={
              reduced
                ? '기기의 "동작 줄이기" 설정 때문에 꺼져 있어요.'
                : '비·눈·별·구름이 배경에 은은하게 움직여요.'
            }
            checked={settings.weatherEffects && !reduced}
            disabled={reduced}
            onChange={(checked) => update({ weatherEffects: checked })}
          />
        </Section>

        <Section title="보이기">
          <SwitchRow
            label="오늘의 한 줄 보이기"
            description="영어 한 문장이 하루에 하나씩 바뀌어요."
            checked={settings.quoteVisible}
            onChange={(checked) => update({ quoteVisible: checked })}
          />
          <SwitchRow
            label="해석 보이기"
            description="문장 아래에 한글 해석을 보여줘요."
            checked={settings.quoteTranslation}
            disabled={!settings.quoteVisible}
            onChange={(checked) => update({ quoteTranslation: checked })}
          />
          <SwitchRow
            label="내 데이터 요약 보이기"
            description="앱 아이콘 아래에 가계부·차계부·노트 요약 카드를 보여줘요."
            checked={settings.summaryVisible}
            onChange={(checked) => update({ summaryVisible: checked })}
          />
          <SwitchRow
            label="배지 보이기"
            description="아이콘 오른쪽 위에 빨간 숫자(알림 개수)를 보여줘요."
            checked={settings.badgesVisible}
            onChange={(checked) => update({ badgesVisible: checked })}
          />
          <SwitchRow
            label="오늘의 정보 보이기"
            description="일출·일몰, 달 모양, 올해 진행률이에요."
            checked={settings.infoVisible}
            onChange={(checked) => update({ infoVisible: checked })}
          />
        </Section>

        <Section title="앱 아이콘">
          <p className="text-xs text-slate-500 dark:text-white/60">
            홈 화면에서 아이콘을 길게 누르면 끌어서 순서를 바꿀 수 있어요.
          </p>
          <button
            type="button"
            disabled={settings.iconOrder.length === 0}
            onClick={() => update({ iconOrder: [] })}
            className="h-11 touch-manipulation rounded-xl bg-slate-900/8 px-4 text-[15px] font-medium transition active:scale-[0.98] enabled:hover:bg-slate-900/12 disabled:opacity-50 dark:bg-white/10 dark:enabled:hover:bg-white/15"
          >
            {settings.iconOrder.length === 0 ? '지금은 기본 순서예요' : '아이콘 순서 초기화'}
          </button>
        </Section>

        <p className="mt-auto text-xs text-slate-500 dark:text-white/50">설정은 이 기기에 저장돼요.</p>
      </div>
    </dialog>
  )
}
