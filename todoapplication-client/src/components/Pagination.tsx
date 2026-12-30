import { usePagination } from '../hooks/usePagination';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const {
    pageNumbers,
    isFirstPage,
    isLastPage,
    handlePrevious,
    handleNext,
    handleSelectPage,
  } = usePagination({ currentPage, totalPages, onPageChange });

  return (
    <nav className="pagination" aria-label="Todo pagination">
      <div className="pagination-info">
        Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="btn btn-sm btn-page"
          onClick={handlePrevious}
          disabled={isFirstPage}
        >
          Previous
        </button>

        <div className="page-number-list">
          {pageNumbers.map((page) => (
            <button
              key={page}
              type="button"
              className={`btn btn-sm btn-page-number ${
                page === currentPage ? 'active' : ''
              }`}
              onClick={() => handleSelectPage(page)}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-sm btn-page"
          onClick={handleNext}
          disabled={isLastPage}
        >
          Next
        </button>
      </div>
    </nav>
  );
}
