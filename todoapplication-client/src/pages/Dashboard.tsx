import { Navbar } from '../components/Navbar';
import { Pagination } from '../components/Pagination';
import { SearchBox } from '../components/SearchBox';
import { TodoForm } from '../components/TodoForm';
import { TodoTable } from '../components/TodoTable';
import { useDashboard } from '../hooks/useDashboard';

export function Dashboard() {
  const {
    paginatedTodos,
    loading,
    submitting,
    deletingId,
    error,
    feedback,
    searchTerm,
    isDebouncing,
    currentPage,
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
  } = useDashboard();

  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-container">
        <section className="stats-grid" aria-label="Todo summary">
          <div className="stat-card">
            <span className="stat-label">Total Todos</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="stat-card stat-completed">
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{stats.completed}</strong>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-label">Pending</span>
            <strong className="stat-value">{stats.pending}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Matching Search</span>
            <strong className="stat-value">{stats.filtered}</strong>
          </div>
        </section>

        {feedback && (
          <div
            className={`alert ${
              feedback.type === 'success' ? 'alert-success' : 'alert-error'
            }`}
            role="status"
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              className="alert-dismiss"
              onClick={dismissFeedback}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        <TodoForm
          key={editingTodo?.id ?? 'new'}
          editingTodo={editingTodo}
          submitting={submitting}
          onSubmit={handleCreateOrUpdateTodo}
          onCancelEdit={handleCancelEdit}
        />

        <section className="card list-card" aria-labelledby="todo-list-heading">
          <div className="list-toolbar">
            <div>
              <h2 id="todo-list-heading" className="card-title">
                Todo List
              </h2>
              <p className="card-subtitle">
                Showing {paginatedTodos.length} of {stats.filtered} matching items
              </p>
            </div>
            <SearchBox
              value={searchTerm}
              isDebouncing={isDebouncing}
              onChange={handleSearchChange}
              onClear={handleClearSearch}
            />
          </div>

          {loading ? (
            <div className="loading-state" role="status" aria-live="polite">
              <div className="spinner" />
              <p>Loading todos...</p>
            </div>
          ) : error ? (
            <div className="error-state" role="alert">
              <p className="error-title">Failed to load todos</p>
              <p className="error-message">{error}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleRetry}
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <TodoTable
                todos={paginatedTodos}
                editingTodoId={editingTodo?.id ?? null}
                deletingId={deletingId}
                onEdit={handleEditSelect}
                onDelete={handleDeleteTodo}
              />
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>
      </main>
    </div>
  );
}
