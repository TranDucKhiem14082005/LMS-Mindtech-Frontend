import { language, t } from '../i18n/i18n.js';

// Tiếng Anh vẫn để ngày trước tháng như trong lịch học.
const LOCALE = language === 'en' ? 'en-GB' : 'vi-VN';
const dateFormat = new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : '-');
export const formatDateTime = (value) => (value ? dateTimeFormat.format(new Date(value)) : '-');
export function formatGrades({ gradeFrom, gradeTo }) {
  if (gradeFrom && gradeTo) return gradeFrom === gradeTo ? t('Lớp {gradeFrom}', { gradeFrom }) : t('Lớp {gradeFrom}-{gradeTo}', { gradeFrom, gradeTo });
  if (gradeFrom) return t('Từ lớp {gradeFrom}', { gradeFrom });
  return gradeTo ? t('Đến lớp {gradeTo}', { gradeTo }) : '';
}
export const formatLength = ({ sessionCount, sessionMinutes }) =>
  [sessionCount && t('{sessionCount} buổi', { sessionCount }), sessionMinutes && (sessionCount ? t('{sessionMinutes} phút', { sessionMinutes }) : t('{sessionMinutes} phút mỗi buổi', { sessionMinutes }))].filter(Boolean).join(' x ');
export function formatSessions({ fromSession, toSession }) {
  if (!fromSession) return '';
  return !toSession || Number(fromSession) === Number(toSession) ? t('Buổi {fromSession}', { fromSession }) : t('Buổi {fromSession}-{toSession}', { fromSession, toSession });
}
export const formatPeriod = ({ startDate, endDate }) => {
  if (startDate && endDate) return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  if (startDate) return t('Từ {startDate}', { startDate: formatDate(startDate) });
  return endDate ? t('Đến {endDate}', { endDate: formatDate(endDate) }) : t('Chưa đặt lịch');
};
export const formatPercent = (value) => (value === null || value === undefined ? '-' : `${Math.round(value)}%`);
export const formatScore = (attempt) => (attempt ? `${attempt.score}/${attempt.maxScore}` : '-');

export function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const size = (bytes / 1024 / 1024).toFixed(1);
  return `${language === 'en' ? size : size.replace('.', ',')} MB`;
}
