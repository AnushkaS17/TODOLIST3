import { EisenhowerBoard } from "@/components/matrix/eisenhower-board";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Filter, List, Grid3x3, Info } from "lucide-react";
import { useState } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Matrix() {
  const { tasks } = useTasks();
  const [searchQuery, setSearchQuery] = useState("");

  // Count tasks in each quadrant
  const quadrantCounts = {
    do: tasks.filter(t => t.quadrant === 'do' && !t.completed).length,
    plan: tasks.filter(t => t.quadrant === 'plan' && !t.completed).length,
    delegate: tasks.filter(t => t.quadrant === 'delegate' && !t.completed).length,
    delete: tasks.filter(t => t.quadrant === 'delete' && !t.completed).length,
  };

  const totalTasks = Object.values(quadrantCounts).reduce((sum, count) => sum + count, 0);
  const unassignedTasks = tasks.filter(t => !t.quadrant && !t.completed).length;

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-slate-900">Eisenhower Matrix</h2>
            <span className="text-sm text-slate-500">
              Organize tasks by urgency and importance
            </span>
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
                data-testid="input-search-matrix"
              />
            </div>
            
            {/* View Options */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Button
                variant="default"
                size="sm"
                className="px-3 py-1.5"
                data-testid="button-matrix-view"
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="px-3 py-1.5"
                data-testid="button-list-view"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
            
            <Button variant="outline" data-testid="button-matrix-filter">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>

        {/* Matrix Stats */}
        <div className="flex items-center space-x-6 mt-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-200 rounded-full"></div>
            <span className="text-sm text-slate-600">Do Now</span>
            <Badge variant="secondary" className="bg-red-100 text-red-600">
              {quadrantCounts.do}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-amber-200 rounded-full"></div>
            <span className="text-sm text-slate-600">Schedule</span>
            <Badge variant="secondary" className="bg-amber-100 text-amber-600">
              {quadrantCounts.plan}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-200 rounded-full"></div>
            <span className="text-sm text-slate-600">Delegate</span>
            <Badge variant="secondary" className="bg-blue-100 text-blue-600">
              {quadrantCounts.delegate}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-200 rounded-full"></div>
            <span className="text-sm text-slate-600">Eliminate</span>
            <Badge variant="secondary" className="bg-gray-100 text-gray-600">
              {quadrantCounts.delete}
            </Badge>
          </div>
          
          {unassignedTasks > 0 && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-slate-200 rounded-full"></div>
              <span className="text-sm text-slate-600">Unassigned</span>
              <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                {unassignedTasks}
              </Badge>
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-hidden">
        {unassignedTasks > 0 && (
          <div className="p-6 pb-0">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                You have {unassignedTasks} unassigned task{unassignedTasks !== 1 ? 's' : ''}. 
                Visit your Inbox to assign them to quadrants, or they'll be auto-assigned based on priority and due date.
              </AlertDescription>
            </Alert>
          </div>
        )}
        
        {totalTasks === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Grid3x3 className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                No tasks in matrix
              </h3>
              <p className="text-slate-500">
                Add some tasks to see them organized by the Eisenhower Matrix.
              </p>
            </div>
          </div>
        ) : (
          <EisenhowerBoard />
        )}
      </main>
    </>
  );
}
