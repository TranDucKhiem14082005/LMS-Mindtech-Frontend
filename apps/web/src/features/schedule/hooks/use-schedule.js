import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getCalendar, getSchedule } from '../api/schedule-api.js';

export const SCHEDULE_QUERIES = ['calendar', 'class-schedule'];

export const useCalendar = ({ from, to, classId }) =>
  useQuery({
    queryKey: ['calendar', classId ?? 'all', from, to],
    queryFn: ({ signal }) => getCalendar({ from, to, classId }, signal),
    placeholderData: keepPreviousData,
  });

export const useSchedule = (classId) => useQuery({ queryKey: ['class-schedule', classId], queryFn: ({ signal }) => getSchedule(classId, signal) });
