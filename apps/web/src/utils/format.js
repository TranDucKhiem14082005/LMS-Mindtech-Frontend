const dateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : '-');
export const formatDateTime = (value) => (value ? dateTimeFormat.format(new Date(value)) : '-');
export function formatGrades({ gradeFrom, gradeTo }) {
  if (gradeFrom && gradeTo) return gradeFrom === gradeTo ? `Lớp ${gradeFrom}` : `Lớp ${gradeFrom}-${gradeTo}`;
  if (gradeFrom) return `Từ lớp ${gradeFrom}`;
  return gradeTo ? `Đến lớp ${gradeTo}` : '';
}
export const formatLength = ({ sessionCount, sessionMinutes }) =>
  [sessionCount && `${sessionCount} buổi`, sessionMinutes && `${sessionMinutes} phút${sessionCount ? '' : ' mỗi buổi'}`].filter(Boolean).join(' x ');
export function formatSessions({ fromSession, toSession }) {
  if (!fromSession) return '';
  return !toSession || Number(fromSession) === Number(toSession) ? `Buổi ${fromSession}` : `Buổi ${fromSession}-${toSession}`;
}
export const formatPeriod = ({ startDate, endDate }) => {
  if (startDate && endDate) return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  if (startDate) return `Từ ${formatDate(startDate)}`;
  return endDate ? `Đến ${formatDate(endDate)}` : 'Chưa đặt lịch';
};
export const formatPercent = (value) => (value === null || value === undefined ? '-' : `${Math.round(value)}%`);
export const formatScore = (attempt) => (attempt ? `${attempt.score}/${attempt.maxScore}` : '-');

export function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}
