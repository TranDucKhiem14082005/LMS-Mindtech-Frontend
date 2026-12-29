import { useQueries } from '@tanstack/react-query';
import { listEnrollments } from '../api/enrollments-api.js';

export function useEnrollmentCounts(filters, courseId) {
  const results = useQueries({
    queries: filters.map((filter) => {
      const params = { ...filter, courseId, pageSize: 1 };
      return { queryKey: ['enrollments', 'count', params], queryFn: ({ signal }) => listEnrollments(params, signal) };
    }),
  });
  return results.map(({ data }) => data?.meta.total);
}
