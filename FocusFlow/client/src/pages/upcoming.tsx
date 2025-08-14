import { useState } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { useTimer } from "@/hooks/use-timer";
import { TaskItem } from "@/components/task/task-item";
import { TaskEditor } from "@/components/task/task-editor";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, CalendarDays, Clock } from "lucide-react";
import { 
  format, 
  isThisWeek, 
  isThisMonth, 
  isAfter,
  addWeeks,
  addMonths,
  startOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isSameMonth,
  isSameWeek,
  isWithinInterval
} from "date-fns";
import type { Task } from "@/types";

// Helper functions for time periods
const isNextWeek = (date: Date) => {
  const today = new Date();
  const nextWeekStart = startOfWeek(addWeeks(today, 1), { weekStartsOn: 1 });
  const nextWeekEnd = endOfWeek(addWeeks(today, 1), { weekStartsOn: 1 });
  return isWithinInterval(date, { start: nextWeekStart, end: nextWeekEnd });
};

const isNextMonth = (date: Date) => {
  const today = new Date();
  const nextMonth = addMonths(today, 1);
  return isSameMonth(date, nextMonth);
};

export default function Upcoming() {
  const { tasks } = useTasks();
  const { setCurrentTask } = useTimer();
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Filter upcoming tasks (future tasks that are not completed)
  const upcomingTasks = tasks.filter(task => {
    if (task.completed || !task.dueDate) return false;
    const dueDate = new Date(task.dueDate);
    const today = startOfDay(new Date());
    return isAfter(dueDate, today);
  }).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());

  // Group tasks by time periods
  const groupTasksByPeriod = (tasks: Task[]) => {
    const today = new Date();
    
    const thisWeek = tasks.filter(task => {
      const dueDate = new Date(task.dueDate!);
      return isThisWeek(dueDate, { weekStartsOn: 1 }); // Monday start
    });

    const nextWeek = tasks.filter(task => {
      const dueDate = new Date(task.dueDate!);
      return isNextWeek(dueDate, { weekStartsOn: 1 });
    });

    const thisMonth = tasks.filter(task => {
      const dueDate = new Date(task.dueDate!);
      return isThisMonth(dueDate) && !isThisWeek(dueDate, { weekStartsOn: 1 });
    });

    const nextMonth = tasks.filter(task => {
      const dueDate = new Date(task.dueDate!);
      return isNextMonth(dueDate);
    });

    const later = tasks.filter(task => {
      const dueDate = new Date(task.dueDate!);
      return isAfter(dueDate, addMonths(today, 1));
    });

    return { thisWeek, nextWeek, thisMonth, nextMonth, later };
  };

  const periodGroups = groupTasksByPeriod(upcomingTasks);

  const handleStartTimer = (task: Task) => {
    setCurrentTask(task.id);
  };

  const renderTaskGroup = (
    title: string, 
    tasks: Task[], 
    icon: React.ReactNode,
    subtitle?: string
  ) => {
    if (tasks.length === 0) return null;

    return (
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-base">
            {icon}
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <span>{title}</span>
                <Badge variant="secondary">{tasks.length}</Badge>
              </div>
              {subtitle && (
                <p className="text-sm font-normal text-slate-500 mt-1">{subtitle}</p>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Group tasks by date within the period */}
          {Object.entries(
            tasks.reduce((groups, task) => {
              const dateKey = format(new Date(task.dueDate!), "yyyy-MM-dd");
              if (!groups[dateKey]) {
                groups[dateKey] = [];
              }
              groups[dateKey].push(task);
              return groups;
            }, {} as Record<string, Task[]>)
          ).map(([dateKey, dateTasks]) => (
            <div key={dateKey}>
              <div className="flex items-center space-x-2 mb-3">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">
                  {format(new Date(dateKey), "EEEE, MMMM d")}
                </span>
                <Badge variant="outline" className="text-xs">
                  {dateTasks.length}
                </Badge>
              </div>
              <div className="space-y-3 ml-6">
                {dateTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onEdit={setEditingTask}
                    onStartTimer={handleStartTimer}
                  />
                ))}
              </div>
            </div>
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
            <h2 className="text-2xl font-bold text-slate-900">Upcoming</h2>
            <span className="text-sm text-slate-500">
              Future tasks and deadlines
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            <Badge variant="secondary">
              {upcomingTasks.length} upcoming tasks
            </Badge>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto p-6">
        {upcomingTasks.length === 0 ? (
          <div className="text-center py-12">
            <CalendarDays className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              No upcoming tasks
            </h3>
            <p className="text-slate-500">
              You're all caught up! Add some future tasks to stay organized.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {renderTaskGroup(
              "This Week",
              periodGroups.thisWeek,
              <Clock className="h-4 w-4 text-blue-500" />,
              `${format(new Date(), "MMMM d")} - ${format(addWeeks(new Date(), 1), "MMMM d")}`
            )}
            
            {renderTaskGroup(
              "Next Week",
              periodGroups.nextWeek,
              <Clock className="h-4 w-4 text-green-500" />,
              `${format(addWeeks(new Date(), 1), "MMMM d")} - ${format(addWeeks(new Date(), 2), "MMMM d")}`
            )}
            
            {renderTaskGroup(
              "This Month",
              periodGroups.thisMonth,
              <Calendar className="h-4 w-4 text-amber-500" />,
              `Rest of ${format(new Date(), "MMMM yyyy")}`
            )}
            
            {renderTaskGroup(
              "Next Month",
              periodGroups.nextMonth,
              <Calendar className="h-4 w-4 text-purple-500" />,
              format(addMonths(new Date(), 1), "MMMM yyyy")
            )}
            
            {renderTaskGroup(
              "Later",
              periodGroups.later,
              <CalendarDays className="h-4 w-4 text-slate-500" />,
              "Beyond next month"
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
