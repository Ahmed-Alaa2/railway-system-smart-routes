import { useEffect, useState } from 'react';
import { animationConfig } from '../../config/animationConfig';

export function useDebouncedValue(value, delayMs = animationConfig.debounceMs) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
