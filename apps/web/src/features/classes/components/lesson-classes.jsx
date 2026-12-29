import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { Section } from '../../../components/section.jsx';
import { EmptyState } from '../../../components/states.jsx';
import { cx } from '../../../utils/class-names.js';
import { formatDateTime } from '../../../utils/format.js';
import { CLASS_STATUS, classTitle } from '../../../utils/labels.js';
import { CloseLessonDialog } from '../../lessons/components/close-lesson-dialog.jsx';
import rowStyles from '../../lessons/components/lesson-rows.module.css';
import { OpenBadge } from '../../lessons/components/lesson-status-badge.jsx';

export function LessonClasses({ lesson }) {
  const [closing, setClosing] = useState(null);
  const classes = lesson.classes ?? [];
  return (
    <Section title="Mở bài theo lớp" description="Giáo viên của lớp mở bài. Admin khóa lại được cho từng lớp.">
      {classes.length === 0 ? (
        <EmptyState title="Khóa này chưa có lớp" action={<ButtonLink to={`/admin/courses/${lesson.courseId}`}>Tới danh sách lớp</ButtonLink>}>
          Tạo lớp và chọn giáo viên thì bài mới mở được cho học sinh.
        </EmptyState>
      ) : (
        <ul className={rowStyles.list}>
          {classes.map((courseClass) => (
            <li key={courseClass.id} className={rowStyles.row}>
              <div className={rowStyles.body}>
                <div className={rowStyles.main}>
                  <Link to={`/admin/courses/${lesson.courseId}/classes/${courseClass.id}?tab=lessons`} className={rowStyles.title}>
                    {courseClass.name}
                  </Link>
                  {courseClass.isOpen && (
                    <p className={rowStyles.detail}>
                      Mở lúc {formatDateTime(courseClass.openedAt)}
                      {courseClass.openedBy && ` bởi ${courseClass.openedBy.fullName}`}
                    </p>
                  )}
                </div>
                <div className={rowStyles.tags}>
                  <StatusBadge map={CLASS_STATUS} value={courseClass.status} />
                  <OpenBadge isOpen={courseClass.isOpen} />
                </div>
              </div>
              {courseClass.isOpen && (
                <div className={cx(rowStyles.side, rowStyles.flush)}>
                  <Button icon={Lock} onClick={() => setClosing(courseClass)} aria-label={`Khóa bài cho ${classTitle(courseClass.name)}`}>
                    Khóa bài
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {closing && <CloseLessonDialog lesson={lesson} courseClass={closing} onClose={() => setClosing(null)} />}
    </Section>
  );
}
