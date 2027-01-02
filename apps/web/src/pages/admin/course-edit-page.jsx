import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { Button } from '../../components/button.jsx';
import { DeleteDialog } from '../../components/delete-dialog.jsx';
import { FileUpload, IMAGE_RULES } from '../../components/file-upload.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { QueryView } from '../../components/states.jsx';
import { deleteThumbnail, updateCourse, uploadThumbnail } from '../../features/courses/api/courses-api.js';
import { CourseForm } from '../../features/courses/components/course-form.jsx';
import { CourseThumbnail } from '../../features/courses/components/course-thumbnail.jsx';
import { FormPanel } from '../../features/courses/components/form-panel.jsx';
import { useCourse } from '../../features/courses/hooks/use-course.js';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import styles from './course-form-page.module.css';
import { t } from '../../i18n/i18n.js';

const INVALIDATE = ['course', 'courses', 'programs', 'dashboard'];

export function CourseEditPage() {
  const { courseId } = useParams();
  const query = useCourse(courseId);
  const [isDeletingImage, setIsDeletingImage] = useState(false);
  const mutation = useApiMutation((body) => updateCourse(courseId, body), { invalidate: INVALIDATE, toastError: false, successMessage: t('Đã lưu khóa học.') });

  return (
    <QueryView query={query}>
      {(course) => (
        <>
          <PageHeader title={t('Sửa thông tin khóa học')} backTo={`/admin/courses/${courseId}`} backLabel={course.name} />
          <div className={styles.page}>
            <FormPanel title={t('Ảnh đại diện')}>
              <div className={styles.image}>
                <CourseThumbnail course={course} />
                <div className={styles.upload}>
                  <FileUpload
                    label={t('Tải ảnh lên')}
                    hint={t('jpg, png, webp hoặc gif, tối đa 5 MB. Nên dùng ảnh ngang 16:9')}
                    rules={IMAGE_RULES}
                    upload={(file, options) => uploadThumbnail(courseId, file, options)}
                    invalidate={INVALIDATE}
                    successMessage={t('Đã cập nhật ảnh khóa học.')}
                  />
                  {course.hasThumbnail && (
                    <Button icon={Trash2} onClick={() => setIsDeletingImage(true)}>
                      {t('Xóa ảnh')}
                    </Button>
                  )}
                </div>
              </div>
            </FormPanel>
            <CourseForm key={course.id} course={course} mutation={mutation} />
          </div>
          {isDeletingImage && (
            <DeleteDialog
              title={t('Xóa ảnh khóa học?')}
              confirmLabel={t('Xóa ảnh')}
              remove={() => deleteThumbnail(courseId)}
              invalidate={INVALIDATE}
              successMessage={t('Đã xóa ảnh khóa học.')}
              onClose={() => setIsDeletingImage(false)}
            >
              <p>{t('Khóa học sẽ dùng lại ảnh minh họa có sẵn.')}</p>
            </DeleteDialog>
          )}
        </>
      )}
    </QueryView>
  );
}
