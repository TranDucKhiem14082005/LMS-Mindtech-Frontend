import { Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '../../../components/avatar.jsx';
import { LogoutButton } from '../../../components/logout-button.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { homeOf } from '../../../utils/role-paths.js';
import { useAuth } from '../../auth/hooks/auth-provider.jsx';
import { NotificationBell } from '../../notifications/components/notification-bell.jsx';
import styles from './account-bar.module.css';
import { DisplaySwitch } from './display-switch.jsx';

export function AccountBar({ sidebar = false }) {
  const { user } = useAuth();
  const basePath = homeOf(user.role);
  return (
    <div className={cx(styles.bar, sidebar && styles.sidebar)}>
      <Link to={`${basePath}/profile`} className={styles.profile} aria-label={t('Hồ sơ của tôi')} title={user.fullName}>
        <Avatar user={user} />
        <span className={styles.name}>{user.fullName}</span>
      </Link>
      <DisplaySwitch className={styles.display} isNarrow />
      <div className={styles.icons}>
        <NotificationBell basePath={basePath} className={styles.icon} />
        <Link to={`${basePath}/settings`} className={styles.icon} aria-label={t('Cài đặt')} title={t('Cài đặt')}>
          <Settings size={22} aria-hidden="true" />
        </Link>
      </div>
      <LogoutButton className={styles.logout} />
    </div>
  );
}
