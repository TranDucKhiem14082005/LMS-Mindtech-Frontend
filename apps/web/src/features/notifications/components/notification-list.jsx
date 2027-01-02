import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IconButton } from '../../../components/button.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatDateTime } from '../../../utils/format.js';
import { useAuth } from '../../auth/hooks/auth-provider.jsx';
import { describeNotification } from '../describe-notification.js';
import { useDeleteNotification, useMarkRead } from '../hooks/use-notifications.js';
import styles from './notification-list.module.css';

export function NotificationList({ items, onNavigate }) {
  const { user } = useAuth();
  const read = useMarkRead();
  const remove = useDeleteNotification();

  return (
    <ul className={styles.list}>
      {items.map((item) => {
        const { icon: Icon, title, detail, to } = describeNotification(item, user.role);
        const isUnread = !item.readAt;
        return (
          <li key={item.id} className={cx(styles.row, isUnread && styles.unread)}>
            <Link
              to={to}
              className={styles.link}
              onClick={() => {
                if (isUnread) read.mutate(item.id);
                onNavigate?.();
              }}
            >
              <span className={styles.circle}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className={styles.text}>
                <span className={styles.title}>
                  {title}
                  {isUnread && <span className={styles.new}>{t('Mới')}</span>}
                </span>
                <span>{detail}</span>
                <span className={styles.time}>{formatDateTime(item.createdAt)}</span>
              </span>
            </Link>
            <IconButton icon={Trash2} label={t('Xóa thông báo: {title}, {detail}', { title, detail })} disabled={remove.isPending} onClick={() => remove.mutate(item.id)} />
          </li>
        );
      })}
    </ul>
  );
}
