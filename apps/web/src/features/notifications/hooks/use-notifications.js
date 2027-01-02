import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../../../components/toast.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { deleteNotification, getUnreadCount, markAllRead, markRead } from '../api/notifications-api.js';

const POLL_MS = 30_000;
const AFFECTED = ['lessons', 'courses', 'course', 'dashboard', 'students', 'lesson-stats', 'class', 'classes', 'progress'];

export function useUnreadCount() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const previous = useRef(null);
  const { data: count } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: ({ signal }) => getUnreadCount(signal),
    refetchInterval: POLL_MS,
  });

  useEffect(() => {
    if (count === undefined) return;
    if (previous.current !== null && count > previous.current) {
      toast.info(t('Bạn có {count} thông báo mới.', { count: count - previous.current }));
      queryClient.invalidateQueries({ queryKey: ['notifications', 'list'] });
      AFFECTED.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
    }
    previous.current = count;
  }, [count, queryClient, toast]);

  return count ?? 0;
}

const INVALIDATE = { invalidate: ['notifications'] };

export const useMarkRead = () => useApiMutation(markRead, { ...INVALIDATE, toastError: false });
export const useMarkAllRead = () => useApiMutation(markAllRead, { ...INVALIDATE, successMessage: t('Đã đánh dấu đọc tất cả.') });
export const useDeleteNotification = () => useApiMutation(deleteNotification, { ...INVALIDATE, successMessage: t('Đã xóa thông báo.') });
