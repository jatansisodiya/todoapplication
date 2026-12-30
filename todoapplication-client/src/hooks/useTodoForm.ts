import { useCallback, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { Todo } from '../interfaces/Todo';

export interface UseTodoFormOptions {
  editingTodo: Todo | null;
  onSubmit: (title: string, completed: boolean) => Promise<boolean>;
  onCancelEdit: () => void;
}

export function useTodoForm({
  editingTodo,
  onSubmit,
  onCancelEdit,
}: UseTodoFormOptions) {
  const [title, setTitle] = useState<string>(editingTodo?.title ?? '');
  const [completed, setCompleted] = useState<boolean>(editingTodo?.completed ?? false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleTitleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setTitle(value);
      if (validationError && value.trim()) {
        setValidationError(null);
      }
    },
    [validationError]
  );

  const handleCompletedChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setCompleted(event.target.checked);
    },
    []
  );

  const handleFormSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedTitle = title.trim();

      if (!trimmedTitle) {
        setValidationError('Title is required. Please enter a todo title.');
        return;
      }

      setValidationError(null);
      const success = await onSubmit(trimmedTitle, completed);
      if (success && !editingTodo) {
        setTitle('');
        setCompleted(false);
      }
    },
    [title, completed, onSubmit, editingTodo]
  );

  const handleCancel = useCallback(() => {
    setTitle('');
    setCompleted(false);
    setValidationError(null);
    onCancelEdit();
  }, [onCancelEdit]);

  const isEditing = Boolean(editingTodo);
  const headingText = isEditing ? `Edit Todo #${editingTodo?.id}` : 'Create New Todo';
  const submitLabel = isEditing ? 'Update Todo' : 'Add Todo';

  return {
    title,
    completed,
    validationError,
    isEditing,
    headingText,
    submitLabel,
    handleTitleChange,
    handleCompletedChange,
    handleFormSubmit,
    handleCancel,
  };
}
