import { useQuery } from '@tanstack/react-query';
import { getLesson, getLessonHistory, listLessons } from '../api/lessons-api.js';

export const lessonsKey = (courseId, classId) => ['lessons', courseId, classId ?? 'all'];
export const useLessons = (courseId, classId) =>
  useQuery({ queryKey: lessonsKey(courseId, classId), queryFn: ({ signal }) => listLessons(courseId, classId, signal) });
export const useLesson = (id) => useQuery({ queryKey: ['lesson', id], queryFn: ({ signal }) => getLesson(id, signal) });
export const useLessonHistory = (id) => useQuery({ queryKey: ['lesson-history', id], queryFn: ({ signal }) => getLessonHistory(id, signal) });
