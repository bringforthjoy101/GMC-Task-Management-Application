import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Task, TaskInput, TaskListResponse, TaskQuery } from '@/lib/types';

const KEY = 'tasks';

export function useTasks(query: TaskQuery) {
  return useQuery({
    queryKey: [KEY, query],
    queryFn: async () => {
      const res = await api.get<TaskListResponse>('/tasks', { params: query });
      return res.data;
    },
    placeholderData: (prev) => prev,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: TaskInput) => (await api.post<Task>('/tasks', input)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<TaskInput> }) =>
      (await api.patch<Task>(`/tasks/${id}`, data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await api.delete<{ ok: true }>(`/tasks/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}
