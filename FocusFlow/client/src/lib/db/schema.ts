import { db } from './index';
import type { Task, Project, TimerSession, Settings, InsertTask, InsertProject, InsertTimerSession } from '@/types';

export class TaskService {
  static async getAll(): Promise<Task[]> {
    return await db.tasks.toArray();
  }

  static async getById(id: string): Promise<Task | undefined> {
    return await db.tasks.get(id);
  }

  static async create(task: InsertTask): Promise<Task> {
    const id = crypto.randomUUID();
    const now = new Date();
    const newTask: Task = {
      ...task,
      id,
      description: task.description ?? null,
      tags: task.tags ?? null,
      subtasks: task.subtasks ?? null,
      createdAt: now,
      updatedAt: now,
    };
    await db.tasks.add(newTask);
    return newTask;
  }

  static async update(id: string, updates: Partial<InsertTask>): Promise<Task | undefined> {
    const existing = await db.tasks.get(id);
    if (!existing) return undefined;

    const updated: Task = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    await db.tasks.put(updated);
    return updated;
  }

  static async delete(id: string): Promise<boolean> {
    const count = await db.tasks.where('id').equals(id).delete();
    return count > 0;
  }

  static async getByQuadrant(quadrant: string): Promise<Task[]> {
    return await db.tasks.where('quadrant').equals(quadrant).toArray();
  }

  static async getByProject(projectId: string): Promise<Task[]> {
    return await db.tasks.where('projectId').equals(projectId).toArray();
  }

  static async getTodayTasks(): Promise<Task[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await db.tasks
      .where('dueDate')
      .between(today, tomorrow)
      .toArray();
  }

  static async getUpcomingTasks(): Promise<Task[]> {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    return await db.tasks
      .where('dueDate')
      .above(today)
      .toArray();
  }
}

export class ProjectService {
  static async getAll(): Promise<Project[]> {
    return await db.projects.toArray();
  }

  static async create(project: InsertProject): Promise<Project> {
    const id = crypto.randomUUID();
    const newProject: Project = {
      ...project,
      id,
      description: project.description ?? null,
      color: project.color ?? "#6366F1",
      createdAt: new Date(),
    };
    await db.projects.add(newProject);
    return newProject;
  }

  static async delete(id: string): Promise<boolean> {
    const count = await db.projects.where('id').equals(id).delete();
    return count > 0;
  }
}

export class TimerSessionService {
  static async getAll(): Promise<TimerSession[]> {
    return await db.timerSessions.toArray();
  }

  static async create(session: InsertTimerSession): Promise<TimerSession> {
    const id = crypto.randomUUID();
    const newSession: TimerSession = {
      ...session,
      id,
      taskId: session.taskId ?? null,
      completedAt: new Date(),
    };
    await db.timerSessions.add(newSession);
    return newSession;
  }

  static async getTodaySessions(): Promise<TimerSession[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await db.timerSessions
      .where('completedAt')
      .between(today, tomorrow)
      .toArray();
  }
}

export class SettingsService {
  static async get(): Promise<Settings> {
    const settings = await db.settings.get('user_settings');
    if (!settings) {
      throw new Error('Settings not found');
    }
    return settings;
  }

  static async update(updates: Partial<Settings>): Promise<Settings> {
    const existing = await this.get();
    const updated = { ...existing, ...updates };
    await db.settings.put(updated);
    return updated;
  }
}
