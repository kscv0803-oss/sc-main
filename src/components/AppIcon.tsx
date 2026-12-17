import type { Service } from '@/data/services'

// 아이폰 홈 화면 같은 앱 아이콘. 홈 화면 앱(PWA)에서도 새 탭이 없으므로
// target/rel 없이 같은 화면에서 열린다.
// grid: 홈 화면 격자용(휴대폰 64px / PC 76px, 이름 크게), dock: 하단 독용(62px, 이름 없음)
export default function AppIcon({
  service,
  size = 'grid',
  delayMs = 0,
}: {
  service: Service
  size?: 'grid' | 'dock'
  /** 처음 나타날 때 순서대로 떠오르게 하는 지연 시간 */
  delayMs?: number
}) {
  const [from, to] = service.gradient
  const isGrid = size === 'grid'

  return (
    <a
      href={service.url}
      aria-label={service.name}
      // 격자에서는 한 줄 4칸 폭으로 맞춰서, 줄에 아이콘이 4개보다 적어도 가운데로 모인다.
      className={`anim-rise group flex touch-manipulation flex-col items-center gap-1.5 rounded-2xl outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-sky-500 ${
        isGrid ? 'w-[calc((100%-0.75rem)/4)] md:w-[calc((100%-1.5rem)/4)] md:gap-2' : ''
      }`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <span
        className={`flex items-center justify-center transition-transform duration-150 ease-out group-active:scale-90 ${
          isGrid
            ? 'h-16 w-16 text-[34px] md:h-[76px] md:w-[76px] md:text-[40px]'
            : 'h-[62px] w-[62px] text-[32px]'
        }`}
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
      {isGrid && (
        <span className="text-[13px] font-medium text-slate-800/90 md:text-[15px] dark:text-white/90">
          {service.label}
        </span>
      )}
    </a>
  )
}
