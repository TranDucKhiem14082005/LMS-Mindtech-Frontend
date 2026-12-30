import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getCalendar, getSchedule } from '../api/schedule-api.js';

export const SCHEDULE_QUERIES = ['calendar', 'class-schedule'];

// Lịch đang mở tự cập nhật khi Admin vừa đổi.
const REFRESH_MS = 60_000;

export const useCalendar = ({ from, to, classId }) =>
  useQuery({
    queryKey: ['calendar', classId ?? 'all', from, to],
    queryFn: ({ signal }) => getCalendar({ from, to, classId }, signal),
    placeholderData: keepPreviousData,
    refetchInterval: REFRESH_MS,
  });

export const useSchedule = (classId) => useQuery({ queryKey: ['class-schedule', classId], queryFn: ({ signal }) => getSchedule(classId, signal) });
