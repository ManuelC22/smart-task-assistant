import { httpClient } from '@shared/lib/http-client';
import type {
  Task,
  TaskCategory,
  TaskStatus,
  TaskPriority,
  FlexibilityLevel,
} from '@shared/types/domain';

// ── DTOs ──────────────────────────────────────────────────────────────────────

export interface CreateTaskDto {
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  estimatedDuration: number;
  deadline?: string;
  flexibility: FlexibilityLevel;
  preferredWindow?: string;
  recurrence?: string;
}

export type UpdateTaskDto = Partial<CreateTaskDto>;

export interface TasksFilters {
  category?: TaskCategory;
  status?: TaskStatus;
  from?: string;
  to?: string;
}

// ── API functions ─────────────────────────────────────────────────────────────

export async function fetchTasks(filters?: TasksFilters): Promise<Task[]> {
  const params = new URLSearchParams();
  if (filters?.category) params.set('category', filters.category);
  if (filters?.status) params.set('status', filters.status);
  if (filters?.from) params.set('from', filters.from);
  if (filters?.to) params.set('to', filters.to);

  const query = params.toString();
  const { data } = await httpClient.get<Task[]>(`/tasks${query ? `?${query}` : ''}`);
  return data;
}

export async function fetchTask(id: string): Promise<Task> {
  const { data } = await httpClient.get<Task>(`/tasks/${id}`);
  return data;
}

export async function createTask(dto: CreateTaskDto): Promise<Task> {
  const { data } = await httpClient.post<Task>('/tasks', dto);
  return data;
}

export async function updateTask(id: string, dto: UpdateTaskDto): Promise<Task> {
  const { data } = await httpClient.patch<Task>(`/tasks/${id}`, dto);
  return data;
}

export async function completeTask(id: string): Promise<Task> {
  const { data } = await httpClient.patch<Task>(`/tasks/${id}/complete`);
  return data;
}

export async function postponeTask(id: string): Promise<Task> {
  const { data } = await httpClient.patch<Task>(`/tasks/${id}/postpone`);
  return data;
}

export async function cancelTask(id: string): Promise<Task> {
  const { data } = await httpClient.patch<Task>(`/tasks/${id}/cancel`);
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  await httpClient.delete(`/tasks/${id}`);
}
