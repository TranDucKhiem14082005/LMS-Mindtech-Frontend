import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { Button, IconButton } from '../../../components/button.jsx';
import { t } from '../../../i18n/i18n.js';
import { formatPercent } from '../../../utils/format.js';
import { describeOpening } from '../lesson-status.js';
import { LessonHistoryDialog } from './lesson-history-dialog.jsx';
import { OpenBadge, OpenClassesBadge } from './lesson-status-badge.jsx';
import { OpenLessonDialog } from './open-lesson-dialog.jsx';
import styles from './lesson-rows.module.css';

// Có courseClass: lộ trình của một lớp, mở bài được khi lớp đang học. Không có: chỉ xem cả khóa.
export function TeacherRoadmap({ lessons, stats, courseClass }) {
  const [opening, setOpening] = useState(null);
  const [historyOf, setHistoryOf] = useState(null);
  const statsById = new Map(stats?.lessons.map((item) => [item.id, item]));
  const query = courseClass ? `?class=${courseClass.id}` : '';

  return (
    <>
      <ol className={styles.list}>
        {lessons.map((lesson) => {
          const stat = statsById.get(lesson.id);
          return (
            <li key={lesson.id} className={styles.row}>
              <span className={styles.position}>{lesson.position}</span>
              <div className={styles.main}>
                <Link to={`/teacher/lessons/${lesson.id}${query}`} className={styles.title}>
                  {lesson.title}
                </Link>
                {courseClass && <p className={styles.detail}>{lesson.isOpen ? describeOpening(lesson) : t('Học sinh chưa xem được nội dung')}</p>}
                {lesson.isOpen && stat && (
                  <p className={styles.detail}>
                    {t('{completedCount}/{studentCount} học sinh đã xong', { completedCount: stat.completedCount, studentCount: stats.studentCount })}
                    {stat.averageBestPercent !== null && t(' - Điểm ôn tập trung bình {averageBestPercent}', { averageBestPercent: formatPercent(stat.averageBestPercent) })}
                  </p>
                )}
              </div>
              <div className={styles.side}>
                {courseClass ? <OpenBadge isOpen={lesson.isOpen} /> : <OpenClassesBadge count={lesson.openClassCount} />}
                {courseClass?.status === 'active' && !lesson.isOpen && lesson.isActive !== false && (
                  <Button onClick={() => setOpening(lesson)} aria-label={t('Mở bài {name}', { name: lesson.title })}>
                    {t('Mở bài')}
                  </Button>
                )}
                <IconButton icon={History} label={t('Lịch sử mở, khóa: {name}', { name: lesson.title })} onClick={() => setHistoryOf(lesson)} />
              </div>
            </li>
          );
        })}
      </ol>
      {historyOf && <LessonHistoryDialog lesson={historyOf} onClose={() => setHistoryOf(null)} />}
      {opening && <OpenLessonDialog lesson={opening} courseClass={courseClass} onClose={() => setOpening(null)} />}
    </>
  );
}
