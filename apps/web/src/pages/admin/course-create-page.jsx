import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/page-header.jsx';
import { createCourse } from '../../features/courses/api/courses-api.js';
import { CourseForm } from '../../features/courses/components/course-form.jsx';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import styles from './course-form-page.module.css';

export function CourseCreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mutation = useApiMutation(createCourse, {
    invalidate: ['courses', 'programs', 'dashboard'],
    toastError: false,
    successMessage: (course) => `Đã tạo khóa học ${course.name}.`,
  });
  const createdId = mutation.data?.id;

  useEffect(() => {
    if (createdId) navigate(`/admin/courses/${createdId}`, { replace: true });
  }, [createdId, navigate]);

  return (
    <>
      <PageHeader title="Tạo khóa học" backTo="/admin/courses" backLabel="Khóa học" />
      <div className={styles.page}>
        <CourseForm defaultProgramId={searchParams.get('programId') ?? ''} mutation={mutation} />
      </div>
    </>
  );
}
