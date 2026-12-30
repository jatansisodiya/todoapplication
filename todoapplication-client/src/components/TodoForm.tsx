import { useTodoForm } from '../hooks/useTodoForm';
import type { Todo } from '../interfaces/Todo';

interface TodoFormProps {
  editingTodo: Todo | null;
  submitting: boolean;
  onSubmit: (title: string, completed: boolean) => Promise<boolean>;
  onCancelEdit: () => void;
}

export function TodoForm({
  editingTodo,
  submitting,
  onSubmit,
  onCancelEdit,
}: TodoFormProps) {
  const {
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
  } = useTodoForm({ editingTodo, onSubmit, onCancelEdit });

  return (
    <section className="card form-card" aria-labelledby="todo-form-heading">
      <div className="card-header">
        <h2 id="todo-form-heading" className="card-title">
          {headingText}
        </h2>
        {isEditing && (
          <span className="editing-pill">Editing Mode</span>
        )}
      </div>

      <form className="todo-form" onSubmit={handleFormSubmit} noValidate>
        <div className="form-group form-group-title">
          <label htmlFor="todo-title" className="form-label">
            Title <span className="required-mark">*</span>
          </label>
          <input
            id="todo-title"
            type="text"
            className={`text-input ${validationError ? 'input-error' : ''}`}
            placeholder="Enter todo title..."
            value={title}
            onChange={handleTitleChange}
            disabled={submitting}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'todo-title-error' : undefined}
          />
          {validationError && (
            <p id="todo-title-error" className="validation-error" role="alert">
              {validationError}
            </p>
          )}
        </div>

        <div className="form-group form-group-checkbox">
          <label htmlFor="todo-completed" className="checkbox-label">
            <input
              id="todo-completed"
              type="checkbox"
              className="checkbox-input"
              checked={completed}
              onChange={handleCompletedChange}
              disabled={submitting}
            />
            <span>Completed</span>
          </label>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : submitLabel}
          </button>
          {isEditing && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
