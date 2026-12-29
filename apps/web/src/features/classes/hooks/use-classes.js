import { useQuery } from '@tanstack/react-query';
import { getClass, listClasses } from '../api/classes-api.js';

export const useClasses = (courseId) =>
  useQuery({ queryKey: ['classes', courseId], queryFn: ({ signal }) => listClasses(courseId, signal), enabled: Boolean(courseId) });
export const useClass = (id) => useQuery({ queryKey: ['class', id], queryFn: ({ signal }) => getClass(id, signal) });
