import { useTodoTable } from '../hooks/useTodoTable';
import type { Todo } from '../interfaces/Todo';

interface TodoTableProps {
  todos: Todo[];
  editingTodoId: number | null;
  deletingId: number | null;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
}

export function TodoTable({
  todos,
  editingTodoId,
  deletingId,
  onEdit,
  onDelete,
}: TodoTableProps) {
  const {
    handleEditClick,
    handleDeleteClick,
    getStatusLabel,
    getStatusClassName,
  } = useTodoTable({ onEdit, onDelete });

  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-title">No todos found</p>
        <p className="empty-subtitle">
          Try clearing your search filter or create a new todo above.
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="todo-table">
        <thead>
          <tr>
            <th className="col-id">ID</th>
            <th className="col-title">Title</th>
            <th className="col-status">Completed Status</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {todos.map((todo) => (
            <tr
              key={todo.id}
              className={editingTodoId === todo.id ? 'row-editing' : undefined}
            >
              <td className="col-id">{todo.id}</td>
              <td className="col-title">{todo.title}</td>
              <td className="col-status">
                <span className={getStatusClassName(todo.completed)}>
                  {getStatusLabel(todo.completed)}
                </span>
              </td>
              <td className="col-actions">
                <div className="action-buttons">
                  <button
                    type="button"
                    className="btn btn-sm btn-edit"
                    onClick={handleEditClick(todo)}
                    disabled={deletingId === todo.id}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-delete"
                    onClick={handleDeleteClick(todo)}
                    disabled={deletingId === todo.id}
                  >
                    {deletingId === todo.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
