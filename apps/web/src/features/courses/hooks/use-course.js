import { useQuery } from '@tanstack/react-query';
import { getCourse, getPublicCourse, listCourses } from '../api/courses-api.js';
import { listAll } from '../api/list-all.js';

export const ALL_COURSES_KEY = ['courses', 'all'];

export const useCourse = (id) => useQuery({ queryKey: ['course', id], queryFn: ({ signal }) => getCourse(id, signal) });
export const usePublicCourse = (id) => useQuery({ queryKey: ['public-courses', id], queryFn: ({ signal }) => getPublicCourse(id, signal) });
export const useAllCourses = () => useQuery({ queryKey: ALL_COURSES_KEY, queryFn: ({ signal }) => listAll(listCourses, { sort: 'program' }, signal) });
