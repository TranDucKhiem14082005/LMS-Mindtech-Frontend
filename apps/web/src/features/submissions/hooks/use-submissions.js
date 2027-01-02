import { useQuery } from '@tanstack/react-query';
import { getMySubmission, getSubmissionForm, listStudentSubmissions } from '../api/submissions-api.js';

export const useSubmissionForm = (lessonId) => useQuery({ queryKey: ['submission-form', lessonId], queryFn: ({ signal }) => getSubmissionForm(lessonId, signal) });
export const useMySubmission = (lessonId) => useQuery({ queryKey: ['submission', lessonId], queryFn: ({ signal }) => getMySubmission(lessonId, signal) });
export const useStudentSubmissions = (lessonId, studentId) =>
  useQuery({ queryKey: ['submissions', 'student', lessonId, studentId], queryFn: ({ signal }) => listStudentSubmissions(lessonId, studentId, signal) });
