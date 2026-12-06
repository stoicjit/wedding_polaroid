import { useEffect, useState } from "react";

/** Delays updates to a string; an empty value is applied immediately so "clear" feels instant. */
export function useDebouncedValue(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return value === "" ? "" : debounced;
}
