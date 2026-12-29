import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EyeOff, History, Lock } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { Button, ButtonLink, IconButton } from '../../../components/button.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { cx } from '../../../utils/class-names.js';
import { formatDateTime } from '../../../utils/format.js';
import { CloseLessonDialog } from '../../lessons/components/close-lesson-dialog.jsx';
import { LessonHistoryDialog } from '../../lessons/components/lesson-history-dialog.jsx';
import rowStyles from '../../lessons/components/lesson-rows.module.css';
import { OpenBadge } from '../../lessons/components/lesson-status-badge.jsx';
import { useLessons } from '../../lessons/hooks/use-lessons.js';

const openText = ({ isOpen, openedAt, openedBy }) => (isOpen ? `Mở lúc ${formatDateTime(openedAt)}${openedBy ? ` bởi ${openedBy.fullName}` : ''}` : 'Học sinh của lớp chưa xem được');

export function ClassRoadmap({ courseClass }) {
  const query = useLessons(courseClass.course.id, courseClass.id);
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  return (
    <>
      <QueryView
        query={query}
        isEmpty={(lessons) => lessons.length === 0}
        empty={
          <EmptyState title="Lộ trình chưa có bài học" action={<ButtonLink to={`/admin/courses/${courseClass.course.id}?tab=lessons`}>Soạn lộ trình của khóa</ButtonLink>}>
            Lộ trình dùng chung cho mọi lớp của khóa.
          </EmptyState>
        }
      >
        {(lessons) => (
          <ol className={rowStyles.list}>
            {lessons.map((lesson) => (
              <li key={lesson.id} className={rowStyles.row}>
                <span className={rowStyles.position}>{lesson.position}</span>
                <div className={rowStyles.body}>
                  <div className={rowStyles.main}>
                    <Link to={`/admin/lessons/${lesson.id}`} className={rowStyles.title}>
                      {lesson.title}
                    </Link>
                    <p className={rowStyles.detail}>{openText(lesson)}</p>
                  </div>
                  <div className={rowStyles.tags}>
                    {!lesson.isActive && (
                      <Badge tone="warm" icon={EyeOff}>
                        Đang ẩn
                      </Badge>
                    )}
                    <OpenBadge isOpen={lesson.isOpen} />
                  </div>
                </div>
                <div className={cx(rowStyles.side, rowStyles.flush)}>
                  {lesson.isOpen && (
                    <Button icon={Lock} onClick={() => setOpen({ dialog: 'close', target: lesson })} aria-label={`Khóa bài: ${lesson.title}`}>
                      Khóa bài
                    </Button>
                  )}
                  <IconButton icon={History} label={`Lịch sử mở, khóa: ${lesson.title}`} onClick={() => setOpen({ dialog: 'history', target: lesson })} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </QueryView>
      {dialog === 'close' && <CloseLessonDialog lesson={target} courseClass={courseClass} onClose={close} />}
      {dialog === 'history' && <LessonHistoryDialog lesson={target} onClose={close} />}
    </>
  );
}
