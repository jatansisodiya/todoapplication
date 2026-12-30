import { useSearchBox } from '../hooks/useSearchBox';

interface SearchBoxProps {
  value: string;
  isDebouncing: boolean;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function SearchBox({
  value,
  isDebouncing,
  onChange,
  onClear,
}: SearchBoxProps) {
  const { handleInputChange, handleClearClick } = useSearchBox({
    onChange,
    onClear,
  });

  return (
    <div className="search-box">
      <label htmlFor="todo-search" className="sr-only">
        Search todos by title
      </label>
      <div className="search-input-wrapper">
        <input
          id="todo-search"
          type="text"
          className="text-input search-input"
          placeholder="Search todos by title..."
          value={value}
          onChange={handleInputChange}
          aria-label="Search todos by title"
        />
        {value && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={handleClearClick}
            aria-label="Clear search"
          >
            Clear
          </button>
        )}
      </div>
      {isDebouncing && (
        <span className="search-status">Filtering...</span>
      )}
    </div>
  );
}
