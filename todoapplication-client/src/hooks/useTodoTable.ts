import { useCallback } from 'react';
import type { Todo } from '../interfaces/Todo';

export interface UseTodoTableOptions {
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

export function useTodoTable({ onEdit, onDelete }: UseTodoTableOptions) {
  const handleEditClick = useCallback(
    (todo: Todo) => () => {
      onEdit(todo);
    },
    [onEdit]
  );

  const handleDeleteClick = useCallback(
    (todo: Todo) => () => {
      onDelete(todo);
    },
    [onDelete]
  );

  const getStatusLabel = useCallback((completed: boolean): string => {
    return completed ? 'Completed' : 'Pending';
  }, []);

  const getStatusClassName = useCallback((completed: boolean): string => {
    return completed ? 'status-badge status-completed' : 'status-badge status-pending';
  }, []);

  return {
    handleEditClick,
    handleDeleteClick,
    getStatusLabel,
    getStatusClassName,
  };
}
