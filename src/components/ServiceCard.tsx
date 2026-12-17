import type { Service } from '@/data/services'

// 카드 배경은 모두 같고, 앱별 색은 아이콘 뒤 둥근 사각형에만 쓴다.
// 서비스가 늘어나도 배열에 하나만 추가하면 되도록 색은 순서(index)로
// 자동 배정한다(1번째=베이지, 2번째=민트, 3번째=연한 파랑, ...).
const PALETTE = ['cream', 'mint', 'sky', 'lavender', 'peach'] as const

export default function ServiceCard({
  service,
  index,
}: {
  service: Service
  index: number
}) {
  const accent = PALETTE[index % PALETTE.length]

  // 홈 화면 앱에서는 새 탭이 없으니 같은 화면에서 열리게 target/rel을 두지 않는다.
  // 휴대폰(기본)에서는 카드·글씨를 키우고, sm 이상에서는 기존 크기를 그대로 쓴다.
  return (
    <a
      href={service.url}
      className="group relative flex h-full touch-manipulation flex-col items-start gap-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] p-7 text-left transition-all duration-200 ease-out [-webkit-tap-highlight-color:transparent] hover:-translate-y-1 hover:border-[var(--card-border-hover)] hover:shadow-md active:scale-[0.98] active:border-[var(--card-border-hover)] sm:p-6"
    >
      <span
        className="flex h-16 w-16 items-center justify-center rounded-xl text-4xl sm:h-14 sm:w-14 sm:text-3xl"
        style={{ backgroundColor: `var(--tile-${accent})` }}
        aria-hidden="true"
      >
        {service.icon}
      </span>

      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 sm:text-lg">
          {service.name}
        </h2>
        <p className="text-base leading-relaxed text-gray-500 dark:text-gray-400 sm:text-sm">
          {service.description}
        </p>
      </div>

      <span
        className="absolute right-6 top-6 text-xl text-gray-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-gray-700 dark:text-gray-500 dark:group-hover:text-gray-200 sm:right-5 sm:top-5 sm:text-lg"
        aria-hidden="true"
      >
        →
      </span>
    </a>
  )
}
