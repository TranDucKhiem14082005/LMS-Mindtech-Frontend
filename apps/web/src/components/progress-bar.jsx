import styles from './progress-bar.module.css';
import { t } from '../i18n/i18n.js';

export function ProgressBar({ value, max, percent = max > 0 ? Math.floor((value / max) * 100) : 0, label, text, showPercent = false }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.track} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={text}>
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
      <span className={styles.text}>
        {text}
        {showPercent && ` (${percent}%)`}
      </span>
    </div>
  );
}

export function LessonProgressBar({ progress, label = t('Tiến trình'), showPercent }) {
  return (
    <ProgressBar
      label={label}
      value={progress.completedLessons}
      max={progress.totalLessons}
      percent={progress.completionPercent}
      text={t('{completedLessons}/{totalLessons} bài', { completedLessons: progress.completedLessons, totalLessons: progress.totalLessons })}
      showPercent={showPercent}
    />
  );
}
