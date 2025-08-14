import { useState } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { useTimer } from "@/hooks/use-timer";
import { TaskItem } from "@/components/task/task-item";
import { TaskEditor } from "@/components/task/task-editor";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { format, isToday, isPast, parseISO } from "date-fns";
import type { Task } from "@/types";

export default function Today() {
  const { tasks } = useTasks();
  const { setCurrentTask } = useTimer();
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Filter tasks for today
  const todayTasks = tasks.filter(task => {
    if (task.completed || !task.dueDate) return false;
    return isToday(new Date(task.dueDate));
  });

  // Separate overdue tasks
  const overdueTasks = tasks.filter(task => {
    if (task.completed || !task.dueDate) return false;
    return isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
  });

  // Group today tasks by time
  const groupTasksByTime = (tasks: Task[]) => {
    const morning = tasks.filter(task => {
      const date = new Date(task.dueDate!);
      const hour = date.getHours();
      return hour < 12;
    });

    const afternoon = tasks.filter(task => {
      const date = new Date(task.dueDate!);
      const hour = date.getHours();
      return hour >= 12 && hour < 17;
    });

    const evening = tasks.filter(task => {
      const date = new Date(task.dueDate!);
      const hour = date.getHours();
      return hour >= 17;
    });

    const noTime = tasks.filter(task => {
      const date = new Date(task.dueDate!);
      return date.getHours() === 0 && date.getMinutes() === 0;
    });

    return { morning, afternoon, evening, noTime };
  };

  const timeGroups = groupTasksByTime(todayTasks);
  const completedToday = tasks.filter(task => 
    task.completed && task.dueDate && isToday(new Date(task.dueDate))
  ).length;

  const totalToday = todayTasks.length + completedToday;
  const progressPercentage = totalToday > 0 ? (completedToday / totalToday) * 100 : 0;

  const handleStartTimer = (task: Task) => {
    setCurrentTask(task.id);
  };

  const renderTaskGroup = (title: string, tasks: Task[], icon: React.ReactNode) => {
    if (tasks.length === 0) return null;

    return (
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-base">
            {icon}
            <span>{title}</span>
            <Badge variant="secondary">{tasks.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onEdit={setEditingTask}
              onStartTimer={handleStartTimer}
            />
          ))}
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-slate-900">Today</h2>
            <span className="text-sm text-slate-500">
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            <Badge variant={overdueTasks.length > 0 ? "destructive" : "secondary"}>
              {overdueTasks.length} overdue
            </Badge>
            <Badge variant="secondary">
              {todayTasks.length} due today
            </Badge>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto p-6">
        {/* Progress Overview */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <span>Today's Progress</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">
                  {completedToday} of {totalToday} tasks completed
                </span>
                <span className="font-medium">{Math.round(progressPercentage)}%</span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Overdue Tasks */}
        {overdueTasks.length > 0 && (
          <Card className="mb-6 border-red-200">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-base text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>Overdue</span>
                <Badge variant="destructive">{overdueTasks.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {overdueTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onEdit={setEditingTask}
                  onStartTimer={handleStartTimer}
                />
              ))}
            </CardContent>
          </Card>
        )}

        {/* Today's Tasks by Time */}
        {todayTasks.length === 0 && overdueTasks.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No tasks due today
            </h3>
            <p className="text-slate-500">
              Enjoy your free time or add some tasks to stay productive!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {renderTaskGroup(
              "Morning",
              timeGroups.morning,
              <Clock className="h-4 w-4 text-orange-500" />
            )}
            
            {renderTaskGroup(
              "Afternoon", 
              timeGroups.afternoon,
              <Clock className="h-4 w-4 text-blue-500" />
            )}
            
            {renderTaskGroup(
              "Evening",
              timeGroups.evening,
              <Clock className="h-4 w-4 text-purple-500" />
            )}
            
            {renderTaskGroup(
              "All Day",
              timeGroups.noTime,
              <Calendar className="h-4 w-4 text-slate-500" />
            )}
          </div>
        )}
      </main>

      <TaskEditor
        task={editingTask}
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
      />
    </>
  );
}
