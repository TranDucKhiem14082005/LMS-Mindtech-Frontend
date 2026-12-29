import { useParams } from 'react-router-dom';
import { FileUpload, IMAGE_RULES } from '../../components/file-upload.jsx';
import formStyles from '../../components/form.module.css';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { updateCourse, uploadThumbnail } from '../../features/courses/api/courses-api.js';
import { CourseForm } from '../../features/courses/components/course-form.jsx';
import { CourseThumbnail } from '../../features/courses/components/course-thumbnail.jsx';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { useApiMutation } from '../../hooks/use-api-mutation.js';

const INVALIDATE = ['course', 'courses', 'categories', 'dashboard'];

export function CourseEditPage() {
  const { courseId } = useParams();
  const query = useCourse(courseId);
  const mutation = useApiMutation((body) => updateCourse(courseId, body), { invalidate: INVALIDATE, toastError: false, successMessage: 'Đã lưu khóa học.' });

  return (
    <QueryView query={query}>
      {(course) => (
        <>
          <PageHeader title="Sửa thông tin khóa học" backTo={`/admin/courses/${courseId}`} backLabel={course.name} />
          <Section title="Ảnh đại diện khóa học">
            <div className={formStyles.avatarRow}>
              <div className={formStyles.thumbnail}>
                <CourseThumbnail course={course} />
              </div>
              <FileUpload
                label="Tải ảnh lên"
                hint="jpg, png, webp hoặc gif, tối đa 5 MB. Nên dùng ảnh ngang 16:9"
                rules={IMAGE_RULES}
                upload={(file, options) => uploadThumbnail(courseId, file, options)}
                invalidate={INVALIDATE}
                successMessage="Đã cập nhật ảnh khóa học."
              />
            </div>
          </Section>
          <Section title="Thông tin">
            <CourseForm key={course.id} course={course} mutation={mutation} />
          </Section>
        </>
      )}
    </QueryView>
  );
}
