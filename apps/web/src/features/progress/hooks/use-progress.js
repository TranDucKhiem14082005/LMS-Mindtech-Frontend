import { useQuery } from '@tanstack/react-query';
import { getCourseProgress, getLessonStats } from '../api/progress-api.js';

export const useCourseProgress = (courseId, studentId) =>
  useQuery({ queryKey: ['progress', courseId, studentId ?? 'me'], queryFn: ({ signal }) => getCourseProgress(courseId, studentId, signal) });

export const useLessonStats = (courseId, classId) =>
  useQuery({ queryKey: ['lesson-stats', courseId, classId ?? 'all'], queryFn: ({ signal }) => getLessonStats(courseId, classId, signal) });
