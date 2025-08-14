import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { MoreVertical, Calendar, Clock } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTasks } from "@/hooks/use-tasks";
import { format, isToday, isTomorrow, isPast } from "date-fns";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

interface TaskItemProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onStartTimer?: (task: Task) => void;
  draggable?: boolean;
  onDragStart?: (task: Task) => void;
  className?: string;
}

export function TaskItem({ 
  task, 
  onEdit, 
  onStartTimer, 
  draggable = false,
  onDragStart,
  className 
}: TaskItemProps) {
  const { updateTask, deleteTask } = useTasks();
  const [isDragging, setIsDragging] = useState(false);

  const handleToggleComplete = () => {
    updateTask({
      id: task.id,
      updates: { completed: !task.completed }
    });
  };

  const handleDragStart = (e: React.DragEvent) => {
    if (!draggable) return;
    setIsDragging(true);
    e.dataTransfer.setData('application/json', JSON.stringify({
      id: task.id,
      type: 'task',
      quadrant: task.quadrant
    }));
    onDragStart?.(task);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const formatDueDate = (dueDate: Date) => {
    if (isToday(dueDate)) return "Today";
    if (isTomorrow(dueDate)) return "Tomorrow";
    return format(dueDate, "MMM d");
  };

  const getDueDateColor = (dueDate: Date) => {
    if (isPast(dueDate)) return "text-red-600";
    if (isToday(dueDate)) return "text-orange-600";
    return "text-slate-500";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-600';
      case 'medium': return 'bg-amber-100 text-amber-600';
      case 'low': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div
      className={cn(
        "bg-white border rounded-lg p-3 shadow-sm hover:shadow-md transition-all",
        draggable && "cursor-move",
        isDragging && "opacity-50",
        task.completed && "opacity-60",
        className
      )}
      draggable={draggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      data-testid={`task-item-${task.id}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <Checkbox
            checked={task.completed}
            onCheckedChange={handleToggleComplete}
            className="mt-0.5"
            data-testid={`checkbox-task-${task.id}`}
          />
          
          <div className="flex-1 min-w-0">
            <h4 
              className={cn(
                "font-medium text-slate-900 text-sm",
                task.completed && "line-through text-slate-500"
              )}
            >
              {task.title}
            </h4>
            
            {task.description && (
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                {task.description}
              </p>
            )}
            
            {task.dueDate && (
              <div className={cn(
                "flex items-center space-x-1 mt-2 text-xs",
                getDueDateColor(new Date(task.dueDate))
              )}>
                <Calendar className="h-3 w-3" />
                <span>Due: {formatDueDate(new Date(task.dueDate))}</span>
              </div>
            )}
            
            <div className="flex items-center space-x-2 mt-2">
              <Badge 
                variant="secondary" 
                className={cn("text-xs", getPriorityColor(task.priority))}
              >
                {task.priority}
              </Badge>
              
              {task.tags && task.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  #{tag}
                </Badge>
              ))}
              
              {task.pomodoroCount > 0 && (
                <div className="flex items-center space-x-1 text-xs text-slate-500">
                  <Clock className="h-3 w-3" />
                  <span>{task.pomodoroCount} pomodoros</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-auto p-1"
              data-testid={`button-task-menu-${task.id}`}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onEdit && (
              <DropdownMenuItem onClick={() => onEdit(task)}>
                Edit
              </DropdownMenuItem>
            )}
            {onStartTimer && (
              <DropdownMenuItem onClick={() => onStartTimer(task)}>
                Start Timer
              </DropdownMenuItem>
            )}
            <DropdownMenuItem 
              onClick={() => deleteTask(task.id)}
              className="text-red-600"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
