import AppIcon from "@/components/AppIcon";
import Backdrop from "@/components/Backdrop";
import Clock from "@/components/Clock";
import Dock from "@/components/Dock";
import ThemeToggle from "@/components/ThemeToggle";
import WeatherWidget from "@/components/WeatherWidget";
import { services } from "@/data/services";

export default function Home() {
  return (
    <>
      <Backdrop />

      {/* pb-44: 아래 독(Dock)에 아이콘이 가려지지 않게 비워두는 공간 */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-6 pb-44 pt-5">
        <h1 className="sr-only">SC</h1>

        <div className="flex justify-end">
          <ThemeToggle />
        </div>

        <Clock />
        <WeatherWidget />

        <div className="mt-2 grid grid-cols-4 gap-x-2 gap-y-7">
          {services.map((service, index) => (
            <AppIcon key={service.id} service={service} delayMs={160 + index * 80} />
          ))}
        </div>
      </main>

      <Dock />
    </>
  );
}
