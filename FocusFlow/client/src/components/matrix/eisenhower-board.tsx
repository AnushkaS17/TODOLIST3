import { MatrixQuadrant } from "./matrix-quadrant";
import { useTasks } from "@/hooks/use-tasks";
import { useDragDrop } from "@/hooks/use-drag-drop";
import type { DragItem } from "@/types";

export function EisenhowerBoard() {
  const { tasks, updateTask } = useTasks();
  const { 
    draggedItem, 
    dragOverQuadrant, 
    handleDragStart, 
    handleDragEnd, 
    handleDragOver, 
    handleDragLeave, 
    handleDrop 
  } = useDragDrop();

  // Group tasks by quadrant
  const tasksByQuadrant = {
    do: tasks.filter(t => t.quadrant === 'do' && !t.completed),
    plan: tasks.filter(t => t.quadrant === 'plan' && !t.completed),
    delegate: tasks.filter(t => t.quadrant === 'delegate' && !t.completed),
    delete: tasks.filter(t => t.quadrant === 'delete' && !t.completed),
  };

  const handleTaskDrop = (item: DragItem, targetQuadrant: string) => {
    if (item.type === 'task' && item.quadrant !== targetQuadrant) {
      updateTask({
        id: item.id,
        updates: { quadrant: targetQuadrant as any }
      });
    }
  };

  const quadrants = [
    {
      id: 'do',
      title: 'Do Now',
      subtitle: 'Urgent & Important',
      color: 'red',
      tasks: tasksByQuadrant.do,
    },
    {
      id: 'plan',
      title: 'Schedule',
      subtitle: 'Important, Not Urgent',
      color: 'amber',
      tasks: tasksByQuadrant.plan,
    },
    {
      id: 'delegate',
      title: 'Delegate',
      subtitle: 'Urgent, Not Important',
      color: 'blue',
      tasks: tasksByQuadrant.delegate,
    },
    {
      id: 'delete',
      title: 'Eliminate',
      subtitle: 'Neither Urgent nor Important',
      color: 'gray',
      tasks: tasksByQuadrant.delete,
    },
  ];

  return (
    <div className="p-6">
      {/* Matrix Headers */}
      <div className="mb-6">
        <div className="grid grid-cols-3 gap-4 max-w-4xl">
          <div></div>
          <div className="text-center">
            <span className="text-sm font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              URGENT
            </span>
          </div>
          <div className="text-center">
            <span className="text-sm font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              NOT URGENT
            </span>
          </div>
        </div>
      </div>

      {/* Matrix Grid */}
      <div className="grid grid-cols-3 gap-4 max-w-6xl h-[calc(100vh-240px)]">
        {/* Left Labels */}
        <div className="flex flex-col justify-around">
          <div className="flex items-center justify-center h-32">
            <span className="text-sm font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full transform -rotate-90">
              IMPORTANT
            </span>
          </div>
          <div className="flex items-center justify-center h-32">
            <span className="text-sm font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full transform -rotate-90">
              NOT IMPORTANT
            </span>
          </div>
        </div>

        {/* Quadrants */}
        <MatrixQuadrant
          {...quadrants[0]}
          isActive={dragOverQuadrant === 'do'}
          onDragOver={() => handleDragOver('do')}
          onDragLeave={handleDragLeave}
          onDrop={() => handleDrop('do', handleTaskDrop)}
          onTaskDragStart={(task) => handleDragStart({
            id: task.id,
            type: 'task',
            quadrant: task.quadrant || ''
          })}
          onDragEnd={handleDragEnd}
        />

        <MatrixQuadrant
          {...quadrants[1]}
          isActive={dragOverQuadrant === 'plan'}
          onDragOver={() => handleDragOver('plan')}
          onDragLeave={handleDragLeave}
          onDrop={() => handleDrop('plan', handleTaskDrop)}
          onTaskDragStart={(task) => handleDragStart({
            id: task.id,
            type: 'task',
            quadrant: task.quadrant || ''
          })}
          onDragEnd={handleDragEnd}
        />

        <MatrixQuadrant
          {...quadrants[2]}
          isActive={dragOverQuadrant === 'delegate'}
          onDragOver={() => handleDragOver('delegate')}
          onDragLeave={handleDragLeave}
          onDrop={() => handleDrop('delegate', handleTaskDrop)}
          onTaskDragStart={(task) => handleDragStart({
            id: task.id,
            type: 'task',
            quadrant: task.quadrant || ''
          })}
          onDragEnd={handleDragEnd}
        />

        <MatrixQuadrant
          {...quadrants[3]}
          isActive={dragOverQuadrant === 'delete'}
          onDragOver={() => handleDragOver('delete')}
          onDragLeave={handleDragLeave}
          onDrop={() => handleDrop('delete', handleTaskDrop)}
          onTaskDragStart={(task) => handleDragStart({
            id: task.id,
            type: 'task',
            quadrant: task.quadrant || ''
          })}
          onDragEnd={handleDragEnd}
        />
      </div>
    </div>
  );
}
