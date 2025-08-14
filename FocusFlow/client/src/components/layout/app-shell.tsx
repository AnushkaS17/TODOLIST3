import { AppSidebar } from "./app-sidebar";
import { PomodoroWidget } from "@/components/timer/pomodoro-widget";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <AppSidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
      <PomodoroWidget />
    </div>
  );
}
