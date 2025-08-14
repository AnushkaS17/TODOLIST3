import type { Task, QuadrantType } from '@/types';
import { isToday, isBefore, addDays } from 'date-fns';

export function suggestQuadrant(task: Partial<Task>): QuadrantType {
  const isUrgent = isTaskUrgent(task);
  const isImportant = isTaskImportant(task);

  if (isUrgent && isImportant) return 'do';
  if (!isUrgent && isImportant) return 'plan';
  if (isUrgent && !isImportant) return 'delegate';
  return 'delete';
}

function isTaskUrgent(task: Partial<Task>): boolean {
  // Check due date urgency
  if (task.dueDate) {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    const tomorrow = addDays(today, 1);
    
    // Due today or overdue
    if (isBefore(dueDate, tomorrow)) return true;
    
    // Due within 2 days for high priority tasks
    if (task.priority === 'high' && isBefore(dueDate, addDays(today, 2))) return true;
  }

  // High priority tasks are generally urgent
  if (task.priority === 'high') return true;

  return false;
}

function isTaskImportant(task: Partial<Task>): boolean {
  // High and medium priority tasks are important
  if (task.priority === 'high' || task.priority === 'medium') return true;

  // Tasks with many subtasks are likely important
  if (task.subtasks && task.subtasks.length > 3) return true;

  // Tasks with work-related tags are important
  if (task.tags && task.tags.some(tag => 
    ['work', 'project', 'business', 'client', 'meeting'].includes(tag.toLowerCase())
  )) return true;

  // Tasks with estimated high pomodoro count are important
  if (task.estimatedPomodoros && task.estimatedPomodoros > 4) return true;

  return false;
}

export function suggestPriority(task: Partial<Task>): 'low' | 'medium' | 'high' {
  let score = 0;

  // Due date scoring
  if (task.dueDate) {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    
    if (isToday(dueDate) || isBefore(dueDate, today)) score += 3;
    else if (isBefore(dueDate, addDays(today, 2))) score += 2;
    else if (isBefore(dueDate, addDays(today, 7))) score += 1;
  }

  // Subtask complexity
  if (task.subtasks && task.subtasks.length > 0) {
    score += Math.min(task.subtasks.length / 2, 2);
  }

  // Tag-based scoring
  if (task.tags) {
    const highPriorityTags = ['urgent', 'important', 'critical', 'deadline', 'client'];
    const mediumPriorityTags = ['work', 'project', 'meeting', 'business'];
    
    if (task.tags.some(tag => highPriorityTags.includes(tag.toLowerCase()))) score += 2;
    else if (task.tags.some(tag => mediumPriorityTags.includes(tag.toLowerCase()))) score += 1;
  }

  // Estimated effort
  if (task.estimatedPomodoros) {
    if (task.estimatedPomodoros > 6) score += 2;
    else if (task.estimatedPomodoros > 3) score += 1;
  }

  // Convert score to priority
  if (score >= 4) return 'high';
  if (score >= 2) return 'medium';
  return 'low';
}

export function calculateProductivityScore(sessions: Array<{ duration: number; type: string }>): number {
  const workSessions = sessions.filter(s => s.type === 'work');
  const totalWorkTime = workSessions.reduce((sum, s) => sum + s.duration, 0);
  const pomodorosCompleted = workSessions.length;
  
  // Base score from completed pomodoros
  let score = pomodorosCompleted * 10;
  
  // Bonus for consistency (completing full 25-minute sessions)
  const fullSessions = workSessions.filter(s => s.duration >= 1500); // 25 minutes
  score += fullSessions.length * 5;
  
  // Bonus for total focus time
  score += Math.floor(totalWorkTime / 300); // 5 minutes = 1 point
  
  return Math.min(score, 100); // Cap at 100
}
