import Dexie, { type Table } from 'dexie';
import type { Task, Project, TimerSession, Settings } from '@/types';

export class FocusFlowDB extends Dexie {
  tasks!: Table<Task>;
  projects!: Table<Project>;
  timerSessions!: Table<TimerSession>;
  settings!: Table<Settings>;

  constructor() {
    super('FocusFlowDB');
    
    this.version(1).stores({
      tasks: 'id, title, completed, priority, dueDate, projectId, quadrant, createdAt',
      projects: 'id, name, createdAt',
      timerSessions: 'id, taskId, completedAt',
      settings: 'id'
    });
  }
}

export const db = new FocusFlowDB();

// Initialize default settings
db.on('ready', async () => {
  const settingsCount = await db.settings.count();
  if (settingsCount === 0) {
    await db.settings.add({
      id: 'user_settings',
      workDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      pomodorosUntilLongBreak: 4,
      enableNotifications: true,
      enableSounds: true,
      theme: 'system',
      syncEnabled: false,
    });
  }
});
