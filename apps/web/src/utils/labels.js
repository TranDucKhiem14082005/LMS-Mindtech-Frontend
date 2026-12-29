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
export const QUESTION_TYPES = { single_choice: 'Trắc nghiệm một đáp án', true_false: 'Đúng hoặc sai' };
export const NAME_SORTS = [
  ['-createdAt', 'Mới tạo trước'],
  ['createdAt', 'Cũ trước'],
  ['name', 'Tên A-Z'],
  ['-name', 'Tên Z-A'],
];
export const toOptions = (map) => Object.entries(map).map(([value, item]) => [value, item.label ?? item]);
export const identityOf = (user) => user.email ?? user.username ?? '';
