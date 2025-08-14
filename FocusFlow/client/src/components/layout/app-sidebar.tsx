import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Inbox, Calendar, CalendarDays, Grid3x3, Settings, Plus, Target } from "lucide-react";
import { useTasks } from "@/hooks/use-tasks";
import { useQuery } from "@tanstack/react-query";
import { ProjectService } from "@/lib/db/schema";
import { QuickAddTask } from "@/components/task/quick-add-task";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const [location] = useLocation();
  const { tasks } = useTasks();
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  const { data: projects = [] } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => ProjectService.getAll(),
  });

  // Calculate task counts
  const inboxCount = tasks.filter(t => !t.completed).length;
  const todayCount = tasks.filter(t => {
    if (!t.dueDate || t.completed) return false;
    const today = new Date();
    const dueDate = new Date(t.dueDate);
    return dueDate.toDateString() === today.toDateString();
  }).length;
  
  const upcomingCount = tasks.filter(t => {
    if (!t.dueDate || t.completed) return false;
    const today = new Date();
    const dueDate = new Date(t.dueDate);
    return dueDate > today;
  }).length;

  // Get unique tags from tasks
  const allTags = Array.from(
    new Set(tasks.flatMap(task => task.tags || []))
  ).map(tag => ({
    name: tag,
    count: tasks.filter(task => task.tags?.includes(tag) && !task.completed).length
  })).filter(tag => tag.count > 0);

  const navItems = [
    {
      href: "/",
      label: "Inbox",
      icon: Inbox,
      count: inboxCount,
      countColor: "bg-slate-100 text-slate-600"
    },
    {
      href: "/today",
      label: "Today",
      icon: Calendar,
      count: todayCount,
      countColor: "bg-red-100 text-red-600"
    },
    {
      href: "/upcoming",
      label: "Upcoming",
      icon: CalendarDays,
      count: upcomingCount,
      countColor: "bg-amber-100 text-amber-600"
    },
    {
      href: "/matrix",
      label: "Matrix",
      icon: Grid3x3,
      count: null,
      countColor: ""
    }
  ];

  return (
    <>
      <div className="w-72 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
              <Target className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">FocusFlow</h1>
          </div>
          
          <Button 
            className="w-full mt-4 bg-primary hover:bg-primary/90"
            onClick={() => setShowQuickAdd(true)}
            data-testid="button-add-task"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start px-3 py-2 h-auto",
                    isActive && "bg-primary-50 text-primary-600 hover:bg-primary-50"
                  )}
                  data-testid={`link-${item.label.toLowerCase()}`}
                >
                  <Icon className="h-4 w-4 mr-3" />
                  <span className={isActive ? "font-medium" : ""}>{item.label}</span>
                  {item.count !== null && item.count > 0 && (
                    <Badge 
                      variant="secondary" 
                      className={cn("ml-auto text-xs", item.countColor)}
                    >
                      {item.count}
                    </Badge>
                  )}
                </Button>
              </Link>
            );
          })}

          <Separator className="my-4" />

          {/* Projects */}
          <div className="pt-2">
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Projects
              </span>
              <Button variant="ghost" size="sm" className="h-auto p-1">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            
            {projects.map((project) => {
              const projectTaskCount = tasks.filter(
                t => t.projectId === project.id && !t.completed
              ).length;
              
              return (
                <Button
                  key={project.id}
                  variant="ghost"
                  className="w-full justify-start px-3 py-2 h-auto"
                  data-testid={`link-project-${project.name}`}
                >
                  <div 
                    className="w-3 h-3 rounded-full mr-3" 
                    style={{ backgroundColor: project.color }}
                  />
                  <span>{project.name}</span>
                  {projectTaskCount > 0 && (
                    <span className="ml-auto text-xs text-slate-400">
                      {projectTaskCount}
                    </span>
                  )}
                </Button>
              );
            })}
          </div>

          {/* Tags */}
          {allTags.length > 0 && (
            <div className="pt-4">
              <div className="px-3 py-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Tags
                </span>
              </div>
              
              {allTags.slice(0, 5).map((tag) => (
                <Button
                  key={tag.name}
                  variant="ghost"
                  className="w-full justify-start px-3 py-2 h-auto"
                  data-testid={`link-tag-${tag.name}`}
                >
                  <span className="text-slate-400 mr-3">#</span>
                  <span>{tag.name}</span>
                  <span className="ml-auto text-xs text-slate-400">
                    {tag.count}
                  </span>
                </Button>
              ))}
            </div>
          )}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          <Link href="/settings">
            <Button variant="ghost" className="w-full justify-start px-3 py-2">
              <Settings className="h-4 w-4 mr-3" />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      <QuickAddTask 
        open={showQuickAdd} 
        onOpenChange={setShowQuickAdd}
      />
    </>
  );
}
