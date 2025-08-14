import { useState, useEffect, useRef, useCallback } from 'react';
import { TimerSessionService, SettingsService, TaskService } from '@/lib/db/schema';
import type { TimerState } from '@/types';
import { useToast } from '@/hooks/use-toast';

export function useTimer() {
  const { toast } = useToast();
  const [state, setState] = useState<TimerState>({
    isRunning: false,
    timeLeft: 25 * 60, // 25 minutes in seconds
    mode: 'work',
    currentTaskId: null,
    sessionsCompleted: 0,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [settings, setSettings] = useState({
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    pomodorosUntilLongBreak: 4,
    enableNotifications: true,
    enableSounds: true,
  });

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const userSettings = await SettingsService.get();
        setSettings({
          workDuration: userSettings.workDuration,
          shortBreakDuration: userSettings.shortBreakDuration,
          longBreakDuration: userSettings.longBreakDuration,
          pomodorosUntilLongBreak: userSettings.pomodorosUntilLongBreak,
          enableNotifications: userSettings.enableNotifications,
          enableSounds: userSettings.enableSounds,
        });
        setState(prev => ({
          ...prev,
          timeLeft: userSettings.workDuration * 60,
        }));
      } catch (error) {
        console.error('Failed to load settings:', error);
      }
    };
    loadSettings();
  }, []);

  const tick = useCallback(() => {
    setState(prev => {
      if (prev.timeLeft <= 1) {
        return { ...prev, timeLeft: 0 };
      }
      return { ...prev, timeLeft: prev.timeLeft - 1 };
    });
  }, []);

  // Timer logic
  useEffect(() => {
    if (state.isRunning && state.timeLeft > 0) {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.isRunning, state.timeLeft, tick]);

  // Handle timer completion
  useEffect(() => {
    if (state.timeLeft === 0 && intervalRef.current) {
      handleTimerComplete();
    }
  }, [state.timeLeft]);

  const handleTimerComplete = async () => {
    setState(prev => ({ ...prev, isRunning: false }));

    // Save session to database
    try {
      await TimerSessionService.create({
        taskId: state.currentTaskId,
        duration: state.mode === 'work' ? settings.workDuration * 60 : 
                  (state.sessionsCompleted % settings.pomodorosUntilLongBreak === 0 ? 
                   settings.longBreakDuration * 60 : settings.shortBreakDuration * 60),
        type: state.mode,
      });

      // Update task pomodoro count
      if (state.mode === 'work' && state.currentTaskId) {
        const task = await TaskService.getById(state.currentTaskId);
        if (task) {
          await TaskService.update(state.currentTaskId, {
            pomodoroCount: task.pomodoroCount + 1,
          });
        }
      }
    } catch (error) {
      console.error('Failed to save timer session:', error);
    }

    // Show notification
    if (settings.enableNotifications && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification(
          state.mode === 'work' ? 'Work session completed!' : 'Break completed!',
          {
            body: state.mode === 'work' ? 'Time for a break!' : 'Time to get back to work!',
            icon: '/icons/icon-192.png',
          }
        );
      }
    }

    // Show toast
    toast({
      title: state.mode === 'work' ? 'Work session completed!' : 'Break completed!',
      description: state.mode === 'work' ? 'Time for a break!' : 'Time to get back to work!',
    });

    // Switch modes
    if (state.mode === 'work') {
      const newSessionsCompleted = state.sessionsCompleted + 1;
      const isLongBreak = newSessionsCompleted % settings.pomodorosUntilLongBreak === 0;
      
      setState(prev => ({
        ...prev,
        mode: 'break',
        sessionsCompleted: newSessionsCompleted,
        timeLeft: isLongBreak ? settings.longBreakDuration * 60 : settings.shortBreakDuration * 60,
      }));
    } else {
      setState(prev => ({
        ...prev,
        mode: 'work',
        timeLeft: settings.workDuration * 60,
      }));
    }
  };

  const startTimer = () => {
    setState(prev => ({ ...prev, isRunning: true }));
  };

  const pauseTimer = () => {
    setState(prev => ({ ...prev, isRunning: false }));
  };

  const resetTimer = () => {
    setState(prev => ({
      ...prev,
      isRunning: false,
      timeLeft: prev.mode === 'work' ? settings.workDuration * 60 : 
                (prev.sessionsCompleted % settings.pomodorosUntilLongBreak === 0 ? 
                 settings.longBreakDuration * 60 : settings.shortBreakDuration * 60),
    }));
  };

  const setCurrentTask = (taskId: string | null) => {
    setState(prev => ({ ...prev, currentTaskId: taskId }));
  };

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return {
    ...state,
    settings,
    startTimer,
    pauseTimer,
    resetTimer,
    setCurrentTask,
    formatTime: (seconds?: number) => formatTime(seconds ?? state.timeLeft),
  };
}
