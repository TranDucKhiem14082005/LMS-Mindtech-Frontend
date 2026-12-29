export const TRANSITIONS = {
  pending: ['granted', 'confirmed', 'rejected', 'cancelled'],
  confirmed: ['granted', 'cancelled'],
  granted: ['revoked'],
  revoked: ['granted'],
  rejected: ['pending'],
  cancelled: ['pending'],
};

export const TRANSITION_LABELS = {
  granted: 'Cấp quyền',
  confirmed: 'Xác nhận đăng ký',
  rejected: 'Từ chối',
  cancelled: 'Hủy đăng ký',
  revoked: 'Thu hồi quyền',
  pending: 'Mở lại đăng ký',
};

export const TRANSITION_HINTS = {
  granted: 'Học sinh vào học được ngay.',
  confirmed: 'Đăng ký hợp lệ, học sinh chưa vào học được.',
  rejected: 'Không nhận đăng ký này.',
  cancelled: 'Dừng xử lý đăng ký này.',
};
