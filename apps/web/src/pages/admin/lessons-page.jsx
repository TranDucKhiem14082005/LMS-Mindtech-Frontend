import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChartNoAxesColumn, ListOrdered, Plus } from 'lucide-react';
import { StatusBadge } from '../../components/badge.jsx';
import { Button, ButtonLink } from '../../components/button.jsx';
import { SelectField } from '../../components/fields.jsx';
import { FormPanel } from '../../features/courses/components/form-panel.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useClasses } from '../../features/classes/hooks/use-classes.js';
import { useAllCourses } from '../../features/courses/hooks/use-course.js';
import { CreateLessonDialog } from '../../features/lessons/components/admin-roadmap.jsx';
import { LessonOpenView } from '../../features/lessons/components/lesson-open-view.jsx';
import { CLASS_STATUS } from '../../utils/labels.js';

function LessonBoard({ courses }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isCreating, setIsCreating] = useState(false);
  const course = courses.find(({ id }) => id === searchParams.get('courseId')) ?? courses.find(({ activeClassCount }) => activeClassCount > 0) ?? courses[0];
  const query = useClasses(course.id);
  const choose = (courseId, classId) => setSearchParams({ courseId, ...(classId && { classId }) }, { replace: true });

  return (
    <>
      <QueryView query={query}>
        {(classes) => {
          const courseClass = classes.find(({ id }) => id === searchParams.get('classId'));
          return (
            <>
              <FormPanel title="Chọn khóa học và lớp" description="Chọn một lớp để mở, khóa bài và xem tiến độ của riêng lớp đó.">
                <div className={formStyles.grid}>
                  <SelectField label="Khóa học" options={courses.map(({ id, name }) => [id, name])} value={course.id} onChange={(event) => choose(event.target.value)} />
                  <SelectField
                    label="Lớp"
                    options={[['', classes.length > 0 ? `Cả khóa (${classes.length} lớp)` : 'Khóa chưa có lớp'], ...classes.map(({ id, name, status }) => [id, `${name} - ${CLASS_STATUS[status].label.toLowerCase()}`])]}
                    value={courseClass?.id ?? ''}
                    onChange={(event) => choose(course.id, event.target.value)}
                  />
                </div>
                <div className={formStyles.actions}>
                  <Button icon={Plus} onClick={() => setIsCreating(true)}>
                    Thêm bài học
                  </Button>
                  <ButtonLink icon={ListOrdered} to={`/admin/courses/${course.id}?tab=lessons`}>
                    Sắp xếp lộ trình
                  </ButtonLink>
                  <ButtonLink icon={ChartNoAxesColumn} to={courseClass ? `/admin/courses/${course.id}/classes/${courseClass.id}` : `/admin/courses/${course.id}?tab=students`}>
                    {courseClass ? 'Tiến trình của lớp' : 'Tiến trình học sinh'}
                  </ButtonLink>
                </div>
              </FormPanel>
              <section className={formStyles.sectionGap} aria-label="Danh sách bài học">
                <div className={formStyles.toolbar}>
                  <h2>{courseClass?.name ?? course.name}</h2>
                  {courseClass && <StatusBadge map={CLASS_STATUS} value={courseClass.status} />}
                </div>
                <LessonOpenView
                  courseId={course.id}
                  courseClass={courseClass}
                  classes={classes}
                  emptyAction={
                    <Button variant="primary" icon={Plus} onClick={() => setIsCreating(true)}>
                      Thêm bài đầu tiên
                    </Button>
                  }
                />
              </section>
            </>
          );
        }}
      </QueryView>
      {isCreating && <CreateLessonDialog courseId={course.id} onClose={() => setIsCreating(false)} />}
    </>
  );
}

export function LessonsPage() {
  const query = useAllCourses();
  return (
    <>
      <PageHeader title="Bài học" lead="Mở, khóa bài cho từng lớp hoặc cả khóa, soạn câu hỏi và xem học sinh học tới đâu." />
      <QueryView
        query={query}
        isEmpty={(courses) => courses.length === 0}
        empty={
          <EmptyState title="Chưa có khóa học" action={<ButtonLink to="/admin/courses/new">Tạo khóa học</ButtonLink>}>
            Tạo khóa học trước rồi mới soạn được bài.
          </EmptyState>
        }
      >
        {(courses) => <LessonBoard courses={courses} />}
      </QueryView>
    </>
  );
}
