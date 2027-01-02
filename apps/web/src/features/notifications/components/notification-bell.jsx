import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { listNotifications } from '../api/notifications-api.js';
import { useMarkAllRead, useUnreadCount } from '../hooks/use-notifications.js';
import { NotificationList } from './notification-list.jsx';
import styles from './notification-bell.module.css';

const LATEST = { page: 1, pageSize: 5 };

function NotificationDialog({ unread, basePath, onClose }) {
  const query = useQuery({ queryKey: ['notifications', 'list', LATEST], queryFn: ({ signal }) => listNotifications(LATEST, signal) });
  const readAll = useMarkAllRead();
  return (
    <Dialog title={t('Thông báo')} onClose={onClose}>
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<EmptyState icon={Bell} title={t('Chưa có thông báo')} />}>
        {({ data }) => <NotificationList items={data} onNavigate={onClose} />}
      </QueryView>
      <DialogActions>
        {unread > 0 && (
          <Button icon={CheckCheck} loading={readAll.isPending} onClick={() => readAll.mutate()}>
            {t('Đọc tất cả')}
          </Button>
        )}
        <ButtonLink to={`${basePath}/notifications`} variant="primary" onClick={onClose}>
          {t('Xem tất cả')}
        </ButtonLink>
      </DialogActions>
    </Dialog>
  );
}

export function NotificationBell({ basePath, className }) {
  const [isOpen, setIsOpen] = useState(false);
  const unread = useUnreadCount();
  const label = unread ? t('Thông báo, {unread} chưa đọc', { unread }) : t('Thông báo');
  return (
    <>
      <button type="button" className={className} aria-label={label} title={label} onClick={() => setIsOpen(true)}>
        <span className={styles.bell}>
          <Bell size={22} aria-hidden="true" />
          {unread > 0 && <span className={styles.count}>{unread > 99 ? '99+' : unread}</span>}
        </span>
      </button>
      {isOpen && <NotificationDialog unread={unread} basePath={basePath} onClose={() => setIsOpen(false)} />}
    </>
  );
}
