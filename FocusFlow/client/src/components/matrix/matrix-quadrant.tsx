import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { TaskItem } from "@/components/task/task-item";
import { TaskEditor } from "@/components/task/task-editor";
import { useTimer } from "@/hooks/use-timer";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

interface MatrixQuadrantProps {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  tasks: Task[];
  isActive: boolean;
  onDragOver: () => void;
  onDragLeave: () => void;
  onDrop: () => void;
  onTaskDragStart: (task: Task) => void;
  onDragEnd: () => void;
}

export function MatrixQuadrant({
  id,
  title,
  subtitle,
  color,
  tasks,
  isActive,
  onDragOver,
  onDragLeave,
  onDrop,
  onTaskDragStart,
  onDragEnd,
}: MatrixQuadrantProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const { setCurrentTask } = useTimer();

  const getColorClasses = (color: string) => {
    const colorMap = {
      red: {
        bg: 'bg-red-50',
        border: 'border-red-200',
        header: 'text-red-700',
        badge: 'bg-red-100 text-red-600',
        active: 'bg-red-100',
      },
      amber: {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        header: 'text-amber-700',
        badge: 'bg-amber-100 text-amber-600',
        active: 'bg-amber-100',
      },
      blue: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        header: 'text-blue-700',
        badge: 'bg-blue-100 text-blue-600',
        active: 'bg-blue-100',
      },
      gray: {
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        header: 'text-gray-700',
        badge: 'bg-gray-100 text-gray-600',
        active: 'bg-gray-100',
      },
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.gray;
  };

  const colors = getColorClasses(color);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    onDragOver();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    onDrop();
  };

  const handleStartTimer = (task: Task) => {
    setCurrentTask(task.id);
  };

  return (
    <>
      <div
        className={cn(
          "rounded-xl p-4 border-2 transition-colors",
          colors.bg,
          colors.border,
          isActive && colors.active
        )}
        onDragOver={handleDragOver}
        onDragLeave={onDragLeave}
        onDrop={handleDrop}
        data-testid={`quadrant-${id}`}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className={cn("font-semibold", colors.header)}>{title}</h3>
            <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
          </div>
          <Badge 
            variant="secondary" 
            className={cn("text-xs", colors.badge)}
          >
            {tasks.length}
          </Badge>
        </div>
        
        <div className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto">
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-sm">No tasks in this quadrant</p>
              <p className="text-xs mt-1">Drag tasks here to organize them</p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onEdit={setEditingTask}
                onStartTimer={handleStartTimer}
                draggable
                onDragStart={onTaskDragStart}
                className={cn(
                  "transition-opacity",
                  colors.border
                )}
              />
            ))
          )}
        </div>
      </div>

      <TaskEditor
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
      />
    </>
  );
}
