import { useQuery } from '@tanstack/react-query';

const sameScope = (a, b) => JSON.stringify(a.slice(0, -1)) === JSON.stringify(b.slice(0, -1));

export function useListQuery(scope, params, fetchPage, options = {}) {
  const queryKey = [...scope, params];
  return useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchPage(params, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery && sameScope(previousQuery.queryKey, queryKey) ? previous : undefined,
    ...options,
  });
}
