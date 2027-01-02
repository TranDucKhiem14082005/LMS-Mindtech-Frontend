export const ROLE_LABELS = { admin: 'Quản trị viên', teacher: 'Giáo viên', student: 'Học sinh' };
export const USER_STATUS = {
  active: { label: 'Đang hoạt động', tone: 'success' },
  locked: { label: 'Đã khóa', tone: 'error' },
};
export const COURSE_STATUS = {
  draft: { label: 'Bản nháp', tone: 'neutral' },
  active: { label: 'Đang hoạt động', tone: 'success' },
  inactive: { label: 'Ngừng hoạt động', tone: 'error' },
};
export const COURSE_LEVEL = {
  basic: { label: 'Cơ bản', tone: 'success' },
  intermediate: { label: 'Trung cấp', tone: 'cool' },
  advanced: { label: 'Nâng cao', tone: 'warm' },
};
export const CLASS_STATUS = {
  active: { label: 'Đang học', tone: 'success' },
  upcoming: { label: 'Sắp khai giảng', tone: 'cool' },
  finished: { label: 'Đã kết thúc', tone: 'neutral' },
};
export const ENROLLMENT_STATUS = {
  pending: { label: 'Chờ xác nhận', tone: 'warm' },
  confirmed: { label: 'Đã xác nhận', tone: 'cool' },
  granted: { label: 'Đã cấp quyền', tone: 'success' },
  rejected: { label: 'Đã từ chối', tone: 'neutral' },
  cancelled: { label: 'Đã hủy', tone: 'neutral' },
  revoked: { label: 'Đã thu hồi', tone: 'error' },
};
export const CONSULTATION_STATUS = {
  new: { label: 'Mới', tone: 'warm' },
  contacted: { label: 'Đã liên hệ', tone: 'cool' },
  closed: { label: 'Đã xong', tone: 'neutral' },
};
export const PROGRESS_LABELS = {
  not_started: 'Chưa bắt đầu',
  in_progress: 'Đang học',
  completed: 'Đã hoàn thành',
};
export const MY_ENROLLMENT_STATUS = {
  pending: { label: 'Chờ trung tâm duyệt', tone: 'warm' },
  confirmed: { label: 'Đã nhận, chờ cấp quyền', tone: 'cool' },
  granted: { label: 'Được vào học', tone: 'success' },
  rejected: { label: 'Chưa được nhận', tone: 'neutral' },
  cancelled: { label: 'Đã hủy', tone: 'neutral' },
  revoked: { label: 'Đã dừng quyền học', tone: 'error' },
};
export const QUESTION_TYPES = {
  single_choice: 'Trắc nghiệm một đáp án',
  true_false: 'Đúng hoặc sai',
  multiple_choice: 'Trắc nghiệm nhiều đáp án',
  short_answer: 'Câu trả lời ngắn',
  matching: 'Ghép nối',
  fill_blank: 'Điền vào chỗ trống',
  ordering: 'Sắp xếp thứ tự',
  true_false_group: 'Đúng hoặc sai nhiều ý',
  essay: 'Tự luận',
};
export const AUDIT_ACTIONS = {
  enrollment_granted: { label: 'Cấp quyền học sinh', tone: 'success' },
  enrollment_revoked: { label: 'Thu hồi quyền học sinh', tone: 'error' },
  teacher_assigned: { label: 'Phân công giáo viên', tone: 'success' },
  teacher_revoked: { label: 'Thu hồi quyền giáo viên', tone: 'error' },
  question_permission_granted: { label: 'Bật quyền soạn câu hỏi', tone: 'success' },
  question_permission_revoked: { label: 'Tắt quyền soạn câu hỏi', tone: 'error' },
  lesson_opened: { label: 'Mở bài', tone: 'cool' },
  lesson_closed: { label: 'Khóa bài', tone: 'neutral' },
  class_teacher_assigned: { label: 'Phân công dạy lớp', tone: 'success' },
  class_teacher_removed: { label: 'Gỡ giáo viên khỏi lớp', tone: 'error' },
  student_class_changed: { label: 'Đổi lớp học sinh', tone: 'cool' },
};
export const NAME_SORTS = [
  ['-createdAt', 'Mới tạo trước'],
  ['createdAt', 'Cũ trước'],
  ['name', 'Tên A-Z'],
  ['-name', 'Tên Z-A'],
];
// Admin thường đặt tên lớp là "Lớp 1", nên chỉ thêm chữ "lớp" khi tên chưa có.
export const classTitle = (name) => (/^lớp\s/i.test(name) ? name : `lớp ${name}`);
export const toOptions = (map) => Object.entries(map).map(([value, item]) => [value, item.label ?? item]);
export const identityOf = (user) => user.email ?? user.username ?? '';
