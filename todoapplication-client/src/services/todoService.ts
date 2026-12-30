import type {
  CreateTodoPayload,
  Todo,
  UpdateTodoPayload,
} from '../interfaces/Todo';
import { apiRequest } from './api';

const TODOS_ENDPOINT = '/todos';

export const todoService = {
  async getAllTodos(userId: number, signal?: AbortSignal): Promise<Todo[]> {
    const response = await apiRequest<Todo[]>({
      endpoint: `${TODOS_ENDPOINT}?userId=${encodeURIComponent(userId)}`,
      method: 'GET',
      signal,
    });
    return Array.isArray(response.data) ? response.data : [];
  },

  async createTodo(payload: CreateTodoPayload): Promise<Todo> {
    const response = await apiRequest<Todo, CreateTodoPayload>({
      endpoint: TODOS_ENDPOINT,
      method: 'POST',
      body: payload,
    });
    return response.data;
  },

  async updateTodo(id: number, payload: UpdateTodoPayload): Promise<Todo> {
    const response = await apiRequest<Todo, UpdateTodoPayload>({
      endpoint: `${TODOS_ENDPOINT}/${id}`,
      method: 'PUT',
      body: payload,
    });
    return response.data;
  },

  async deleteTodo(id: number, userId: number): Promise<void> {
    await apiRequest<void>({
      endpoint: `${TODOS_ENDPOINT}/${id}?userId=${encodeURIComponent(userId)}`,
      method: 'DELETE',
    });
  },
};
