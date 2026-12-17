import AppIcon from '@/components/AppIcon'
import { dockServices } from '@/data/services'

// 화면 맨 아래 반투명 유리 막대. PC에서는 가운데 휴대폰 폭 안에 놓이고,
// 아래쪽은 홈 바(안전 영역)에 가리지 않게 그 높이만큼 띄운다.
export default function Dock() {
  return (
    <nav
      aria-label="자주 쓰는 앱"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto flex w-full max-w-md justify-center px-4"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}
    >
      <div className="glass anim-rise pointer-events-auto flex items-center gap-6 rounded-[28px] px-6 py-3" style={{ animationDelay: '420ms' }}>
        {dockServices.map((service) => (
          <AppIcon key={service.id} service={service} showLabel={false} />
        ))}
      </div>
    </nav>
  )
}
