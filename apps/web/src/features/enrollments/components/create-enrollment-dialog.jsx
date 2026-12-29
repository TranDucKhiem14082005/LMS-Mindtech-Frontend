import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { EntityPicker } from '../../../components/entity-picker.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { COURSE_STATUS, identityOf } from '../../../utils/labels.js';
import { splitErrors } from '../../../utils/form-errors.js';
import { listCourses } from '../../courses/api/courses-api.js';
import { listUsers } from '../../users/api/users-api.js';
import { createEnrollment } from '../api/enrollments-api.js';

export function CreateEnrollmentDialog({ course: fixedCourse, onClose }) {
  const [student, setStudent] = useState(null);
  const [course, setCourse] = useState(fixedCourse ?? null);
  const mutation = useApiMutation(() => createEnrollment({ studentId: student.id, courseId: course.id }), {
    invalidate: ['enrollments'],
    toastError: false,
    successMessage: () => `Đã ghi nhận đăng ký của ${student.fullName}. Cấp quyền để học sinh vào học.`,
    onSuccess: onClose,
  });
  const errors = splitErrors(mutation.error, ['studentId', 'courseId']);

  return (
    <Dialog title={fixedCourse ? `Đăng ký vào ${fixedCourse.name}` : 'Ghi nhận đăng ký'} onClose={onClose} busy={mutation.isPending} wide={!fixedCourse}>
      <EntityPicker
        label="Học sinh"
        searchLabel="Tìm học sinh theo tên, email, tên tài khoản"
        queryKey={['users', 'student']}
        fetchPage={(params, signal) => listUsers({ ...params, role: 'student', status: 'active' }, signal)}
        value={student}
        onChange={setStudent}
        renderItem={(user) => ({ title: user.fullName, detail: identityOf(user) })}
        emptyText="Không tìm thấy học sinh đang hoạt động."
        error={errors.fields.studentId}
      />
      {!fixedCourse && (
        <EntityPicker
          label="Khóa học"
          searchLabel="Tìm khóa học theo tên, mã"
          queryKey={['courses']}
          fetchPage={listCourses}
          value={course}
          onChange={setCourse}
          renderItem={(item) => ({ title: item.name, detail: `${item.code} - ${COURSE_STATUS[item.status].label}` })}
          emptyText="Không tìm thấy khóa học."
          error={errors.fields.courseId}
        />
      )}
      <Alert tone="error">{errors.form}</Alert>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          Hủy
        </Button>
        <Button variant="primary" disabled={!student || !course} loading={mutation.isPending} onClick={() => mutation.mutate()}>
          Ghi nhận đăng ký
        </Button>
      </DialogActions>
    </Dialog>
  );
}
