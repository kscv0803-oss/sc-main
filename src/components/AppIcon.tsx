import type { Service } from '@/data/services'

// 아이폰 홈 화면 같은 앱 아이콘. 홈 화면 앱(PWA)에서도 새 탭이 없으므로
// target/rel 없이 같은 화면에서 열린다.
export default function AppIcon({
  service,
  showLabel = true,
  delayMs = 0,
}: {
  service: Service
  showLabel?: boolean
  /** 처음 나타날 때 순서대로 떠오르게 하는 지연 시간 */
  delayMs?: number
}) {
  const [from, to] = service.gradient

  return (
    <a
      href={service.url}
      aria-label={service.name}
      className="anim-rise group flex touch-manipulation flex-col items-center gap-1.5 rounded-2xl outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-sky-500"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <span
        className="flex h-[62px] w-[62px] items-center justify-center text-[32px] transition-transform duration-150 ease-out group-active:scale-90"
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
      {showLabel && (
        <span className="text-xs font-medium text-slate-800/90 dark:text-white/90">
          {service.label}
        </span>
      )}
    </a>
  )
}
