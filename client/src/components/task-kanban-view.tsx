import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import { TaskCard } from '@/components/task-card';
import { useUpdateTask } from '@/hooks/use-tasks';
import type { Task, TaskStatus } from '@/lib/types';

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'todo', label: 'To do' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'completed', label: 'Completed' },
];

interface Props {
  tasks: Task[];
  onEdit: (task: Task) => void;
}

export function TaskKanbanView({ tasks, onEdit }: Props) {
  const update = useUpdateTask();

  const grouped: Record<TaskStatus, Task[]> = {
    todo: [],
    'in-progress': [],
    completed: [],
  };
  for (const t of tasks) grouped[t.status].push(t);

  function onDragEnd(result: DropResult) {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;
    const newStatus = destination.droppableId as TaskStatus;
    update.mutate({ id: draggableId, data: { status: newStatus } });
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid gap-3 md:grid-cols-3">
        {COLUMNS.map((col) => (
          <Droppable droppableId={col.id} key={col.id}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`rounded-lg border bg-muted/30 p-3 min-h-[300px] transition-colors ${
                  snapshot.isDraggingOver ? 'bg-accent' : ''
                }`}
              >
                <div className="flex items-center justify-between mb-3 px-1">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    {col.label}
                  </h2>
                  <span className="text-xs rounded-full bg-background border px-2 py-0.5">
                    {grouped[col.id].length}
                  </span>
                </div>
                <div className="space-y-2">
                  {grouped[col.id].map((task, index) => (
                    <Draggable draggableId={task._id} index={index} key={task._id}>
                      {(prov, snap) => (
                        <div
                          ref={prov.innerRef}
                          {...prov.draggableProps}
                          {...prov.dragHandleProps}
                          style={prov.draggableProps.style}
                          className={snap.isDragging ? 'opacity-90' : ''}
                        >
                          <TaskCard task={task} onEdit={onEdit} compact />
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {grouped[col.id].length === 0 && (
                    <div className="text-xs text-muted-foreground italic px-1 py-3 text-center">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}
