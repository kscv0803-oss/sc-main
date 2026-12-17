import AppIcon from "@/components/AppIcon";
import AuthProvider from "@/components/AuthProvider";
import Backdrop from "@/components/Backdrop";
import Clock from "@/components/Clock";
import DailyQuote from "@/components/DailyQuote";
import ProfileButton from "@/components/ProfileButton";
import SettingsButton from "@/components/SettingsButton";
import SummaryWidget from "@/components/SummaryWidget";
import ThemeToggle from "@/components/ThemeToggle";
import TodayInfo from "@/components/TodayInfo";
import WeatherEffects from "@/components/WeatherEffects";
import WeatherWidget from "@/components/WeatherWidget";
import { services } from "@/data/services";

export default function Home() {
  return (
    <AuthProvider>
      <Backdrop />
      <WeatherEffects />

      {/* pt: 노치/상태 표시줄(안전 영역) 아래로 내리고 2rem 더 띄워서 맨 위 버튼이 잘리지 않게 함
          (아래쪽 홈 바 안전 영역은 body 의 padding-bottom 이 맡는다) */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-6 pb-10 pt-[calc(env(safe-area-inset-top)+2rem)]">
        <h1 className="sr-only">SC</h1>

        <div className="flex items-center justify-end gap-2">
          <ProfileButton />
          <SettingsButton />
          <ThemeToggle />
        </div>

        {/* 버튼 아래 나머지 영역: 내용이 화면보다 짧으면 세로 가운데로, 길면 그냥 아래로 이어진다 */}
        <div className="flex flex-1 flex-col justify-center gap-6">
          <Clock />
          <DailyQuote />
          <WeatherWidget />
          <TodayInfo />
          <SummaryWidget />

          {/* 한 줄 4칸, 줄에 4개보다 적으면 가운데로 모인다 */}
          <div className="mt-2 flex flex-wrap justify-center gap-x-1 gap-y-7 md:gap-x-2">
            {services.map((service, index) => (
              <AppIcon key={service.id} service={service} delayMs={160 + index * 80} />
            ))}
          </div>
        </div>
      </main>
    </AuthProvider>
  );
}
