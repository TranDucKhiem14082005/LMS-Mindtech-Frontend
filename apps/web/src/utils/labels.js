import { t } from '../i18n/i18n.js';

export const ROLE_LABELS = { admin: t('Quản trị viên'), teacher: t('Giáo viên'), student: t('Học sinh') };
export const USER_STATUS = {
  active: { label: t('Đang hoạt động'), tone: 'success' },
  locked: { label: t('Đã khóa'), tone: 'error' },
};
export const COURSE_STATUS = {
  draft: { label: t('Bản nháp'), tone: 'neutral' },
  active: { label: t('Đang hoạt động'), tone: 'success' },
  inactive: { label: t('Ngừng hoạt động'), tone: 'error' },
};
export const COURSE_LEVEL = {
  basic: { label: t('Cơ bản'), tone: 'success' },
  intermediate: { label: t('Trung cấp'), tone: 'cool' },
  advanced: { label: t('Nâng cao'), tone: 'warm' },
};
export const CLASS_STATUS = {
  active: { label: t('Đang học', { context: 'class' }), tone: 'success' },
  upcoming: { label: t('Sắp khai giảng'), tone: 'cool' },
  finished: { label: t('Đã kết thúc'), tone: 'neutral' },
};
export const ENROLLMENT_STATUS = {
  pending: { label: t('Chờ xác nhận'), tone: 'warm' },
  confirmed: { label: t('Đã xác nhận'), tone: 'cool' },
  granted: { label: t('Đã cấp quyền'), tone: 'success' },
  rejected: { label: t('Đã từ chối'), tone: 'neutral' },
  cancelled: { label: t('Đã hủy'), tone: 'neutral' },
  revoked: { label: t('Đã thu hồi'), tone: 'error' },
};
export const CONSULTATION_STATUS = {
  new: { label: t('Mới'), tone: 'warm' },
  contacted: { label: t('Đã liên hệ'), tone: 'cool' },
  closed: { label: t('Đã xong'), tone: 'neutral' },
};
export const PROGRESS_LABELS = {
  not_started: t('Chưa bắt đầu'),
  in_progress: t('Đang học'),
  completed: t('Đã hoàn thành'),
};
export const MY_ENROLLMENT_STATUS = {
  pending: { label: t('Chờ trung tâm duyệt'), tone: 'warm' },
  confirmed: { label: t('Đã nhận, chờ cấp quyền'), tone: 'cool' },
  granted: { label: t('Được vào học'), tone: 'success' },
  rejected: { label: t('Chưa được nhận'), tone: 'neutral' },
  cancelled: { label: t('Đã hủy'), tone: 'neutral' },
  revoked: { label: t('Đã dừng quyền học'), tone: 'error' },
};
export const QUESTION_TYPES = {
  single_choice: t('Trắc nghiệm một đáp án'),
  true_false: t('Đúng hoặc sai'),
  multiple_choice: t('Trắc nghiệm nhiều đáp án'),
  short_answer: t('Câu trả lời ngắn'),
  matching: t('Ghép nối'),
  fill_blank: t('Điền vào chỗ trống'),
  ordering: t('Sắp xếp thứ tự'),
  true_false_group: t('Đúng hoặc sai nhiều ý'),
  essay: t('Tự luận'),
};
export const AUDIT_ACTIONS = {
  enrollment_granted: { label: t('Cấp quyền học sinh'), tone: 'success' },
  enrollment_revoked: { label: t('Thu hồi quyền học sinh'), tone: 'error' },
  teacher_assigned: { label: t('Phân công giáo viên'), tone: 'success' },
  teacher_revoked: { label: t('Thu hồi quyền giáo viên'), tone: 'error' },
  question_permission_granted: { label: t('Bật quyền soạn câu hỏi'), tone: 'success' },
  question_permission_revoked: { label: t('Tắt quyền soạn câu hỏi'), tone: 'error' },
  lesson_opened: { label: t('Mở bài'), tone: 'cool' },
  lesson_closed: { label: t('Khóa bài'), tone: 'neutral' },
  class_teacher_assigned: { label: t('Phân công dạy lớp'), tone: 'success' },
  class_teacher_removed: { label: t('Gỡ giáo viên khỏi lớp'), tone: 'error' },
  student_class_changed: { label: t('Đổi lớp học sinh'), tone: 'cool' },
};
export const NAME_SORTS = [
  ['-createdAt', t('Mới tạo trước')],
  ['createdAt', t('Cũ trước')],
  ['name', t('Tên A-Z')],
  ['-name', t('Tên Z-A')],
];
// Admin thường đặt tên lớp là "Lớp 1", nên chỉ thêm chữ "lớp" khi tên chưa có.
export const classTitle = (name) => (/^(lớp|class)\s/i.test(name) ? name : t('lớp {name}', { name }));
export const toOptions = (map) => Object.entries(map).map(([value, item]) => [value, item.label ?? item]);
export const identityOf = (user) => user.email ?? user.username ?? '';
