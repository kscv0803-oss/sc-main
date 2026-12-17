// 화면 전체 배경: 은은한 그라데이션 + 아주 흐린 빛 번짐 3개(CSS만 사용, 이미지 없음).
// 색은 globals.css 의 변수라서 라이트/다크 전환 때 함께 바뀐다.
export default function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: 'var(--bg-grad)' }}
    >
      <div
        className="absolute -left-24 -top-20 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'var(--orb-1)' }}
      />
      <div
        className="absolute -right-28 top-1/3 h-96 w-96 rounded-full blur-3xl"
        style={{ background: 'var(--orb-2)' }}
      />
      <div
        className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'var(--orb-3)' }}
      />
    </div>
  )
}
