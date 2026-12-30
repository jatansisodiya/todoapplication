import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/authContextLogic';
import type { Todo } from '../interfaces/Todo';
import { todoService } from '../services/todoService';
import { useDebounce } from './useDebounce';

const ITEMS_PER_PAGE = 5;
const DEBOUNCE_DELAY_MS = 500;

export interface DashboardFeedback {
  type: 'success' | 'error';
  message: string;
}

export function useDashboard() {
  const { user } = useAuth();
  const userId = user?.userId ?? 0;

  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<DashboardFeedback | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const debouncedSearchTerm = useDebounce(searchTerm, DEBOUNCE_DELAY_MS);

  const showFeedback = useCallback((type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
  }, []);

  const dismissFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const fetchTodos = useCallback(async (signal?: AbortSignal) => {
    if (userId <= 0) {
      setTodos([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await todoService.getAllTodos(userId, signal);
      setTodos(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error ? err.message : 'Failed to load todos. Please try again.';
      setError(message);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [userId]);

  useEffect(() => {
    if (userId <= 0) {
      return;
    }

    const controller = new AbortController();

    const loadInitialTodos = async () => {
      try {
        const data = await todoService.getAllTodos(userId, controller.signal);
        if (!controller.signal.aborted) {
          setTodos(data);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Failed to load todos. Please try again.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadInitialTodos();

    return () => {
      controller.abort();
    };
  }, [userId]);

  const filteredTodos = useMemo(() => {
    const query = debouncedSearchTerm.trim().toLowerCase();
    if (query.length <= 2) {
      return todos;
    }
    return todos.filter((todo) => todo.title.toLowerCase().includes(query));
  }, [todos, debouncedSearchTerm]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredTodos.length / ITEMS_PER_PAGE)),
    [filteredTodos.length]
  );

  const effectivePage = Math.min(currentPage, totalPages);

  const paginatedTodos = useMemo(() => {
    const startIndex = (effectivePage - 1) * ITEMS_PER_PAGE;
    return filteredTodos.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredTodos, effectivePage]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((todo) => todo.completed).length;
    const pending = total - completed;
    return { total, completed, pending, filtered: filteredTodos.length };
  }, [todos, filteredTodos.length]);

  const handleRetry = useCallback(() => {
    void fetchTodos();
  }, [fetchTodos]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchTerm('');
    setCurrentPage(1);
  }, []);

  const handlePageChange = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
      }
    },
    [totalPages]
  );

  const generateUniqueTempId = useCallback((existing: Todo[]): number => {
    const maxId = existing.reduce((max, item) => (item.id > max ? item.id : max), 0);
    return maxId > 0 ? maxId + 1 : Date.now();
  }, []);

  const handleCreateOrUpdateTodo = useCallback(
    async (title: string, completed: boolean): Promise<boolean> => {
      if (userId <= 0) {
        showFeedback('error', 'Please sign in to save todos.');
        return false;
      }

      setSubmitting(true);
      setError(null);
      setFeedback(null);

      try {
        if (editingTodo) {
          const payload = {
            id: editingTodo.id,
            title,
            completed,
            userId,
          };
          const updated = await todoService.updateTodo(editingTodo.id, payload);
          const mergedTodo: Todo = {
            id: updated?.id ?? payload.id,
            title: updated?.title ?? payload.title,
            completed: updated?.completed ?? payload.completed,
            userId: updated?.userId ?? payload.userId,
          };

          setTodos((prev) =>
            prev.map((item) => (item.id === editingTodo.id ? mergedTodo : item))
          );
          setEditingTodo(null);
          showFeedback('success', 'Todo updated successfully.');
          return true;
        }

        const payload = {
          title,
          completed,
          userId,
        };
        const created = await todoService.createTodo(payload);

        setTodos((prev) => {
          const tempId = generateUniqueTempId(prev);
          const hasIdCollision =
            typeof created?.id !== 'number' ||
            prev.some((item) => item.id === created.id);
          const newTodo: Todo = {
            id: hasIdCollision ? tempId : created.id,
            title: created?.title ?? payload.title,
            completed: created?.completed ?? payload.completed,
            userId: created?.userId ?? payload.userId,
          };
          return [newTodo, ...prev];
        });

        setCurrentPage(1);
        showFeedback('success', 'Todo created successfully.');
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to save todo. Please try again.';
        showFeedback('error', message);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [editingTodo, generateUniqueTempId, showFeedback, userId]
  );

  const handleEditSelect = useCallback((todo: Todo) => {
    setEditingTodo(todo);
    setFeedback(null);
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingTodo(null);
  }, []);

  const handleDeleteTodo = useCallback(
    async (todo: Todo) => {
      if (userId <= 0) {
        showFeedback('error', 'Please sign in to delete todos.');
        return;
      }

      const confirmed = window.confirm('Are you sure you want to delete this todo?');
      if (!confirmed) {
        return;
      }

      setDeletingId(todo.id);
      setFeedback(null);

      try {
        await todoService.deleteTodo(todo.id, userId);
        setTodos((prev) => {
          const remaining = prev.filter((item) => item.id !== todo.id);
          const query = debouncedSearchTerm.trim().toLowerCase();
          const remainingFilteredCount = query
            ? remaining.filter((item) => item.title.toLowerCase().includes(query)).length
            : remaining.length;
          const nextTotalPages = Math.max(
            1,
            Math.ceil(remainingFilteredCount / ITEMS_PER_PAGE)
          );
          setCurrentPage((page) => Math.min(page, nextTotalPages));
          return remaining;
        });

        if (editingTodo?.id === todo.id) {
          setEditingTodo(null);
        }
        showFeedback('success', 'Todo deleted successfully.');
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to delete todo. Please try again.';
        showFeedback('error', message);
      } finally {
        setDeletingId(null);
      }
    },
    [debouncedSearchTerm, editingTodo, showFeedback, userId]
  );

  const isDebouncing = searchTerm !== debouncedSearchTerm;

  return {
    paginatedTodos,
    loading,
    submitting,
    deletingId,
    error,
    feedback,
    searchTerm,
    debouncedSearchTerm,
    isDebouncing,
    currentPage: effectivePage,
    totalPages,
    editingTodo,
    stats,
    dismissFeedback,
    handleRetry,
    handleSearchChange,
    handleClearSearch,
    handlePageChange,
    handleCreateOrUpdateTodo,
    handleEditSelect,
    handleCancelEdit,
    handleDeleteTodo,
  };
}
