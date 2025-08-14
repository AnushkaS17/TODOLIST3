export * from "@shared/schema";

export interface DragItem {
  id: string;
  type: 'task';
  quadrant: string;
}

export interface TimerState {
  isRunning: boolean;
  timeLeft: number;
  mode: 'work' | 'break';
  currentTaskId: string | null;
  sessionsCompleted: number;
}

export interface TaskFilters {
  project?: string;
  priority?: string;
  tags?: string[];
  completed?: boolean;
  dueDate?: 'today' | 'upcoming' | 'overdue';
}
