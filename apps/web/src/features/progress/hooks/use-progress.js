import { useQuery } from '@tanstack/react-query';
import { getCourseProgress, getLessonStats } from '../api/progress-api.js';

export const useCourseProgress = (courseId, studentId) =>
  useQuery({ queryKey: ['progress', courseId, studentId ?? 'me'], queryFn: ({ signal }) => getCourseProgress(courseId, studentId, signal) });

export const useLessonStats = (courseId) => useQuery({ queryKey: ['lesson-stats', courseId], queryFn: ({ signal }) => getLessonStats(courseId, signal) });
