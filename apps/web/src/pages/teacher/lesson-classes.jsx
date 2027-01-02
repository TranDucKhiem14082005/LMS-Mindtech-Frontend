import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/badge.jsx';
import { Button } from '../../components/button.jsx';
import { Section } from '../../components/section.jsx';
import { EmptyState } from '../../components/states.jsx';
import { OpenBadge } from '../../features/lessons/components/lesson-status-badge.jsx';
import { OpenLessonDialog } from '../../features/lessons/components/open-lesson-dialog.jsx';
import { describeOpening } from '../../features/lessons/lesson-status.js';
import { t } from '../../i18n/i18n.js';
import { CLASS_STATUS } from '../../utils/labels.js';
import styles from './teacher-pages.module.css';

const CLOSED_TEXT = {
  active: t('Học sinh chưa xem được nội dung'),
  upcoming: t('Lớp chưa bắt đầu học nên chưa mở bài được'),
  finished: t('Lớp đã kết thúc nên không mở thêm bài được'),
};

export function LessonClasses({ lesson }) {
  const [opening, setOpening] = useState(null);
  return (
    <Section title={t('Mở bài theo lớp')}>
      {lesson.classes.length === 0 ? (
        <EmptyState title={t('Chưa có lớp')}>{t('Admin giao lớp của khóa này cho bạn xong thì mới mở bài được.')}</EmptyState>
      ) : (
        <ul className={styles.rows}>
          {lesson.classes.map((item) => (
            <li key={item.id} className={styles.row}>
              <div className={styles.rowMain}>
                <Link to={`/teacher/classes/${item.id}`} className={styles.rowLink}>
                  {item.name}
                </Link>
                <p className={styles.label}>{item.isOpen ? describeOpening(item) : CLOSED_TEXT[item.status]}</p>
              </div>
              <StatusBadge map={CLASS_STATUS} value={item.status} />
              <OpenBadge isOpen={item.isOpen} />
              {!item.isOpen && item.status === 'active' && lesson.isActive !== false && (
                <Button onClick={() => setOpening(item)} aria-label={t('Mở bài cho {name}', { name: item.name })}>
                  {t('Mở bài')}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {opening && <OpenLessonDialog lesson={lesson} courseClass={opening} onClose={() => setOpening(null)} />}
    </Section>
  );
}
