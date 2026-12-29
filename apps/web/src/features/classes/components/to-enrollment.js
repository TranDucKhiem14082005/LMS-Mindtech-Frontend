// Dòng của GET /courses/:id/students đổi sang dạng đăng ký mà các hộp thoại xếp lớp, chuyển khóa cần.
export const toEnrollment = (row, course) => ({
  id: row.enrollmentId,
  status: row.enrollmentStatus,
  student: row.student,
  course: { id: course.id, name: course.name },
  class: row.class,
});
