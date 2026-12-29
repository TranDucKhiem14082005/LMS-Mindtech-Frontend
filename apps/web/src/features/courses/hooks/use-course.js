import { useQuery } from '@tanstack/react-query';
import { getCourse, listCategories } from '../api/courses-api.js';

export const useCourse = (id) => useQuery({ queryKey: ['course', id], queryFn: ({ signal }) => getCourse(id, signal) });
export const useCategories = () => useQuery({ queryKey: ['categories'], queryFn: ({ signal }) => listCategories(signal) });
