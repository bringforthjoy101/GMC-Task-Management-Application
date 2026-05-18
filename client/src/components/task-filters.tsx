import * as React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TaskQuery, TaskStatus } from '@/lib/types';

interface Props {
  query: TaskQuery;
  onChange: (next: Partial<TaskQuery>) => void;
}

export function TaskFilters({ query, onChange }: Props) {
  const [searchDraft, setSearchDraft] = React.useState(query.q || '');

  React.useEffect(() => {
    const id = setTimeout(() => {
      if (searchDraft !== (query.q || '')) onChange({ q: searchDraft || undefined, page: 1 });
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDraft]);

  return (
    <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          value={searchDraft}
          onChange={(e) => setSearchDraft(e.target.value)}
          placeholder="Search title, description, tags…"
          className="pl-9"
        />
      </div>

      <Select
        value={query.status || 'all'}
        onValueChange={(v) =>
          onChange({ status: v === 'all' ? undefined : (v as TaskStatus), page: 1 })
        }
      >
        <SelectTrigger className="w-full sm:w-[160px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="todo">To do</SelectItem>
          <SelectItem value="in-progress">In progress</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={`${query.sortBy || 'createdAt'}:${query.order || 'desc'}`}
        onValueChange={(v) => {
          const [sortBy, order] = v.split(':') as [TaskQuery['sortBy'], TaskQuery['order']];
          onChange({ sortBy, order, page: 1 });
        }}
      >
        <SelectTrigger className="w-full sm:w-[200px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="createdAt:desc">Newest first</SelectItem>
          <SelectItem value="createdAt:asc">Oldest first</SelectItem>
          <SelectItem value="deadline:asc">Deadline (soonest)</SelectItem>
          <SelectItem value="deadline:desc">Deadline (latest)</SelectItem>
          <SelectItem value="priority:desc">Priority (high → low)</SelectItem>
          <SelectItem value="priority:asc">Priority (low → high)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
