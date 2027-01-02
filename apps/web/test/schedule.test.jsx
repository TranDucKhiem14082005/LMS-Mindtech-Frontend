import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { addDays, addMonths, formatFullDay, isDay, monthWeeks, vietnamNow, weekDays } from '../src/features/schedule/calendar-dates.js';
import { apiError, data, mockApi, renderApp, USERS } from './render-app.jsx';

const DAY = '2027-03-06';
const sessionOf = (date, extra) => ({
  id: `k1:${date}`,
  changeId: null,
  date,
  startTime: '08:30',
  endTime: '10:00',
  status: 'scheduled',
  originalDate: date,
  originalStartTime: '08:30',
  note: '',
  class: { id: 'k1', name: 'T7 sáng' },
  course: { id: 'c1', name: 'Robotics' },
  teachers: ['Cô Hoa'],
  ...extra,
});
const moved = sessionOf('2027-03-14', { id: 'x1', changeId: 'x1', status: 'moved', originalDate: '2027-03-13', note: 'Trung tâm nghỉ' });
const cancelled = sessionOf('2027-03-20', { id: 'x2', changeId: 'x2', status: 'cancelled' });
const extra = sessionOf('2027-03-24', { id: 'x3', changeId: 'x3', status: 'extra', originalDate: null, originalStartTime: null });
const sessions = [sessionOf(DAY), moved, cancelled, extra];
const inRange = (rows) => ({ query }) => data(rows.filter(({ date }) => date >= query.get('from') && date <= query.get('to')));
const courseClass = {
  id: 'k1', name: 'T7 sáng', status: 'active', startDate: '2027-01-02', endDate: null, note: '', course: { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active' },
  teachers: [{ id: 't1', fullName: 'Cô Hoa', email: null, username: 'cohoa' }], lessonCount: 2, openedLessonCount: 1, studentCount: 2, averageCompletionPercent: 50, averageBestPercent: 80, createdAt: '2026-12-01T03:00:00.000Z',
};
const slots = [{ weekday: 6, startTime: '08:30', endTime: '10:00' }];

const setup = (role, path, handlers) => {
  const calls = mockApi({ 'GET /auth/session': data(USERS[role]), 'GET /calendar': inRange(sessions), ...handlers });
  return { calls, ...renderApp(path) };
};
const setupClass = (handlers) =>
  setup('admin', `/admin/courses/c1/classes/k1?tab=schedule&date=${DAY}`, { 'GET /classes/k1': data(courseClass), 'GET /classes/k1/schedule': data({ slots }), ...handlers });
const dayButton = (name) => screen.findByRole('button', { name });
const sent = (calls, method) => calls.filter((call) => call.method === method);
const choose = async (user, name, action) => {
  await user.click(await screen.findByRole('button', { name }));
  await user.click(screen.getByRole('menuitem', { name: action }));
};

test('tính ngày trong lịch', () => {
  expect(monthWeeks('2027-02-10').map((week) => week[0])).toEqual(['2027-02-01', '2027-02-08', '2027-02-15', '2027-02-22']);
  expect(monthWeeks('2027-08-01')).toHaveLength(6);
  expect(weekDays('2027-01-03')).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  expect([addMonths('2026-12-31', 1), addMonths('2027-01-31', -1), addDays('2027-02-28', 1)]).toEqual(['2027-01-01', '2026-12-01', '2027-03-01']);
  expect([isDay('2027-02-30'), isDay('abc'), isDay(null), isDay(DAY)]).toEqual([false, false, false, true]);
  expect(vietnamNow(new Date('2026-12-31T17:05:00Z'))).toEqual({ day: '2027-01-01', time: '00:05' });
  expect(formatFullDay('2027-01-03')).toBe('Chủ nhật, 03/01/2027');
});

test('học sinh xem lịch tháng, chọn ngày thấy chi tiết buổi học', async () => {
  const { user, calls } = setup('student', `/student/calendar?date=${DAY}`);
  expect(await screen.findByRole('heading', { name: 'Tháng 3, 2027' })).toBeInTheDocument();
  expect(await dayButton('Thứ bảy, 06/03/2027, 1 buổi')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Lịch học' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Robotics' })).toHaveAttribute('href', '/student/courses/c1');
  expect(screen.getByText('Lớp T7 sáng')).toBeInTheDocument();
  expect(calls.some(({ path, query }) => path === '/calendar' && query.from === '2027-03-01' && query.to === '2027-04-04')).toBe(true);

  await user.click(await dayButton('Chủ nhật, 14/03/2027, 1 buổi'));
  expect(screen.getByText('Lịch cũ: Thứ bảy, 13/03/2027, 08:30')).toBeInTheDocument();
  expect(screen.getByText('Trung tâm nghỉ')).toBeInTheDocument();
  await user.click(await dayButton('Thứ bảy, 20/03/2027, 1 buổi nghỉ'));
  expect(within(screen.getByRole('region', { name: 'Buổi học Thứ bảy, 20/03/2027' })).getByText('Nghỉ')).toBeInTheDocument();
  await user.click(await dayButton('Thứ hai, 08/03/2027, không có buổi'));
  expect(screen.getByText('Không có buổi học trong ngày này.')).toBeInTheDocument();
});

test('đi bằng phím mũi tên, đổi tháng và xem theo tuần', async () => {
  const { user, router } = setup('teacher', `/teacher/calendar?date=2027-03-31`);
  (await dayButton('Thứ tư, 31/03/2027, không có buổi')).focus();
  await user.keyboard('{ArrowRight}');
  expect(await screen.findByRole('heading', { name: 'Tháng 4, 2027' })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole('button', { name: /^Thứ năm, 01\/04\/2027/ })).toHaveFocus());

  await user.click(screen.getByRole('button', { name: 'Tháng trước' }));
  expect(router.state.location.search).toBe('?date=2027-03-01');
  await user.click(screen.getByRole('button', { name: 'Tuần' }));
  expect(await screen.findByRole('heading', { name: '01/03/2027 - 07/03/2027' })).toBeInTheDocument();
  expect(await screen.findByRole('link', { name: 'T7 sáng' })).toHaveAttribute('href', '/teacher/classes/k1');
  await user.click(screen.getByRole('button', { name: 'Tuần sau' }));
  await user.click(screen.getByRole('button', { name: 'Tuần sau' }));
  await user.click(screen.getByRole('button', { name: 'Tuần sau' }));
  await user.click(screen.getByRole('button', { name: 'Tuần sau' }));
  expect(await screen.findByText('Tuần này không có buổi học')).toBeInTheDocument();
});

test('buổi sắp tới bỏ qua buổi nghỉ; giáo viên không có nút đổi lịch', async () => {
  const today = vietnamNow().day;
  setup('teacher', '/teacher/calendar', {
    'GET /calendar': inRange([sessionOf(addDays(today, 1), { status: 'cancelled', changeId: 'x' }), sessionOf(addDays(today, 2), { class: { id: 'k2', name: 'CN chiều' } })]),
  });
  const next = await screen.findByRole('region', { name: 'Buổi sắp tới' });
  expect(within(next).getByText(/CN chiều - Robotics/)).toBeInTheDocument();
  expect(within(next).getByText(`${formatFullDay(addDays(today, 2))}, 08:30 - 10:00`)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Thao tác/ })).not.toBeInTheDocument();
});

test('giáo viên thấy lịch ở Tổng quan, thẻ lớp, trang lớp và biết lớp nào chưa có giờ', async () => {
  const taught = { ...courseClass, weeklySlots: slots };
  const empty = { ...courseClass, id: 'k9', name: 'CN tối', weeklySlots: [] };
  const today = vietnamNow().day;
  const handlers = {
    'GET /dashboard': data({ classes: [taught, empty], coursesWithoutClass: [] }),
    'GET /classes/k1': data(taught),
    'GET /calendar': inRange([...sessions, sessionOf(addDays(today, 1))]),
  };
  const { user, unmount } = setup('teacher', '/teacher', handlers);
  expect(await screen.findByText('T7 08:30 - 10:00')).toBeInTheDocument();
  expect(screen.getByText('Admin chưa đặt giờ học')).toBeInTheDocument();
  await user.click(await screen.findByRole('link', { name: 'Xem lịch dạy' }));
  const weekly = await screen.findByRole('region', { name: 'Giờ dạy mỗi tuần' });
  expect(within(weekly).getByRole('link', { name: 'CN tối' })).toHaveAttribute('href', '/teacher/classes/k9?tab=schedule');
  expect(within(weekly).getByText('Admin chưa đặt giờ học')).toBeInTheDocument();
  unmount();

  const { calls } = setup('teacher', `/teacher/classes/k1?tab=schedule&date=${DAY}`, handlers);
  expect(within(await screen.findByRole('region', { name: 'Giờ học mỗi tuần' })).getByText('08:30 - 10:00')).toBeInTheDocument();
  expect(await dayButton('Thứ bảy, 06/03/2027, 1 buổi')).toBeInTheDocument();
  expect(calls.find(({ path }) => path === '/calendar').query.classId).toBe('k1');
  expect(screen.queryByRole('button', { name: /Thao tác: buổi|Sửa giờ học/ })).not.toBeInTheDocument();
});

test('Admin thấy ai xem được lịch; lớp chưa có giáo viên thì nhắc chọn', async () => {
  const { unmount } = setupClass();
  expect(await screen.findByText(/Lịch hiện cho giáo viên/)).toHaveTextContent('Cô Hoa');
  unmount();
  const { user } = setupClass({ 'GET /classes/k1': data({ ...courseClass, teachers: [] }), 'GET /users': data([]), 'GET /teachers': data([]) });
  await user.click(await screen.findByRole('button', { name: 'Chọn giáo viên' }));
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
});

test('Admin đặt giờ học mỗi tuần, kiểm tra trùng giờ', async () => {
  const { user, calls } = setupClass({ 'PUT /classes/k1/schedule': ({ body }) => data(body) });
  await user.click(await screen.findByRole('button', { name: 'Sửa giờ học' }));
  const dialog = screen.getByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: 'Thêm giờ học' }));
  const added = within(dialog).getByRole('group', { name: 'Giờ học 2' });
  expect(within(added).getByLabelText('Ngày')).toHaveValue('7');
  await user.selectOptions(within(added).getByLabelText('Ngày'), 'Thứ bảy');
  await user.click(within(dialog).getByRole('button', { name: 'Lưu giờ học' }));
  expect(within(added).getByText('Trùng với giờ khác trong cùng ngày.')).toBeInTheDocument();
  expect(sent(calls, 'PUT')).toHaveLength(0);

  await user.selectOptions(within(added).getByLabelText('Ngày'), 'Thứ tư');
  await user.click(within(dialog).getByRole('button', { name: 'Lưu giờ học' }));
  expect(await screen.findByText('Đã lưu giờ học mỗi tuần.')).toBeInTheDocument();
  expect(sent(calls, 'PUT')[0].body).toEqual({ slots: [slots[0], { ...slots[0], weekday: 3 }] });
});

test('Admin đổi buổi: báo lỗi trùng giờ từ máy chủ, lưu xong nhảy tới ngày mới', async () => {
  let isBusy = true;
  const { user, calls, router } = setupClass({
    'POST /classes/k1/session-changes': () =>
      isBusy ? apiError(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', [{ field: 'startTime', message: 'Lớp đã có buổi khác trùng giờ trong ngày này.' }]) : data({ id: 'n1' }, 201),
  });
  await choose(user, 'Thao tác: buổi Thứ bảy, 06/03/2027, 08:30', 'Đổi buổi');
  const dialog = screen.getByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: 'Lưu buổi mới' }));
  expect(within(dialog).getByText('Chọn ngày hoặc giờ khác với lịch hiện tại.')).toBeInTheDocument();
  const date = within(dialog).getByLabelText(/Ngày học mới/);
  await user.clear(date);
  await user.type(date, '2027-03-08');
  await user.click(within(dialog).getByRole('button', { name: 'Lưu buổi mới' }));
  expect(await within(dialog).findByText('Lớp đã có buổi khác trùng giờ trong ngày này.')).toBeInTheDocument();
  isBusy = false;
  await user.click(within(dialog).getByRole('button', { name: 'Lưu buổi mới' }));
  expect(await screen.findByText('Đã đổi buổi học.')).toBeInTheDocument();
  expect(sent(calls, 'POST').at(-1).body).toEqual({ originalDate: DAY, originalStartTime: '08:30', date: '2027-03-08', startTime: '08:30', endTime: '10:00', note: '' });
  await waitFor(() => expect(router.state.location.search).toBe('?tab=schedule&date=2027-03-08'));
});

test('Admin cho nghỉ, đưa về lịch cũ, thêm và xóa buổi bù', async () => {
  const { user, calls } = setupClass({
    'POST /classes/k1/session-changes': data({ id: 'n1' }, 201),
    'DELETE /classes/k1/session-changes/x2': { status: 204 },
    'DELETE /classes/k1/session-changes/x3': { status: 204 },
  });
  await choose(user, 'Thao tác: buổi Thứ bảy, 06/03/2027, 08:30', 'Cho nghỉ');
  await user.type(screen.getByLabelText('Lý do'), 'Nghỉ lễ');
  await user.click(screen.getByRole('button', { name: 'Cho nghỉ' }));
  await waitFor(() => expect(sent(calls, 'POST')[0]?.body).toEqual({ originalDate: DAY, originalStartTime: '08:30', isCancelled: true, note: 'Nghỉ lễ' }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());

  await user.click(await dayButton('Thứ bảy, 20/03/2027, 1 buổi nghỉ'));
  await choose(user, 'Thao tác: buổi Thứ bảy, 20/03/2027, 08:30', 'Về lịch cũ');
  await user.click(screen.getByRole('button', { name: 'Về lịch cũ' }));
  expect(await screen.findByText('Đã đưa buổi học về lịch cũ.')).toBeInTheDocument();

  await user.click(await dayButton('Thứ tư, 24/03/2027, 1 buổi'));
  await choose(user, 'Thao tác: buổi Thứ tư, 24/03/2027, 08:30', 'Xóa buổi bù');
  await user.click(screen.getByRole('button', { name: 'Xóa buổi bù' }));
  expect(await screen.findByText('Đã xóa buổi bù.')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Thêm buổi bù' }));
  await user.click(screen.getByRole('button', { name: 'Thêm buổi' }));
  await waitFor(() => expect(sent(calls, 'POST').at(-1).body).toEqual({ date: '2027-03-24', startTime: '08:30', endTime: '10:00', note: '' }));
});

test('lớp chưa có ngày khai giảng thì nhắc nhập; lớp đã kết thúc chỉ xem', async () => {
  const { unmount } = setupClass({ 'GET /classes/k1': data({ ...courseClass, startDate: null }), 'GET /classes/k1/schedule': data({ slots: [] }), 'GET /calendar': data([]) });
  expect(await screen.findByRole('button', { name: 'Nhập ngày khai giảng' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Đặt giờ học' })).not.toBeInTheDocument();
  unmount();

  setupClass({ 'GET /classes/k1': data({ ...courseClass, status: 'finished' }) });
  expect(await screen.findByText('Lớp đã kết thúc nên không đổi được lịch.')).toBeInTheDocument();
  expect(await dayButton('Thứ bảy, 06/03/2027, 1 buổi')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Thao tác: buổi|Thêm buổi bù|Sửa giờ học/ })).not.toBeInTheDocument();
});
