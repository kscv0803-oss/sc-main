import type { Service } from '@/data/services'

// 아이폰 홈 화면 같은 앱 아이콘(휴대폰 64px / PC 76px, 아래에 이름).
// 홈 화면 앱(PWA)에서도 새 탭이 없으므로 target/rel 없이 같은 화면에서 열린다.
// 자리(폭)·끌기·길게 누르기는 바깥의 IconGrid 가 맡고, 여기서는 모양만 그린다.
export default function AppIcon({
  service,
  delayMs = 0,
  editing = false,
  dragging = false,
  badge = null,
  wiggleIndex = 0,
}: {
  service: Service
  /** 처음 나타날 때 순서대로 떠오르게 하는 지연 시간 */
  delayMs?: number
  /** 편집 모드(흔들림) */
  editing?: boolean
  /** 지금 끌고 있는 아이콘(조금 커지고 그림자) */
  dragging?: boolean
  /** 배지에 보여줄 글자("3", "99+"). null 이면 배지 없음 */
  badge?: string | null
  /** 흔들림이 아이콘마다 조금씩 어긋나게 하는 번호 */
  wiggleIndex?: number
}) {
  const [from, to] = service.gradient
  const wiggling = editing && !dragging

  return (
    <a
      href={service.url}
      aria-label={badge ? `${service.name}, 알림 ${badge}` : service.name}
      // 끌 때 링크가 통째로 끌려가거나(드래그), 길게 눌러 링크 메뉴·글자 선택이 뜨는 것을 막는다.
      draggable={false}
      className="anim-rise group flex w-full select-none touch-manipulation flex-col items-center rounded-2xl outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-sky-500"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      {/* 흔들림은 여기(아이콘+이름 묶음)에 준다. 끄는 중인 아이콘은 멈춘다. */}
      <span
        className={`flex flex-col items-center gap-1.5 md:gap-2 ${wiggling ? (wiggleIndex % 2 ? 'icon-wiggle-a' : 'icon-wiggle-b') : ''}`}
        style={wiggling ? { animationDelay: `${-(wiggleIndex % 5) * 0.06}s` } : undefined}
      >
        <span className="relative">
          <span
            className={`flex h-16 w-16 items-center justify-center text-[34px] transition-[transform,filter] duration-150 ease-out group-active:scale-90 md:h-[76px] md:w-[76px] md:text-[40px] ${
              editing ? 'icon-face-editing' : ''
            } ${dragging ? '[filter:drop-shadow(0_16px_14px_rgba(0,0,0,0.38))]' : ''}`}
            aria-hidden="true"
            style={{
              borderRadius: '22.4%',
              // 위쪽 은은한 빛 + 앱 색 그라데이션, 같은 색 계열의 그림자
              background: `linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 55%), linear-gradient(145deg, ${from}, ${to})`,
              boxShadow: `0 8px 16px -6px ${to}aa, inset 0 1px 0 rgba(255,255,255,0.45)`,
            }}
          >
            {service.icon}
          </span>
          {badge && (
            // 오른쪽 위 빨간 동그라미 숫자 배지
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-2 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-[#ff3b30] px-1.5 text-[12px] font-bold leading-none tabular-nums text-white shadow-[0_2px_6px_rgba(255,59,48,0.5)] ring-2 ring-white/90 dark:ring-[#0b1030]/80 md:-right-2.5 md:-top-2.5 md:h-6 md:min-w-6 md:text-[13px]"
            >
              {badge}
            </span>
          )}
        </span>
        <span className="text-[13px] font-medium text-slate-800/90 md:text-[15px] dark:text-white/90">
          {service.label}
        </span>
      </span>
    </a>
  )
}
