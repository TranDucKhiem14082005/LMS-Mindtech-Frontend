import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/button.jsx';
import { Section } from '../../../components/section.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { CLASS_STATUS } from '../../../utils/labels.js';
import { listAll } from '../../courses/api/list-all.js';
import { listCourseStudents } from '../../progress/api/progress-api.js';
import { useClasses } from '../hooks/use-classes.js';
import { ClassCard } from './class-card.jsx';
import { ClassFormDialog } from './class-form-dialog.jsx';
import { UnassignedStudents } from './unassigned-students.jsx';
import styles from './course-classes.module.css';

const EMPTY_TEXT = { active: t('Chưa có lớp nào đang học.'), upcoming: t('Chưa có lớp nào sắp khai giảng.'), finished: t('Chưa có lớp nào kết thúc.') };

const useRoster = (courseId) =>
  useQuery({
    queryKey: ['students', courseId, 'roster'],
    queryFn: ({ signal }) => listAll((params, options) => listCourseStudents(courseId, params, options), {}, signal),
  });

function ClassGroup({ status, classes, namesOf }) {
  const id = `class-group-${status}`;
  return (
    <section className={styles.group} aria-labelledby={id}>
      <h3 id={id} className={styles.title}>
        {CLASS_STATUS[status].label} <span className={styles.count}>{classes.length}</span>
      </h3>
      {classes.length === 0 ? (
        <p className={styles.empty}>{EMPTY_TEXT[status]}</p>
      ) : (
        <ul className={styles.grid}>
          {classes.map((item) => (
            <ClassCard key={item.id} courseClass={item} studentNames={namesOf(item.id)} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function CourseClasses({ course }) {
  const [isCreating, setIsCreating] = useState(false);
  const query = useClasses(course.id);
  const roster = useRoster(course.id);
  const rows = roster.data ?? [];
  const unassigned = rows.filter((row) => !row.class);
  const namesOf = (classId) => rows.filter((row) => row.class?.id === classId).map(({ student }) => student.fullName);

  return (
    <Section
      title={t('Lớp học')}
      description={t('Mỗi lớp có giáo viên, học sinh và tiến độ mở bài riêng.')}
      actions={
        <Button variant="primary" icon={Plus} onClick={() => setIsCreating(true)}>
          {t('Tạo lớp')}
        </Button>
      }
    >
      {unassigned.length > 0 && <UnassignedStudents course={course} rows={unassigned} />}
      <QueryView query={query} isEmpty={(classes) => classes.length === 0} empty={<EmptyState title={t('Khóa này chưa có lớp')}>{t('Tạo lớp, chọn giáo viên rồi xếp học sinh vào lớp.')}</EmptyState>}>
        {(classes) => Object.keys(CLASS_STATUS).map((status) => <ClassGroup key={status} status={status} classes={classes.filter((item) => item.status === status)} namesOf={namesOf} />)}
      </QueryView>
      {isCreating && <ClassFormDialog courseId={course.id} onClose={() => setIsCreating(false)} />}
    </Section>
  );
}
