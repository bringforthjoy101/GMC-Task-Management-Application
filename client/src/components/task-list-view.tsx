import { TaskCard } from '@/components/task-card';
import type { Task } from '@/lib/types';

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
}

export function TaskListView({ tasks, onEdit }: Props) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
        No tasks match your filters. Create a task or adjust the filters above.
      </div>
    );
  }
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {tasks.map((task) => (
        <TaskCard key={task._id} task={task} onEdit={onEdit} />
      ))}
    </div>
  );
}
