import { useTimer } from "@/hooks/use-timer";
import { TimerDisplay } from "./timer-display";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Play, Pause, Square, Minus, Plus, Clock, CheckCircle } from "lucide-react";
import { useTasks } from "@/hooks/use-tasks";
import { useQuery } from "@tanstack/react-query";
import { TimerSessionService, SettingsService } from "@/lib/db/schema";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export function PomodoroWidget() {
  const {
    isRunning,
    timeLeft,
    mode,
    currentTaskId,
    sessionsCompleted,
    settings,
    startTimer,
    pauseTimer,
    resetTimer,
    setCurrentTask,
    formatTime,
  } = useTimer();

  const { tasks } = useTasks();
  const currentTask = tasks.find(t => t.id === currentTaskId);

  const { data: todaySessions = [] } = useQuery({
    queryKey: ['/api/timer-sessions', 'today'],
    queryFn: () => TimerSessionService.getTodaySessions(),
    refetchInterval: 60000, // Refetch every minute
  });

  const workSessions = todaySessions.filter(s => s.type === 'work');
  const totalFocusTime = workSessions.reduce((sum, s) => sum + s.duration, 0);
  const pomodorosToday = workSessions.length;

  const handleTimerToggle = () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  };

  const updateSettings = async (key: string, value: number) => {
    try {
      await SettingsService.update({ [key]: value });
      // The timer hook will reload settings automatically
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const formatFocusTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}.${Math.floor(minutes / 6)}h`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Focus Timer</h3>
        
        {/* Timer Display */}
        <TimerDisplay 
          timeLeft={timeLeft}
          totalTime={mode === 'work' ? settings.workDuration * 60 : 
                     (sessionsCompleted % settings.pomodorosUntilLongBreak === 0 ? 
                      settings.longBreakDuration * 60 : settings.shortBreakDuration * 60)}
          isRunning={isRunning}
        />
        
        {/* Timer Controls */}
        <div className="flex items-center justify-center space-x-3 mt-4">
          <Button
            onClick={handleTimerToggle}
            size="lg"
            className="w-12 h-12 rounded-full p-0"
            data-testid="button-timer-toggle"
          >
            {isRunning ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>
          <Button
            onClick={resetTimer}
            variant="outline"
            size="sm"
            className="w-10 h-10 rounded-full p-0"
            data-testid="button-timer-reset"
          >
            <Square className="h-4 w-4" />
          </Button>
        </div>

        {/* Current Task */}
        {currentTask ? (
          <div className="mt-6 p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">
              Working on
            </p>
            <p className="text-sm font-medium text-slate-900">{currentTask.title}</p>
            <div className="flex items-center space-x-2 mt-2">
              <Badge 
                variant="secondary" 
                className={cn(
                  "text-xs",
                  currentTask.priority === 'high' && "bg-red-100 text-red-600",
                  currentTask.priority === 'medium' && "bg-amber-100 text-amber-600",
                  currentTask.priority === 'low' && "bg-green-100 text-green-600"
                )}
              >
                {currentTask.priority}
              </Badge>
              <span className="text-xs text-slate-500">
                {currentTask.pomodoroCount} pomodoros completed
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentTask(null)}
              className="mt-2 h-auto p-1 text-xs"
            >
              Clear task
            </Button>
          </div>
        ) : (
          <div className="mt-6 p-3 bg-slate-50 rounded-lg text-center">
            <p className="text-sm text-slate-500">No task selected</p>
            <p className="text-xs text-slate-400 mt-1">
              Start a timer from any task to track your focus
            </p>
          </div>
        )}

        {/* Timer Settings */}
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Work</span>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => updateSettings('workDuration', Math.max(1, settings.workDuration - 1))}
                data-testid="button-decrease-work"
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="text-sm font-medium text-slate-900 w-8 text-center">
                {settings.workDuration}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => updateSettings('workDuration', settings.workDuration + 1)}
                data-testid="button-increase-work"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Break</span>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => updateSettings('shortBreakDuration', Math.max(1, settings.shortBreakDuration - 1))}
                data-testid="button-decrease-break"
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="text-sm font-medium text-slate-900 w-8 text-center">
                {settings.shortBreakDuration}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => updateSettings('shortBreakDuration', settings.shortBreakDuration + 1)}
                data-testid="button-increase-break"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="flex-1 p-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-4">Today's Focus</h4>
        
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {workSessions.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">
              No focus sessions today
            </p>
          ) : (
            workSessions.slice(0, 5).map((session) => {
              const task = session.taskId ? tasks.find(t => t.id === session.taskId) : null;
              return (
                <div key={session.id} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {task?.title || "Focus session"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {Math.floor(session.duration / 60)} min • {format(new Date(session.completedAt), 'h:mm a')}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Stats */}
        <Separator className="my-4" />
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary" data-testid="stat-pomodoros">
              {pomodorosToday}
            </p>
            <p className="text-xs text-slate-500">Pomodoros</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary" data-testid="stat-focus-time">
              {formatFocusTime(totalFocusTime)}
            </p>
            <p className="text-xs text-slate-500">Focus Time</p>
          </div>
        </div>
      </div>
    </div>
  );
}
