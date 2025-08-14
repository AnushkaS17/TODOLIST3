import { TaskService, ProjectService, TimerSessionService } from './db/schema';
import type { InsertTask, InsertProject, InsertTimerSession } from '@/types';
import { addDays, addHours, subDays, subHours } from 'date-fns';

export async function seedDatabase(): Promise<void> {
  try {
    console.log('Seeding database with sample data...');

    // Clear existing data
    const existingTasks = await TaskService.getAll();
    const existingProjects = await ProjectService.getAll();
    
    if (existingTasks.length > 0 || existingProjects.length > 0) {
      console.log('Database already contains data, skipping seed');
      return;
    }

    // Create sample projects
    const projects: InsertProject[] = [
      {
        name: 'Website Redesign',
        color: '#3B82F6',
        description: 'Complete overhaul of the company website'
      },
      {
        name: 'Marketing Campaign',
        color: '#10B981',
        description: 'Q1 marketing campaign planning and execution'
      },
      {
        name: 'Mobile App',
        color: '#8B5CF6',
        description: 'Development of the mobile application'
      }
    ];

    const createdProjects = await Promise.all(
      projects.map(project => ProjectService.create(project))
    );

    // Create sample tasks
    const now = new Date();
    const tasks: InsertTask[] = [
      // Do Now (Urgent & Important)
      {
        title: 'Fix critical checkout bug',
        description: 'Users cannot complete purchases due to payment processing error',
        priority: 'high',
        dueDate: addHours(now, 2),
        projectId: createdProjects[0].id,
        tags: ['bug', 'urgent', 'ecommerce'],
        quadrant: 'do',
        estimatedPomodoros: 3,
        completed: false,
        pomodoroCount: 1,
        subtasks: [
          { id: '1', title: 'Investigate error logs', completed: true },
          { id: '2', title: 'Identify root cause', completed: false },
          { id: '3', title: 'Implement fix', completed: false },
          { id: '4', title: 'Test payment flow', completed: false }
        ]
      },
      {
        title: 'Client presentation preparation',
        description: 'Prepare slides and demo for tomorrow\'s client meeting',
        priority: 'high',
        dueDate: addHours(now, 18),
        projectId: createdProjects[1].id,
        tags: ['presentation', 'client', 'meeting'],
        quadrant: 'do',
        estimatedPomodoros: 4,
        completed: false,
        pomodoroCount: 2,
        subtasks: []
      },

      // Plan (Important, Not Urgent)
      {
        title: 'Q2 roadmap planning',
        description: 'Define goals and milestones for the next quarter',
        priority: 'high',
        dueDate: addDays(now, 7),
        projectId: createdProjects[0].id,
        tags: ['planning', 'roadmap', 'strategy'],
        quadrant: 'plan',
        estimatedPomodoros: 6,
        completed: false,
        pomodoroCount: 0,
        subtasks: [
          { id: '1', title: 'Review Q1 achievements', completed: false },
          { id: '2', title: 'Gather team input', completed: false },
          { id: '3', title: 'Draft initial roadmap', completed: false }
        ]
      },
      {
        title: 'Learn React Server Components',
        description: 'Study the new React Server Components architecture',
        priority: 'medium',
        dueDate: addDays(now, 14),
        tags: ['learning', 'react', 'development'],
        quadrant: 'plan',
        estimatedPomodoros: 8,
        completed: false,
        pomodoroCount: 3,
        subtasks: []
      },
      {
        title: 'Code review guidelines',
        description: 'Establish team standards for code reviews',
        priority: 'medium',
        dueDate: addDays(now, 10),
        projectId: createdProjects[2].id,
        tags: ['process', 'code-review', 'documentation'],
        quadrant: 'plan',
        estimatedPomodoros: 2,
        completed: false,
        pomodoroCount: 0,
        subtasks: []
      },

      // Delegate (Urgent, Not Important)
      {
        title: 'Update team calendar',
        description: 'Add all upcoming meetings and deadlines',
        priority: 'low',
        dueDate: addHours(now, 6),
        tags: ['admin', 'calendar', 'coordination'],
        quadrant: 'delegate',
        estimatedPomodoros: 1,
        completed: false,
        pomodoroCount: 0,
        subtasks: []
      },
      {
        title: 'Book conference room for next week',
        description: 'Reserve the main conference room for client meetings',
        priority: 'low',
        dueDate: addDays(now, 1),
        tags: ['admin', 'booking', 'meeting'],
        quadrant: 'delegate',
        estimatedPomodoros: 1,
        completed: false,
        pomodoroCount: 0,
        subtasks: []
      },

      // Delete (Neither Urgent nor Important)
      {
        title: 'Organize old project files',
        description: 'Clean up and archive files from completed projects',
        priority: 'low',
        dueDate: addDays(now, 30),
        tags: ['cleanup', 'organization', 'files'],
        quadrant: 'delete',
        estimatedPomodoros: 2,
        completed: false,
        pomodoroCount: 0,
        subtasks: []
      },
      {
        title: 'Research team building activities',
        description: 'Look into options for the next team outing',
        priority: 'low',
        tags: ['team', 'research', 'social'],
        quadrant: 'delete',
        estimatedPomodoros: 1,
        completed: false,
        pomodoroCount: 0,
        subtasks: []
      },

      // Completed tasks
      {
        title: 'Daily standup meeting',
        description: 'Team sync and progress updates',
        priority: 'medium',
        dueDate: subHours(now, 2),
        tags: ['meeting', 'standup', 'team'],
        quadrant: 'do',
        estimatedPomodoros: 1,
        completed: true,
        pomodoroCount: 1,
        subtasks: []
      },
      {
        title: 'Review pull requests',
        description: 'Review and approve pending PRs',
        priority: 'medium',
        dueDate: subHours(now, 4),
        projectId: createdProjects[2].id,
        tags: ['code-review', 'development'],
        quadrant: 'do',
        estimatedPomodoros: 2,
        completed: true,
        pomodoroCount: 2,
        subtasks: []
      },

      // Today's tasks
      {
        title: 'Send weekly report',
        description: 'Compile and send the weekly progress report to stakeholders',
        priority: 'medium',
        dueDate: addHours(now, 4),
        projectId: createdProjects[1].id,
        tags: ['report', 'communication', 'weekly'],
        quadrant: 'do',
        estimatedPomodoros: 2,
        completed: false,
        pomodoroCount: 0,
        subtasks: []
      },
      {
        title: 'Test mobile app beta',
        description: 'QA testing of the latest mobile app build',
        priority: 'high',
        dueDate: addHours(now, 8),
        projectId: createdProjects[2].id,
        tags: ['testing', 'mobile', 'qa'],
        quadrant: 'do',
        estimatedPomodoros: 3,
        completed: false,
        pomodoroCount: 1,
        subtasks: [
          { id: '1', title: 'Test login flow', completed: true },
          { id: '2', title: 'Test core features', completed: false },
          { id: '3', title: 'Test edge cases', completed: false },
          { id: '4', title: 'Document issues', completed: false }
        ]
      }
    ];

    const createdTasks = await Promise.all(
      tasks.map(task => TaskService.create(task))
    );

    // Create sample timer sessions (for completed pomodoros)
    const sessions: InsertTimerSession[] = [
      // Today's sessions
      {
        taskId: createdTasks[0].id,
        duration: 1500, // 25 minutes
        type: 'work'
      },
      {
        taskId: createdTasks[1].id,
        duration: 1500,
        type: 'work'
      },
      {
        taskId: createdTasks[1].id,
        duration: 1500,
        type: 'work'
      },
      {
        taskId: createdTasks[9].id, // Daily standup
        duration: 1500,
        type: 'work'
      },
      {
        taskId: createdTasks[10].id, // Review PRs
        duration: 1500,
        type: 'work'
      },
      {
        taskId: createdTasks[10].id,
        duration: 1500,
        type: 'work'
      },
      {
        taskId: createdTasks[13].id, // Mobile app testing
        duration: 1500,
        type: 'work'
      },

      // Previous days' sessions
      {
        taskId: createdTasks[3].id, // Learn React
        duration: 1500,
        type: 'work'
      },
      {
        taskId: createdTasks[3].id,
        duration: 1500,
        type: 'work'
      },
      {
        taskId: createdTasks[3].id,
        duration: 1500,
        type: 'work'
      }
    ];

    await Promise.all(
      sessions.map(session => TimerSessionService.create(session))
    );

    console.log('Database seeded successfully!');
    console.log(`Created ${createdProjects.length} projects`);
    console.log(`Created ${createdTasks.length} tasks`);
    console.log(`Created ${sessions.length} timer sessions`);

  } catch (error) {
    console.error('Failed to seed database:', error);
    throw error;
  }
}

// Helper function to seed data in development
export async function seedIfEmpty(): Promise<void> {
  try {
    const tasks = await TaskService.getAll();
    if (tasks.length === 0) {
      await seedDatabase();
    }
  } catch (error) {
    console.warn('Could not check for existing data:', error);
  }
}
