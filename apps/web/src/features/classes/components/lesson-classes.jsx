import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, LockOpen } from 'lucide-react';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { Section } from '../../../components/section.jsx';
import { EmptyState } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatDateTime } from '../../../utils/format.js';
import { CLASS_STATUS, classTitle } from '../../../utils/labels.js';
import { CloseLessonDialog } from '../../lessons/components/close-lesson-dialog.jsx';
import rowStyles from '../../lessons/components/lesson-rows.module.css';
import { OpenBadge } from '../../lessons/components/lesson-status-badge.jsx';
import { OpenLessonsDialog } from '../../lessons/components/open-lessons-dialog.jsx';

export function LessonClasses({ lesson }) {
  const [closing, setClosing] = useState(null);
  const [opening, setOpening] = useState(null);
  const classes = lesson.classes ?? [];
  const canOpen = ({ status, isOpen }) => lesson.isActive && status === 'active' && !isOpen;
  const openButton = classes.filter(canOpen).length > 1 && (
    <Button variant="primary" icon={LockOpen} onClick={() => setOpening({})}>
      {t('Mở cho nhiều lớp')}
    </Button>
  );
  return (
    <Section title={t('Mở bài theo lớp')} description={lesson.isActive ? t('Mở được cho lớp đang học. Mỗi lớp mở và khóa riêng.') : t('Bài đang ẩn. Hiện bài ở phần Nội dung rồi mới mở được cho lớp.')} actions={openButton}>
      {classes.length === 0 ? (
        <EmptyState title={t('Khóa này chưa có lớp')} action={<ButtonLink to={`/admin/courses/${lesson.courseId}`}>{t('Tới danh sách lớp')}</ButtonLink>}>
          {t('Tạo lớp và chọn giáo viên thì bài mới mở được cho học sinh.')}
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
                      {t('Mở lúc {openedAt}', { openedAt: formatDateTime(courseClass.openedAt) })}
                      {courseClass.openedBy && t(' bởi {fullName}', { fullName: courseClass.openedBy.fullName })}
                    </p>
                  )}
                </div>
                <div className={rowStyles.tags}>
                  <StatusBadge map={CLASS_STATUS} value={courseClass.status} />
                  <OpenBadge isOpen={courseClass.isOpen} />
                </div>
              </div>
              {canOpen(courseClass) && (
                <div className={cx(rowStyles.side, rowStyles.flush)}>
                  <Button icon={LockOpen} onClick={() => setOpening({ courseClass })} aria-label={t('Mở bài cho {name}', { name: classTitle(courseClass.name) })}>
                    {t('Mở bài')}
                  </Button>
                </div>
              )}
              {courseClass.isOpen && (
                <div className={cx(rowStyles.side, rowStyles.flush)}>
                  <Button icon={Lock} onClick={() => setClosing(courseClass)} aria-label={t('Khóa bài cho {name}', { name: classTitle(courseClass.name) })}>
                    {t('Khóa bài')}
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {opening && <OpenLessonsDialog courseId={lesson.courseId} lessons={[lesson]} courseClass={opening.courseClass} onClose={() => setOpening(null)} />}
      {closing && <CloseLessonDialog lesson={lesson} courseClass={closing} onClose={() => setClosing(null)} />}
    </Section>
  );
}
