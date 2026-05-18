import * as React from 'react';
import { LayoutList, KanbanSquare, Moon, Plus, Sun, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/components/theme-provider';
import { useTasks } from '@/hooks/use-tasks';
import { TaskFilters } from '@/components/task-filters';
import { TaskListView } from '@/components/task-list-view';
import { TaskKanbanView } from '@/components/task-kanban-view';
import { TaskForm } from '@/components/task-form';
import { Pagination } from '@/components/pagination';
import { extractErrorMessage } from '@/lib/api';
import type { Task, TaskQuery } from '@/lib/types';

type ViewMode = 'list' | 'kanban';

const DEFAULT_QUERY: TaskQuery = {
  sortBy: 'createdAt',
  order: 'desc',
  page: 1,
  limit: 20,
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const [view, setView] = React.useState<ViewMode>('list');
  const [query, setQuery] = React.useState<TaskQuery>(DEFAULT_QUERY);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Task | null>(null);

  // In kanban view, fetch with a high limit so columns show everything matching filters.
  const effectiveQuery: TaskQuery = view === 'kanban' ? { ...query, limit: 100, page: 1 } : query;
  const { data, isLoading, isError, error } = useTasks(effectiveQuery);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditing(task);
    setFormOpen(true);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container flex items-center justify-between py-3 gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold">Task Manager</h1>
            {user && (
              <span className="hidden sm:inline text-sm text-muted-foreground">
                · {user.name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => logout()} aria-label="Log out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex rounded-md border p-0.5 bg-muted/30 w-fit">
            <Button
              variant={view === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('list')}
              className="gap-2"
            >
              <LayoutList className="h-4 w-4" /> List
            </Button>
            <Button
              variant={view === 'kanban' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setView('kanban')}
              className="gap-2"
            >
              <KanbanSquare className="h-4 w-4" /> Kanban
            </Button>
          </div>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" /> New task
          </Button>
        </div>

        <TaskFilters query={query} onChange={(next) => setQuery((q) => ({ ...q, ...next }))} />

        {isError && (
          <div className="rounded-md border border-destructive bg-destructive/10 text-destructive p-3 text-sm">
            {extractErrorMessage(error)}
          </div>
        )}

        {isLoading && !data ? (
          <div className="text-center text-muted-foreground py-10">Loading tasks…</div>
        ) : view === 'list' ? (
          <>
            <TaskListView tasks={data?.items || []} onEdit={openEdit} />
            <Pagination
              page={data?.page || 1}
              totalPages={data?.totalPages || 1}
              total={data?.total || 0}
              onChange={(page) => setQuery((q) => ({ ...q, page }))}
            />
          </>
        ) : (
          <TaskKanbanView tasks={data?.items || []} onEdit={openEdit} />
        )}
      </main>

      <TaskForm open={formOpen} onOpenChange={setFormOpen} editing={editing} />
    </div>
  );
}
