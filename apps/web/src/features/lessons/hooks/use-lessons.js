import { useQuery } from '@tanstack/react-query';
import { getLesson, getLessonHistory, listLessons } from '../api/lessons-api.js';

const SLIDES_POLL_MS = 4000;
const isConverting = (lesson) => lesson?.slides?.status === 'processing';

export const lessonsKey = (courseId, classId) => ['lessons', courseId, classId ?? 'all'];
export const useLessons = (courseId, classId) =>
  useQuery({
    queryKey: lessonsKey(courseId, classId),
    queryFn: ({ signal }) => listLessons(courseId, classId, signal),
    refetchInterval: ({ state }) => state.data?.some(isConverting) && SLIDES_POLL_MS,
  });
export const useLesson = (id) =>
  useQuery({
    queryKey: ['lesson', id],
    queryFn: ({ signal }) => getLesson(id, signal),
    refetchInterval: ({ state }) => isConverting(state.data) && SLIDES_POLL_MS,
  });
export const useLessonHistory = (id) => useQuery({ queryKey: ['lesson-history', id], queryFn: ({ signal }) => getLessonHistory(id, signal) });
