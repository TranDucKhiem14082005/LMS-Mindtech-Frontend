import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Badge, StatusBadge } from '../../../components/badge.jsx';
import { ButtonLink } from '../../../components/button.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { useReorder } from '../../../hooks/use-reorder.js';
import { t, withCount } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatGrades } from '../../../utils/format.js';
import { COURSE_LEVEL, COURSE_STATUS } from '../../../utils/labels.js';
import { orderProgramCourses } from '../../programs/api/programs-api.js';
import { isOnLanding, replaceInProgram } from '../course-groups.js';
import { ALL_COURSES_KEY } from '../hooks/use-course.js';
import styles from './course-group.module.css';

const nameOf = ({ name }) => name;

function Stat({ value, unit }) {
  return (
    <span className={cx(styles.stat, value > 0 && styles.hasValue)}>
      <strong>{value}</strong> {withCount(unit, value)}
    </span>
  );
}

function CourseText({ course, isStretched, isHidden }) {
  const grades = formatGrades(course);
  return (
    <div className={styles.main}>
      <h3 className={styles.name}>
        <Link to={`/admin/courses/${course.id}`} className={cx(styles.link, isStretched && styles.stretched)}>
          {course.name}
        </Link>
      </h3>
      <p className={styles.meta}>
        <span>{course.code}</span>
        {grades && <strong className={styles.grades}>{grades}</strong>}
        {course.previous && <span>{t('Học sau: {name}', { name: course.previous.name })}</span>}
        {isHidden && <span>{t('Đang ẩn trên trang giới thiệu')}</span>}
      </p>
    </div>
  );
}

function CourseRow({ course, order, onOpen }) {
  return (
    <li className={styles.row}>
      <span className={styles.order} aria-hidden="true">
        {order}
      </span>
      <CourseText course={course} isStretched />
      <div className={styles.facts}>
        <span className={styles.level}>{course.level && <StatusBadge map={COURSE_LEVEL} value={course.level} />}</span>
        <span className={styles.status}>
          {course.status === 'active' ? <span className={styles.active}>{COURSE_STATUS.active.label}</span> : <StatusBadge map={COURSE_STATUS} value={course.status} />}
        </span>
        <Stat value={course.activeClassCount ?? 0} unit={t('lớp đang học')} />
        <Stat value={course.studentCount ?? 0} unit={t('học sinh')} />
        <Stat value={course.lessonCount} unit={t('bài')} />
        {course.classesWithoutTeacher > 0 && (
          <span className={styles.alert}>
            <Badge tone="warm">{t('{classesWithoutTeacher} lớp chưa có giáo viên', { classesWithoutTeacher: course.classesWithoutTeacher })}</Badge>
          </span>
        )}
        {course.unassignedCount > 0 && (
          <span className={styles.alert}>
            <Badge tone="warm">{t('{unassignedCount} học sinh chưa xếp lớp', { unassignedCount: course.unassignedCount })}</Badge>
          </span>
        )}
      </div>
      <div className={styles.actions}>
        <ActionMenu
          label={t('Thao tác: {name}', { name: course.name })}
          items={[
            { label: t('Xem nhanh'), icon: Eye, onSelect: () => onOpen('view', course) },
            { label: t('Sửa thông tin'), icon: Pencil, to: `/admin/courses/${course.id}/edit` },
            { label: t('Xóa khóa học'), icon: Trash2, danger: true, onSelect: () => onOpen('delete', course) },
          ]}
        />
      </div>
    </li>
  );
}

function SortableCourses({ program, courses }) {
  const { listRef, move, moveTo, isSaving, announcement } = useReorder({
    items: courses,
    queryKey: ALL_COURSES_KEY,
    save: (ids) => orderProgramCourses(program.id, ids),
    nameOf,
    merge: (current, ordered) => replaceInProgram(current, program.id, ordered),
  });
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <SortableList items={courses} nameOf={nameOf} onMove={(from, to) => moveTo(from, to)} listRef={listRef} className={styles.list} rowClassName={cx(styles.row, styles.sorting)} disabled={isSaving}>
        {(course, index, handle) => (
          <>
            {handle}
            <span className={styles.order} aria-hidden="true">
              {index + 1}
            </span>
            <CourseText course={course} isHidden={!isOnLanding(course)} />
            <div className={cx(styles.actions, styles.sortActions)}>
              <ButtonLink icon={Pencil} to={`/admin/courses/${course.id}/edit`} aria-label={t('Sửa khóa học: {name}', { name: course.name })}>
                {t('Sửa')}
              </ButtonLink>
              <ReorderButtons id={course.id} name={course.name} index={index} count={courses.length} onMove={move} />
            </div>
          </>
        )}
      </SortableList>
    </>
  );
}

export function CourseGroup({ program, courses, orderOf, isSorting, onOpen }) {
  const id = useId();
  return (
    <section className={styles.group} aria-labelledby={id}>
      <div className={styles.head}>
        <div className={styles.headText}>
          <h2 id={id} className={styles.title}>
            {program.name}
            <span className={styles.count}>{t('{count} khóa', { count: courses.length })}</span>
          </h2>
          {program.description && <p className={styles.description}>{program.description}</p>}
        </div>
        {program.id && !isSorting && (
          <ButtonLink variant="ghost" icon={Plus} to={`/admin/courses/new?programId=${program.id}`} aria-label={t('Thêm khóa vào {name}', { name: program.name })}>
            {t('Thêm khóa')}
          </ButtonLink>
        )}
      </div>
      {courses.length === 0 && <p className={styles.empty}>{t('Chương trình này chưa có khóa học.')}</p>}
      {courses.length > 0 && isSorting && program.id && <SortableCourses program={program} courses={courses} />}
      {courses.length > 0 && !(isSorting && program.id) && (
        <ol className={styles.list}>
          {courses.map((course) => (
            <CourseRow key={course.id} course={course} order={orderOf.get(course.id)} onOpen={onOpen} />
          ))}
        </ol>
      )}
    </section>
  );
}
