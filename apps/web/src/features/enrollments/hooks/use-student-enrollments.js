import { useListQuery } from '../../../hooks/use-list-query.js';
import { listEnrollments } from '../api/enrollments-api.js';

export const useStudentEnrollments = (studentId) =>
  useListQuery(['enrollments', 'student', studentId], { studentId, pageSize: 100 }, listEnrollments, { enabled: Boolean(studentId) });
