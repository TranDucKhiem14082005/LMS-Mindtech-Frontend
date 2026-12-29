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
export const formatPercent = (value) => (value === null || value === undefined ? '-' : `${Math.round(value)}%`);
export const formatScore = (attempt) => (attempt ? `${attempt.score}/${attempt.maxScore}` : '-');

export function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}
