import { createClient } from '@supabase/supabase-js';
import type { Task, Project, TimerSession } from '@/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export class SyncService {
  static isEnabled(): boolean {
    return supabase !== null;
  }

  static async syncTasks(localTasks: Task[]): Promise<Task[]> {
    if (!supabase) return localTasks;

    try {
      // Get remote tasks
      const { data: remoteTasks, error } = await supabase
        .from('tasks')
        .select('*');

      if (error) throw error;

      // Simple last-write-wins conflict resolution
      const syncedTasks = [...localTasks];
      
      for (const remoteTask of remoteTasks || []) {
        const localTaskIndex = syncedTasks.findIndex(t => t.id === remoteTask.id);
        
        if (localTaskIndex === -1) {
          // Remote task doesn't exist locally, add it
          syncedTasks.push(remoteTask);
        } else {
          // Task exists in both, use the one with later updatedAt
          const localTask = syncedTasks[localTaskIndex];
          if (new Date(remoteTask.updatedAt) > new Date(localTask.updatedAt)) {
            syncedTasks[localTaskIndex] = remoteTask;
          }
        }
      }

      // Upload local changes to remote
      for (const localTask of localTasks) {
        const remoteTask = remoteTasks?.find(t => t.id === localTask.id);
        
        if (!remoteTask || new Date(localTask.updatedAt) > new Date(remoteTask.updatedAt)) {
          await supabase
            .from('tasks')
            .upsert(localTask);
        }
      }

      return syncedTasks;
    } catch (error) {
      console.error('Sync failed:', error);
      return localTasks;
    }
  }

  static async syncProjects(localProjects: Project[]): Promise<Project[]> {
    if (!supabase) return localProjects;

    try {
      const { data: remoteProjects, error } = await supabase
        .from('projects')
        .select('*');

      if (error) throw error;

      const syncedProjects = [...localProjects];
      
      for (const remoteProject of remoteProjects || []) {
        const localProjectIndex = syncedProjects.findIndex(p => p.id === remoteProject.id);
        
        if (localProjectIndex === -1) {
          syncedProjects.push(remoteProject);
        }
      }

      // Upload local projects
      for (const localProject of localProjects) {
        const remoteProject = remoteProjects?.find(p => p.id === localProject.id);
        
        if (!remoteProject) {
          await supabase
            .from('projects')
            .insert(localProject);
        }
      }

      return syncedProjects;
    } catch (error) {
      console.error('Project sync failed:', error);
      return localProjects;
    }
  }
}
