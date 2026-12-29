import { useQuery } from '@tanstack/react-query';
import { getLesson, listLessons } from '../api/lessons-api.js';

export const useLessons = (courseId) => useQuery({ queryKey: ['lessons', courseId], queryFn: ({ signal }) => listLessons(courseId, signal) });
export const useLesson = (id) => useQuery({ queryKey: ['lesson', id], queryFn: ({ signal }) => getLesson(id, signal) });
