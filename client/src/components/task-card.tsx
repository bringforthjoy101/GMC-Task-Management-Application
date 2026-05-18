import * as React from 'react';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import { CalendarClock, ChevronDown, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useUpdateTask, useDeleteTask } from '@/hooks/use-tasks';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

const priorityVariant = {
  low: 'secondary',
  medium: 'outline',
  high: 'destructive',
} as const;

const statusLabel: Record<Task['status'], string> = {
  todo: 'To do',
  'in-progress': 'In progress',
  completed: 'Completed',
};

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  compact?: boolean;
}

export function TaskCard({ task, onEdit, compact = false }: Props) {
  const [expanded, setExpanded] = React.useState(false);
  const [newSub, setNewSub] = React.useState('');
  const update = useUpdateTask();
  const del = useDeleteTask();

  const isOverdue =
    task.deadline && task.status !== 'completed' && isPast(new Date(task.deadline));
  const completedSubs = task.subtasks.filter((s) => s.done).length;
  const totalSubs = task.subtasks.length;

  function toggleSubtask(idx: number) {
    const next = task.subtasks.map((s, i) => (i === idx ? { ...s, done: !s.done } : s));
    update.mutate({ id: task._id, data: { subtasks: next } });
  }

  function deleteSubtask(idx: number) {
    const next = task.subtasks.filter((_, i) => i !== idx);
    update.mutate({ id: task._id, data: { subtasks: next } });
  }

  function addSubtask(e: React.FormEvent) {
    e.preventDefault();
    const title = newSub.trim();
    if (!title) return;
    update.mutate({
      id: task._id,
      data: { subtasks: [...task.subtasks, { title, done: false }] },
    });
    setNewSub('');
  }

  function onDelete() {
    if (confirm(`Delete task "${task.title}"?`)) del.mutate(task._id);
  }

  return (
    <Card
      className={cn(
        'transition-shadow',
        isOverdue && 'border-destructive/60 ring-1 ring-destructive/30'
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3
              className={cn(
                'font-semibold leading-tight break-words',
                task.status === 'completed' && 'line-through text-muted-foreground'
              )}
            >
              {task.title}
            </h3>
            {task.description && !compact && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-3 whitespace-pre-wrap">
                {task.description}
              </p>
            )}
          </div>
          <div className="flex gap-1 shrink-0">
            <Button variant="ghost" size="icon" onClick={() => onEdit(task)} aria-label="Edit">
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              aria-label="Delete"
              disabled={del.isPending}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2 items-center">
          {!compact && <Badge variant="outline">{statusLabel[task.status]}</Badge>}
          <Badge variant={priorityVariant[task.priority]}>
            {task.priority[0].toUpperCase() + task.priority.slice(1)}
          </Badge>
          {task.deadline && (
            <Badge variant={isOverdue ? 'destructive' : 'secondary'} className="gap-1">
              <CalendarClock className="h-3 w-3" />
              {format(new Date(task.deadline), 'MMM d, h:mm a')}
              {isOverdue && ' · overdue'}
            </Badge>
          )}
          {!isOverdue && task.deadline && task.status !== 'completed' && (
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(task.deadline), { addSuffix: true })}
            </span>
          )}
        </div>

        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs font-normal">
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        {totalSubs > 0 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            <span>
              Subtasks {completedSubs}/{totalSubs}
            </span>
            <div className="ml-2 h-1.5 w-24 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${totalSubs ? (completedSubs / totalSubs) * 100 : 0}%` }}
              />
            </div>
          </button>
        )}

        {totalSubs === 0 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            Add subtasks
          </button>
        )}

        {expanded && (
          <div className="space-y-2 pt-1">
            {task.subtasks.map((sub, idx) => (
              <div key={sub._id || idx} className="flex items-center gap-2">
                <Checkbox
                  id={`sub-${task._id}-${idx}`}
                  checked={sub.done}
                  onCheckedChange={() => toggleSubtask(idx)}
                />
                <label
                  htmlFor={`sub-${task._id}-${idx}`}
                  className={cn(
                    'flex-1 text-sm cursor-pointer break-words',
                    sub.done && 'line-through text-muted-foreground'
                  )}
                >
                  {sub.title}
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => deleteSubtask(idx)}
                  aria-label="Remove subtask"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
            <form onSubmit={addSubtask} className="flex gap-2 pt-1">
              <Input
                value={newSub}
                onChange={(e) => setNewSub(e.target.value)}
                placeholder="Add a subtask…"
                className="h-8"
              />
              <Button type="submit" size="sm" variant="secondary" disabled={!newSub.trim()}>
                Add
              </Button>
            </form>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
