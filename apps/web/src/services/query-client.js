import { QueryClient } from '@tanstack/react-query';

export function createQueryClient(overrides = {}) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (count, error) => (error?.status === 0 || error?.status >= 500) && count < 1,
        ...overrides,
      },
    },
  });
}
