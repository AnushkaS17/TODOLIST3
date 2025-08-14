import { useTasks } from "@/hooks/use-tasks";
import { TaskItem } from "@/components/task/task-item";
import { TaskEditor } from "@/components/task/task-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, List, Grid3x3 } from "lucide-react";
import { useState } from "react";
import type { Task } from "@/types";

export default function Dashboard() {
  const { tasks } = useTasks();
  const [searchQuery, setSearchQuery] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  // Filter tasks for inbox (not completed, all quadrants)
  const inboxTasks = tasks.filter(task => {
    if (task.completed) return false;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    return true;
  });

  // Group tasks by priority
  const tasksByPriority = {
    high: inboxTasks.filter(t => t.priority === 'high'),
    medium: inboxTasks.filter(t => t.priority === 'medium'),
    low: inboxTasks.filter(t => t.priority === 'low'),
  };

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-slate-900">Inbox</h2>
            <Badge variant="secondary">{inboxTasks.length} tasks</Badge>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
                data-testid="input-search-tasks"
              />
            </div>
            
            {/* View Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="px-3 py-1.5"
                data-testid="button-view-list"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="px-3 py-1.5"
                data-testid="button-view-grid"
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
            </div>
            
            <Button variant="outline" data-testid="button-filter">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto p-6">
        {inboxTasks.length === 0 ? (
          <div className="text-center py-12">
            {searchQuery ? (
              <div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">
                  No tasks found
                </h3>
                <p className="text-slate-500">
                  Try adjusting your search query or clearing the filter.
                </p>
              </div>
            ) : (
              <div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">
                  Your inbox is empty
                </h3>
                <p className="text-slate-500">
                  Great job! You've completed all your tasks or haven't added any yet.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* High Priority Tasks */}
            {tasksByPriority.high.length > 0 && (
              <section>
                <div className="flex items-center space-x-2 mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">High Priority</h3>
                  <Badge className="bg-red-100 text-red-600">
                    {tasksByPriority.high.length}
                  </Badge>
                </div>
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
                  {tasksByPriority.high.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onEdit={setEditingTask}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Medium Priority Tasks */}
            {tasksByPriority.medium.length > 0 && (
              <section>
                <div className="flex items-center space-x-2 mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">Medium Priority</h3>
                  <Badge className="bg-amber-100 text-amber-600">
                    {tasksByPriority.medium.length}
                  </Badge>
                </div>
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
                  {tasksByPriority.medium.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onEdit={setEditingTask}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Low Priority Tasks */}
            {tasksByPriority.low.length > 0 && (
              <section>
                <div className="flex items-center space-x-2 mb-4">
                  <h3 className="text-lg font-semibold text-slate-900">Low Priority</h3>
                  <Badge className="bg-green-100 text-green-600">
                    {tasksByPriority.low.length}
                  </Badge>
                </div>
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
                  {tasksByPriority.low.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onEdit={setEditingTask}
                    />
                  ))}
                </div>
              </section>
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
