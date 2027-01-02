import { t } from '../../i18n/i18n.js';

// Ngày của lịch luôn ở dạng "YYYY-MM-DD" và tính theo UTC, nên không lệch theo múi giờ của máy.
const DAY_MS = 86_400_000;
const TIME_ZONE = 'Asia/Ho_Chi_Minh';

export const WEEKDAYS = [t('Thứ hai'), t('Thứ ba'), t('Thứ tư'), t('Thứ năm'), t('Thứ sáu'), t('Thứ bảy'), t('Chủ nhật')];
export const WEEKDAYS_SHORT = [t('T2'), t('T3'), t('T4'), t('T5'), t('T6'), t('T7'), t('CN')];

const toTime = (day) => Date.parse(`${day}T00:00:00Z`);
const toDay = (time) => new Date(time).toISOString().slice(0, 10);
const pad = (number) => String(number).padStart(2, '0');

export const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') && !Number.isNaN(toTime(value)) && toDay(toTime(value)) === value;
export const addDays = (day, count) => toDay(toTime(day) + count * DAY_MS);
export const weekdayOf = (day) => new Date(toTime(day)).getUTCDay() || 7;
export const monthOf = (day) => day.slice(0, 7);
export const dayNumber = (day) => Number(day.slice(8));

export function addMonths(day, count) {
  const [year, month] = day.split('-').map(Number);
  const index = year * 12 + month - 1 + count;
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}-01`;
}

const range = (from, to) => Array.from({ length: (toTime(to) - toTime(from)) / DAY_MS + 1 }, (_, index) => addDays(from, index));
const startOfWeek = (day) => addDays(day, 1 - weekdayOf(day));

export const weekDays = (day) => range(startOfWeek(day), addDays(startOfWeek(day), 6));

// Các tuần đủ 7 ngày phủ hết tháng, bắt đầu từ thứ hai.
export function monthWeeks(day) {
  const first = `${monthOf(day)}-01`;
  const days = range(startOfWeek(first), addDays(startOfWeek(addDays(addMonths(day, 1), -1)), 6));
  return Array.from({ length: days.length / 7 }, (_, index) => days.slice(index * 7, index * 7 + 7));
}

const vietnam = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export function vietnamNow(date = new Date()) {
  const { year, month, day, hour, minute } = Object.fromEntries(vietnam.formatToParts(date).map(({ type, value }) => [type, value]));
  return { day: `${year}-${month}-${day}`, time: `${hour}:${minute}` };
}

export const formatDay = (day) => day.split('-').reverse().join('/');
export const formatShortDay = (day) => `${day.slice(8)}/${day.slice(5, 7)}`;
export const formatWeekday = (day) => WEEKDAYS[weekdayOf(day) - 1];
export const formatFullDay = (day) => `${formatWeekday(day)}, ${formatDay(day)}`;
export const formatMonth = (day) => t('Tháng {month}, {year}', { month: Number(day.slice(5, 7)), year: day.slice(0, 4) });
export const formatTimes = ({ startTime, endTime }) => `${startTime} - ${endTime}`;

export const formatSlots = (slots) => slots.map((slot) => `${WEEKDAYS_SHORT[slot.weekday - 1]} ${formatTimes(slot)}`).join(', ');

export function formatRelativeDay(day, today) {
  if (day === today) return t('Hôm nay, {day}', { day: formatShortDay(day) });
  if (day === addDays(today, 1)) return t('Ngày mai, {day}', { day: formatShortDay(day) });
  return formatFullDay(day);
}
