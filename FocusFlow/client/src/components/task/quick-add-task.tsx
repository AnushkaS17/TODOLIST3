import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTasks } from "@/hooks/use-tasks";
import { useQuery } from "@tanstack/react-query";
import { ProjectService } from "@/lib/db/schema";
import { parseTaskInput } from "@/lib/nlp/parse-due-date";
import { suggestQuadrant, suggestPriority } from "@/lib/ai/heuristics";

interface QuickAddTaskProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickAddTask({ open, onOpenChange }: QuickAddTaskProps) {
  const [input, setInput] = useState("");
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [selectedPriority, setSelectedPriority] = useState<string>("");
  
  const { createTask, isCreating } = useTasks();
  const { data: projects = [] } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => ProjectService.getAll(),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const parsed = parseTaskInput(input);
    
    // Create task object
    const finalPriority = selectedPriority || parsed.priority;
    const taskData = {
      title: parsed.title,
      description: "",
      priority: (finalPriority === 'high' || finalPriority === 'medium' || finalPriority === 'low') ? finalPriority : 'medium' as const,
      dueDate: parsed.dueDate,
      projectId: selectedProject || projects.find(p => p.name.toLowerCase() === parsed.project?.toLowerCase())?.id || null,
      tags: parsed.tags,
      subtasks: [],
      quadrant: null as any,
      pomodoroCount: 0,
      estimatedPomodoros: 1,
      completed: false,
    };

    // Suggest quadrant and priority if not set
    if (!taskData.quadrant) {
      taskData.quadrant = suggestQuadrant(taskData);
    }
    if (!selectedPriority && !parsed.priority) {
      const suggestedPriority = suggestPriority(taskData);
      taskData.priority = (suggestedPriority === 'high' || suggestedPriority === 'medium' || suggestedPriority === 'low') ? suggestedPriority : 'medium';
    }

    createTask(taskData);
    
    // Reset form
    setInput("");
    setSelectedProject("");
    setSelectedPriority("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              placeholder="What needs to be done? (e.g., 'Send invoice Friday 3pm #work !high')"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="text-slate-900 placeholder-slate-400"
              data-testid="input-task-title"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <Select value={selectedProject} onValueChange={setSelectedProject}>
              <SelectTrigger data-testid="select-project">
                <SelectValue placeholder="No project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">No project</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedPriority} onValueChange={setSelectedPriority}>
              <SelectTrigger data-testid="select-priority">
                <SelectValue placeholder="Medium Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low Priority</SelectItem>
                <SelectItem value="medium">Medium Priority</SelectItem>
                <SelectItem value="high">High Priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!input.trim() || isCreating}
              data-testid="button-submit"
            >
              Add Task
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
