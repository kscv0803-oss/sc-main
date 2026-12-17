import AuthProvider from "@/components/AuthProvider";
import Backdrop from "@/components/Backdrop";
import Clock from "@/components/Clock";
import DailyQuote from "@/components/DailyQuote";
import IconEditDone from "@/components/IconEditDone";
import IconGrid from "@/components/IconGrid";
import ProfileButton from "@/components/ProfileButton";
import SettingsButton from "@/components/SettingsButton";
import SummaryProvider from "@/components/SummaryProvider";
import SummaryWidget from "@/components/SummaryWidget";
import ThemeToggle from "@/components/ThemeToggle";
import TodayInfo from "@/components/TodayInfo";
import WeatherEffects from "@/components/WeatherEffects";
import WeatherWidget from "@/components/WeatherWidget";

export default function Home() {
  return (
    <AuthProvider>
      <SummaryProvider>
        <Backdrop />
        <WeatherEffects />

        {/* pt: 노치/상태 표시줄(안전 영역) 아래로 내리고 2rem 더 띄워서 맨 위 버튼이 잘리지 않게 함
            (아래쪽 홈 바 안전 영역은 body 의 padding-bottom 이 맡는다) */}
        <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-6 pb-10 pt-[calc(env(safe-area-inset-top)+2rem)]">
          <h1 className="sr-only">SC</h1>

          <div className="flex items-center justify-end gap-2">
            <IconEditDone />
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
            <IconGrid />
            <SummaryWidget />
          </div>
        </main>
      </SummaryProvider>
    </AuthProvider>
  );
}
