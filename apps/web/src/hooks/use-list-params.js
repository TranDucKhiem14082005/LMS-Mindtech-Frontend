import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useListParams(defaults = {}, prefix = '') {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = { page: Math.max(1, Number.parseInt(searchParams.get(`${prefix}page`), 10) || 1) };
  for (const [key, fallback] of Object.entries(defaults)) params[key] = searchParams.get(prefix + key) ?? fallback;

  const setParam = useCallback(
    (key, value) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value === '' || value === null || value === undefined) next.delete(prefix + key);
          else next.set(prefix + key, String(value));
          if (key !== 'page') next.delete(`${prefix}page`);
          return next;
        },
        { replace: key !== 'page' },
      );
    },
    [setSearchParams, prefix],
  );

  return { params, setParam };
}
