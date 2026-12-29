import { useQuery } from '@tanstack/react-query';
import { listQuestions } from '../api/questions-api.js';

export const useQuestions = (lessonId) => useQuery({ queryKey: ['questions', lessonId], queryFn: ({ signal }) => listQuestions(lessonId, signal) });
