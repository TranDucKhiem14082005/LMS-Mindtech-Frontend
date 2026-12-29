import { ButtonLink } from '../../../components/button.jsx';
import { PageHeader } from '../../../components/page-header.jsx';
import { QueryView } from '../../../components/states.jsx';
import { useCourseProgress } from '../hooks/use-progress.js';
import { StudentProgressDetail } from './progress-detail.jsx';

export function StudentProgressView({ courseId, studentId, backTo }) {
  const query = useCourseProgress(courseId, studentId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to={backTo}>Về khóa học</ButtonLink>}>
      {(progress) => (
        <>
          <PageHeader title={progress.student.fullName} backTo={backTo} backLabel={progress.course.name} />
          <StudentProgressDetail progress={progress} />
        </>
      )}
    </QueryView>
  );
}
