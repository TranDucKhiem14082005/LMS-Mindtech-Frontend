import { useQuery } from '@tanstack/react-query';
import { getAttempt, getQuiz, listAttempts } from '../api/quiz-api.js';

export const useQuiz = (lessonId) =>
  useQuery({
    queryKey: ['quiz', lessonId],
    queryFn: ({ signal }) => getQuiz(lessonId, signal),
    staleTime: Infinity,
    gcTime: 0,
  });

export const useAttempts = (lessonId, studentId) =>
  useQuery({ queryKey: ['attempts', lessonId, studentId ?? 'me'], queryFn: ({ signal }) => listAttempts(lessonId, studentId, signal) });

export const useAttempt = (id) => useQuery({ queryKey: ['attempt', id], queryFn: ({ signal }) => getAttempt(id, signal) });
