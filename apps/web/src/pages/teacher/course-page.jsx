import { useParams, useSearchParams } from 'react-router-dom';
import { StatusBadge } from '../../components/badge.jsx';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { TabNav } from '../../components/tabs.jsx';
import { CourseInfo } from '../../features/courses/components/course-info.jsx';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { TeacherRoadmap } from '../../features/lessons/components/teacher-roadmap.jsx';
import { useLessons } from '../../features/lessons/hooks/use-lessons.js';
import { StudentProgressList } from '../../features/progress/components/student-progress-list.jsx';
import { useLessonStats } from '../../features/progress/hooks/use-progress.js';
import { COURSE_STATUS } from '../../utils/labels.js';

const TABS = [
  { id: 'lessons', text: 'Lộ trình' },
  { id: 'students', text: 'Học sinh' },
];

function RoadmapTab({ courseId }) {
  const query = useLessons(courseId);
  const stats = useLessonStats(courseId);
  return (
    <QueryView query={query} isEmpty={(lessons) => lessons.length === 0} empty={<EmptyState title="Khóa học chưa có bài học">Admin đang soạn lộ trình.</EmptyState>}>
      {(lessons) => <TeacherRoadmap lessons={lessons} stats={stats.data} />}
    </QueryView>
  );
}

export function CoursePage() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const query = useCourse(courseId);
  const tab = searchParams.get('tab') === 'students' ? 'students' : 'lessons';

  return (
    <QueryView query={query} errorAction={<ButtonLink to="/teacher/courses">Về danh sách khóa học</ButtonLink>}>
      {(course) => (
        <>
          <PageHeader
            title={course.name}
            backTo="/teacher/courses"
            backLabel="Khóa học"
            meta={
              <>
                <span>{course.code}</span>
                <span>
                  {course.studentCount} học sinh, đã mở {course.openedLessonCount}/{course.lessonCount} bài
                </span>
                {course.canManageQuestions && <span>Được soạn câu hỏi ôn tập</span>}
                {course.status !== 'active' && <StatusBadge map={COURSE_STATUS} value={course.status} />}
              </>
            }
          />
          <CourseInfo course={course} />
          <TabNav label="Nội dung khóa học" tabs={TABS} current={tab} />
          {tab === 'lessons' ? <RoadmapTab courseId={courseId} /> : <StudentProgressList courseId={courseId} basePath={`/teacher/courses/${courseId}/students`} />}
        </>
      )}
    </QueryView>
  );
}
