import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from '@tanstack/react-query';
import type { Task } from '@shared/types/domain';
import {
  fetchTasks,
  createTask,
  updateTask,
  completeTask,
  postponeTask,
  cancelTask,
  deleteTask,
  type CreateTaskDto,
  type UpdateTaskDto,
  type TasksFilters,
} from '../api/tasks.api';

export const taskKeys = {
  all: ['tasks'] as const,
  list: (filters?: TasksFilters) => ['tasks', 'list', filters] as const,
  detail: (id: string) => ['tasks', 'detail', id] as const,
};

export function useTasks(filters?: TasksFilters): UseQueryResult<Task[]> {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () => fetchTasks(filters),
  });
}

export function useCreateTask(): UseMutationResult<Task, Error, CreateTaskDto> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useUpdateTask(): UseMutationResult<Task, Error, { id: string; dto: UpdateTaskDto }> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }) => updateTask(id, dto),
    onSuccess: (updated) => {
      queryClient.setQueryData(taskKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useCompleteTask(): UseMutationResult<Task, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeTask,
    onSuccess: (updated) => {
      queryClient.setQueryData(taskKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function usePostponeTask(): UseMutationResult<Task, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postponeTask,
    onSuccess: (updated) => {
      queryClient.setQueryData(taskKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useCancelTask(): UseMutationResult<Task, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelTask,
    onSuccess: (updated) => {
      queryClient.setQueryData(taskKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useDeleteTask(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}
