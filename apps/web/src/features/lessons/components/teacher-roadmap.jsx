import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { Button, IconButton } from '../../../components/button.jsx';
import { formatDateTime, formatPercent } from '../../../utils/format.js';
import { LessonHistoryDialog } from './lesson-history-dialog.jsx';
import { OpenBadge } from './lesson-status-badge.jsx';
import { OpenLessonDialog } from './open-lesson-dialog.jsx';
import styles from './lesson-rows.module.css';

export function TeacherRoadmap({ lessons, stats }) {
  const [opening, setOpening] = useState(null);
  const [historyOf, setHistoryOf] = useState(null);
  const statsById = new Map(stats?.lessons.map((item) => [item.id, item]));

  return (
    <>
      <ol className={styles.list}>
        {lessons.map((lesson) => {
          const stat = statsById.get(lesson.id);
          return (
            <li key={lesson.id} className={styles.row}>
              <span className={styles.position}>{lesson.position}</span>
              <div className={styles.main}>
                <Link to={`/teacher/lessons/${lesson.id}`} className={styles.title}>
                  {lesson.title}
                </Link>
                <p className={styles.detail}>
                  {lesson.isOpen ? `Mở lúc ${formatDateTime(lesson.openedAt)}${lesson.openedBy ? ` bởi ${lesson.openedBy.fullName}` : ''}` : 'Học sinh chưa xem được nội dung'}
                </p>
                {lesson.isOpen && stat && (
                  <p className={styles.detail}>
                    {stat.completedCount}/{stats.studentCount} học sinh đã xong
                    {stat.averageBestPercent !== null && ` - Điểm ôn tập trung bình ${formatPercent(stat.averageBestPercent)}`}
                  </p>
                )}
              </div>
              <div className={styles.side}>
                <OpenBadge isOpen={lesson.isOpen} />
                {!lesson.isOpen && lesson.isActive !== false && (
                  <Button onClick={() => setOpening(lesson)} aria-label={`Mở bài ${lesson.title}`}>
                    Mở bài
                  </Button>
                )}
                <IconButton icon={History} label={`Lịch sử mở, khóa: ${lesson.title}`} onClick={() => setHistoryOf(lesson)} />
              </div>
            </li>
          );
        })}
      </ol>
      {historyOf && <LessonHistoryDialog lesson={historyOf} onClose={() => setHistoryOf(null)} />}
      {opening && <OpenLessonDialog lesson={opening} onClose={() => setOpening(null)} />}
    </>
  );
}
