import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TaskService } from '@/lib/db/schema';
import { SyncService } from '@/lib/sync/supabase';
import type { Task, InsertTask } from '@/types';
import { useToast } from '@/hooks/use-toast';

export function useTasks() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['/api/tasks'],
    queryFn: async () => {
      const localTasks = await TaskService.getAll();
      
      // Try to sync if enabled
      try {
        return await SyncService.syncTasks(localTasks);
      } catch (error) {
        console.warn('Sync failed, using local data:', error);
        return localTasks;
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: async (task: InsertTask) => {
      return await TaskService.create(task);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        title: "Task created",
        description: "Your task has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<InsertTask> }) => {
      return await TaskService.update(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await TaskService.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        title: "Task deleted",
        description: "Your task has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    tasks: query.data || [],
    isLoading: query.isLoading,
    createTask: createMutation.mutate,
    updateTask: updateMutation.mutate,
    deleteTask: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

export function useTasksByQuadrant(quadrant: string) {
  return useQuery({
    queryKey: ['/api/tasks', 'quadrant', quadrant],
    queryFn: () => TaskService.getByQuadrant(quadrant),
  });
}

export function useTodayTasks() {
  return useQuery({
    queryKey: ['/api/tasks', 'today'],
    queryFn: () => TaskService.getTodayTasks(),
  });
}

export function useUpcomingTasks() {
  return useQuery({
    queryKey: ['/api/tasks', 'upcoming'],
    queryFn: () => TaskService.getUpcomingTasks(),
  });
}
