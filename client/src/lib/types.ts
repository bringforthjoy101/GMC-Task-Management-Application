export type TaskStatus = 'todo' | 'in-progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Subtask {
  _id?: string;
  title: string;
  done: boolean;
}

export interface Task {
  _id: string;
  userId: string;
  title: string;
  description: string;
  status: TaskStatus;
  deadline: string | null;
  priority: TaskPriority;
  tags: string[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  deadline?: string | null;
  priority?: TaskPriority;
  tags?: string[];
  subtasks?: Subtask[];
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface TaskListResponse {
  items: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TaskQuery {
  status?: TaskStatus;
  q?: string;
  sortBy?: 'deadline' | 'priority' | 'createdAt';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
