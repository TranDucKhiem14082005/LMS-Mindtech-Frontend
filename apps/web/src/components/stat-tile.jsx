import styles from './stat-tile.module.css';

export function StatGrid({ children }) {
  return <ul className={styles.grid}>{children}</ul>;
}

export function StatTile({ icon: Icon, label, value }) {
  return (
    <li className={styles.tile}>
      <span className={styles.circle}>
        <Icon size={24} aria-hidden="true" />
      </span>
      <div>
        <p className={styles.label}>{label}</p>
        <p className={styles.value}>{value}</p>
      </div>
    </li>
  );
}
