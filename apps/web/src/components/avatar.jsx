import { cx } from '../utils/class-names.js';
import { initials } from '../utils/initials.js';
import styles from './avatar.module.css';

export function Avatar({ user, large = false }) {
  const className = cx(styles.avatar, large && styles.large);
  if (user.hasAvatar) {
    return <img className={className} src={`/api/v1/users/${user.id}/avatar?v=${encodeURIComponent(user.updatedAt)}`} alt="" />;
  }
  return (
    <span className={className} aria-hidden="true">
      {initials(user.fullName)}
    </span>
  );
}
