'use client';
import { TaskViewModel } from '@/lib/definitions';
import { TaskItem } from './TaskItem';

type TaskListProps = {
  tasks: TaskViewModel[];
};

export function TaskList({ tasks }: TaskListProps) {
  const priorityOrder: Record<TaskViewModel['priority'], number> = {
    high: 1,
    medium: 2,
    low: 3,
  };

  // Sort tasks
  const sortedTasks = [...tasks].sort((a, b) => {
    // 1. Incomplete tasks first
    if (a.isCompletedToday !== b.isCompletedToday) {
      return a.isCompletedToday ? 1 : -1;
    }
    
    // 2. Sort by priority
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    
    // 3. Sort by time
    return a.time.localeCompare(b.time);
  });
  
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sortedTasks.map(task => (
        <TaskItem key={task.id} task={task} />
      ))}
    </div>
  );
}
