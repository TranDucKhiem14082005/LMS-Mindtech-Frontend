import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserRoundX } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { t } from '../../../i18n/i18n.js';
import { identityOf } from '../../../utils/labels.js';
import { AssignClassDialog } from '../../enrollments/components/assign-class-dialog.jsx';
import { toEnrollment } from './to-enrollment.js';
import styles from './unassigned-students.module.css';

const SHOWN = 6;

export function UnassignedStudents({ course, rows }) {
  const [assigning, setAssigning] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const shown = isExpanded ? rows : rows.slice(0, SHOWN);
  return (
    <section className={styles.box} aria-labelledby="unassigned-title">
      <h3 id="unassigned-title" className={styles.title}>
        <UserRoundX size={22} aria-hidden="true" />
        {t('Chưa xếp lớp ({count})', { count: rows.length })}
      </h3>
      <p>{t('Các em này vào được khóa nhưng mọi bài còn khóa. Xếp lớp để các em học cùng giáo viên.')}</p>
      <ul className={styles.list}>
        {shown.map((row) => (
          <li key={row.student.id} className={styles.row}>
            <span className={styles.person}>
              <Link to={`/admin/courses/${course.id}/students/${row.student.id}`} className={styles.name}>
                {row.student.fullName}
              </Link>
              <span className={styles.identity}>{identityOf(row.student)}</span>
            </span>
            <Button onClick={() => setAssigning(toEnrollment(row, course))} aria-label={t('Xếp lớp: {fullName}', { fullName: row.student.fullName })}>
              {t('Xếp lớp')}
            </Button>
          </li>
        ))}
      </ul>
      {rows.length > SHOWN && (
        <Button variant="ghost" aria-expanded={isExpanded} onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? t('Thu gọn') : t('Xem thêm {count} em', { count: rows.length - SHOWN })}
        </Button>
      )}
      {assigning && <AssignClassDialog enrollment={assigning} onClose={() => setAssigning(null)} />}
    </section>
  );
}
