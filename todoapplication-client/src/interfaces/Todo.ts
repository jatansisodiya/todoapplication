export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
}

export interface CreateTodoPayload {
  title: string;
  completed: boolean;
  userId: number;
}

export interface UpdateTodoPayload {
  id: number;
  title: string;
  completed: boolean;
  userId: number;
}
