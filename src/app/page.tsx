import AppIcon from "@/components/AppIcon";
import AuthProvider from "@/components/AuthProvider";
import Backdrop from "@/components/Backdrop";
import Clock from "@/components/Clock";
import Dock from "@/components/Dock";
import ProfileButton from "@/components/ProfileButton";
import SummaryWidget from "@/components/SummaryWidget";
import ThemeToggle from "@/components/ThemeToggle";
import WeatherWidget from "@/components/WeatherWidget";
import { services } from "@/data/services";

export default function Home() {
  return (
    <AuthProvider>
      <Backdrop />

      {/* pt: 노치/상태 표시줄(안전 영역) 아래로 내리고 2rem 더 띄워서 맨 위 버튼이 잘리지 않게 함
          pb-44: 아래 독(Dock)에 아이콘이 가려지지 않게 비워두는 공간 */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-6 pb-44 pt-[calc(env(safe-area-inset-top)+2rem)]">
        <h1 className="sr-only">SC</h1>

        <div className="flex items-center justify-end gap-2">
          <ProfileButton />
          <ThemeToggle />
        </div>

        <Clock />
        <WeatherWidget />
        <SummaryWidget />

        {/* 한 줄 4칸, 줄에 4개보다 적으면 가운데로 모인다 */}
        <div className="mt-2 flex flex-wrap justify-center gap-x-1 gap-y-7 md:gap-x-2">
          {services.map((service, index) => (
            <AppIcon key={service.id} service={service} delayMs={160 + index * 80} />
          ))}
        </div>
      </main>

      <Dock />
    </AuthProvider>
  );
}
