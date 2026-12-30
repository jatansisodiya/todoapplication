import { useCallback } from 'react';
import type { ChangeEvent } from 'react';

export interface UseSearchBoxOptions {
  onChange: (value: string) => void;
  onClear: () => void;
}

export function useSearchBox({ onChange, onClear }: UseSearchBoxOptions) {
  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value);
    },
    [onChange]
  );

  const handleClearClick = useCallback(() => {
    onClear();
  }, [onClear]);

  return {
    handleInputChange,
    handleClearClick,
  };
}
