import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChartNoAxesColumn, CircleHelp, EyeOff, History, Lock, LockOpen, Pencil, School } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { CheckboxField } from '../../../components/fields.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatPercent } from '../../../utils/format.js';
import { describeOpening } from '../lesson-status.js';
import { CloseLessonDialog } from './close-lesson-dialog.jsx';
import { LessonHistoryDialog } from './lesson-history-dialog.jsx';
import styles from './lesson-open-list.module.css';
import rowStyles from './lesson-rows.module.css';
import { OpenBadge, OpenCountBadge } from './lesson-status-badge.jsx';
import { OpenLessonsDialog } from './open-lessons-dialog.jsx';

const NOT_READY = { upcoming: t('Lớp chưa bắt đầu học nên chưa mở bài được.'), finished: t('Lớp đã kết thúc nên không mở thêm bài.') };

function ResultLine({ stat, studentCount }) {
  if (!stat || !studentCount) return null;
  return (
    <p className={rowStyles.detail}>
      {t('{completedCount}/{studentCount} học sinh đã xong', { completedCount: stat.completedCount, studentCount })}
      {stat.averageBestPercent !== null && t(' - Điểm ôn tập trung bình {averageBestPercent}', { averageBestPercent: formatPercent(stat.averageBestPercent) })}
    </p>
  );
}

// Danh sách bài để Admin mở và khóa. Có courseClass: chỉ lớp đó. Không có: cả khóa, chọn lớp lúc mở.
export function LessonOpenList({ courseId, lessons, stats, courseClass, classes = [] }) {
  const [selected, setSelected] = useState([]);
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  const activeCount = classes.filter(({ status }) => status === 'active').length;
  const canOpen = courseClass ? courseClass.status === 'active' : activeCount > 0;
  const isWaiting = (lesson) => canOpen && lesson.isActive && (courseClass ? !lesson.isOpen : lesson.openActiveClassCount < activeCount);
  const waiting = lessons.filter(isWaiting);
  const chosen = waiting.filter(({ id }) => selected.includes(id));
  const statOf = new Map(stats?.lessons.map((item) => [item.id, item]));
  const toggle = (id) => setSelected((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  const notReady = courseClass ? NOT_READY[courseClass.status] : !canOpen && t('Khóa chưa có lớp nào đang học nên chưa mở bài được.');

  return (
    <>
      {waiting.length > 0 ? (
        <div className={cx(styles.toolbar, chosen.length > 0 && styles.sticky)}>
          <CheckboxField
            label={t('Chọn tất cả {count} bài chưa mở', { count: waiting.length })}
            checked={chosen.length === waiting.length}
            onChange={() => setSelected(chosen.length === waiting.length ? [] : waiting.map(({ id }) => id))}
          />
          <Button variant="primary" icon={LockOpen} disabled={chosen.length === 0} onClick={() => setOpen({ dialog: 'open', target: chosen })}>
            {chosen.length > 0 ? t('Mở {count} bài đã chọn', { count: chosen.length }) : t('Mở bài đã chọn')}
          </Button>
        </div>
      ) : (
        <p className={styles.note}>{notReady || t('Mọi bài đang dùng đều đã mở.')}</p>
      )}
      <ol className={rowStyles.list}>
        {lessons.map((lesson) => {
          const path = `/admin/lessons/${lesson.id}`;
          return (
            <li key={lesson.id} className={rowStyles.row}>
              {waiting.length > 0 && (
                <input type="checkbox" className={styles.check} aria-label={t('Chọn bài: {name}', { name: lesson.title })} checked={chosen.includes(lesson)} disabled={!isWaiting(lesson)} onChange={() => toggle(lesson.id)} />
              )}
              <span className={rowStyles.position}>{lesson.position}</span>
              <div className={rowStyles.body}>
                <div className={rowStyles.main}>
                  <Link to={path} className={rowStyles.title}>
                    {lesson.title}
                  </Link>
                  {courseClass && <p className={rowStyles.detail}>{lesson.isOpen ? describeOpening(lesson) : t('Học sinh của lớp chưa xem được')}</p>}
                  {lesson.isOpen && <ResultLine stat={statOf.get(lesson.id)} studentCount={stats?.studentCount} />}
                </div>
                <div className={rowStyles.tags}>
                  {!lesson.isActive && (
                    <Badge tone="warm" icon={EyeOff}>
                      {t('Đang ẩn')}
                    </Badge>
                  )}
                  {courseClass ? <OpenBadge isOpen={lesson.isOpen} /> : <OpenCountBadge openCount={lesson.openClassCount} classCount={classes.length} />}
                </div>
              </div>
              <div className={cx(rowStyles.side, rowStyles.flush)}>
                {isWaiting(lesson) && (
                  <Button icon={LockOpen} onClick={() => setOpen({ dialog: 'open', target: [lesson] })} aria-label={t('Mở bài: {name}', { name: lesson.title })}>
                    {t('Mở bài')}
                  </Button>
                )}
                {courseClass && lesson.isOpen && (
                  <Button icon={Lock} onClick={() => setOpen({ dialog: 'close', target: lesson })} aria-label={t('Khóa bài: {name}', { name: lesson.title })}>
                    {t('Khóa bài')}
                  </Button>
                )}
                <ActionMenu
                  label={t('Thao tác: {name}', { name: lesson.title })}
                  items={[
                    { label: t('Soạn bài'), icon: Pencil, to: path },
                    { label: t('Câu hỏi ôn tập'), icon: CircleHelp, to: `${path}#cau-hoi` },
                    { label: t('Kết quả học sinh'), icon: ChartNoAxesColumn, to: `${path}#hoc-sinh` },
                    { label: t('Mở, khóa theo lớp'), icon: School, to: `${path}#lop` },
                    { label: t('Lịch sử mở, khóa'), icon: History, onSelect: () => setOpen({ dialog: 'history', target: lesson }) },
                  ]}
                />
              </div>
            </li>
          );
        })}
      </ol>
      {dialog === 'open' && <OpenLessonsDialog courseId={courseId} lessons={target} courseClass={courseClass} onOpened={() => setSelected((ids) => ids.filter((id) => !target.some((lesson) => lesson.id === id)))} onClose={close} />}
      {dialog === 'close' && <CloseLessonDialog lesson={target} courseClass={courseClass} onClose={close} />}
      {dialog === 'history' && <LessonHistoryDialog lesson={target} onClose={close} />}
    </>
  );
}
