import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const NO_CONTENT = { status: 204 };
const course = { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', level: 'basic', gradeFrom: 4, gradeTo: null, program: { id: 'p1', name: 'Robotics & IoT' }, previous: null, lessonCount: 2, studentCount: 3, classCount: 3, activeClassCount: 1, unassignedCount: 1, hasThumbnail: false };
const hoa = { id: 't1', fullName: 'Cô Hoa', email: null, username: 'cohoa' };
const binh = { id: 't2', fullName: 'Thầy Bình', email: null, username: 'binh' };
const classOf = (id, name, status, extra) => ({
  id,
  name,
  status,
  startDate: '2026-10-03',
  endDate: null,
  note: '',
  course: { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active' },
  teachers: [hoa],
  lessonCount: 2,
  openedLessonCount: 1,
  studentCount: 2,
  averageCompletionPercent: 50,
  averageBestPercent: 80,
  createdAt: AT,
  ...extra,
});
const active = classOf('k1', 'T7 sáng', 'active');
const upcoming = classOf('k2', 'Hè 2027', 'upcoming', { teachers: [], studentCount: 0 });
const finished = classOf('k3', 'Khóa cũ', 'finished');
const student = (id, fullName, courseClass) => ({
  student: { id, fullName, email: null, username: id },
  enrollmentId: `e-${id}`,
  enrollmentStatus: 'granted',
  class: courseClass ? { id: courseClass.id, name: courseClass.name, status: courseClass.status } : null,
  progress: { totalLessons: 2, openedLessons: 1, completedLessons: 1, completionPercent: 50 },
  averageBestPercent: 80,
});
const students = [student('s1', 'Bé An', active), student('s2', 'Bé Bình', active), student('s3', 'Bé Chi', null)];
const lesson = (id, title, isOpen) => ({ id, courseId: 'c1', title, position: 1, isOpen, openedAt: isOpen ? AT : null, openedBy: isOpen ? { id: 't1', fullName: 'Cô Hoa' } : null, openClassCount: isOpen ? 1 : 0, hasQuiz: true, isActive: true, completeOnView: false, quizQuestionCount: null });

const setup = (path, extra) => {
  const calls = mockApi({
    'GET /auth/session': data(USERS.admin),
    'GET /courses/c1': data(course),
    'GET /courses/c1/classes': data([active, upcoming, finished]),
    'GET /courses/c1/students': ({ query }) => list(students.filter((row) => !query.get('classId') || row.class?.id === query.get('classId'))),
    'GET /classes/k1': data(active),
    'GET /users': list([hoa, binh].map((user) => ({ ...user, role: 'teacher', status: 'active' }))),
    ...extra,
  });
  return { calls, ...renderApp(path) };
};
const region = (name) => screen.getByRole('region', { name });
const cardOf = (name) => screen.getByRole('link', { name }).closest('li');
const sent = (calls, method) => calls.filter((call) => call.method === method);
const choose = async (user, name, action) => {
  await user.click(await screen.findByRole('button', { name: `Thao tác: ${name}` }));
  await user.click(screen.getByRole('menuitem', { name: action }));
};

test('khóa học mở ra danh sách lớp theo trạng thái, có giáo viên và học sinh', async () => {
  setup('/admin/courses/c1');
  await screen.findByText(/2 học sinh: Bé An, Bé Bình/);
  expect(within(region(/^Đang học/)).getByRole('link', { name: 'T7 sáng' })).toHaveAttribute('href', '/admin/courses/c1/classes/k1');
  expect(cardOf('T7 sáng')).toHaveTextContent(/Từ 03\/10\/2026.*Cô Hoa.*Đã mở 1\/2 bài.*Hoàn thành 50%/);
  expect(within(region(/^Sắp khai giảng/)).getByText('Chưa có giáo viên')).toBeInTheDocument();
  expect(within(region(/^Đã kết thúc/)).getByRole('link', { name: 'Khóa cũ' })).toBeInTheDocument();
  const waiting = within(region('Chưa xếp lớp (1)'));
  expect(waiting.getByRole('link', { name: 'Bé Chi' })).toBeInTheDocument();
  expect(waiting.getByRole('button', { name: 'Xếp lớp: Bé Chi' })).toBeInTheDocument();
  expect(within(screen.getByRole('navigation', { name: 'Nội dung khóa học' })).getByRole('link', { name: /^Lớp học/ })).toHaveAttribute('aria-current', 'page');
});

test('khóa chưa có lớp và chưa có bài: trạng thái rỗng nói rõ việc tiếp theo', async () => {
  const { user } = setup('/admin/courses/c1', { 'GET /courses/c1/classes': data([]), 'GET /courses/c1/students': list([]), 'GET /courses/c1/lessons': data([]) });
  expect(await screen.findByText('Khóa này chưa có lớp')).toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: /^Lộ trình/ }));
  expect(await screen.findByText('Lộ trình chưa có bài học')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Thêm bài học' })).toHaveLength(1);
});

test('tạo lớp: kiểm tra ngày, chọn nhiều giáo viên, gửi đúng dạng', async () => {
  const { user, calls } = setup('/admin/courses/c1', { 'POST /courses/c1/classes': data(classOf('k9', 'CN chiều', 'upcoming'), 201) });
  await user.click(await screen.findByRole('button', { name: 'Tạo lớp' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Tạo lớp học' }));
  await user.click(dialog.getByRole('button', { name: 'Tạo lớp' }));
  expect(dialog.getByText('Nhập tên lớp.')).toBeInTheDocument();
  await user.type(dialog.getByLabelText(/^Tên lớp/), 'CN chiều');
  await user.type(dialog.getByLabelText('Ngày khai giảng'), '2027-02-01');
  await user.type(dialog.getByLabelText('Ngày kết thúc'), '2027-01-01');
  await user.click(dialog.getByRole('button', { name: 'Tạo lớp' }));
  expect(dialog.getByText('Ngày kết thúc phải sau hoặc trùng ngày khai giảng.')).toBeInTheDocument();
  await user.clear(dialog.getByLabelText('Ngày kết thúc'));
  await user.click(await dialog.findByRole('checkbox', { name: /Cô Hoa/ }));
  await user.click(dialog.getByRole('checkbox', { name: /Thầy Bình/ }));
  await user.click(dialog.getByRole('button', { name: 'Bỏ Cô Hoa' }));
  await user.click(dialog.getByRole('button', { name: 'Tạo lớp' }));
  expect(await screen.findByText('Đã tạo lớp CN chiều.')).toBeInTheDocument();
  expect(sent(calls, 'POST')[0].body).toEqual({ name: 'CN chiều', status: 'upcoming', startDate: '2027-02-01', endDate: null, note: '', teacherIds: ['t2'] });
});

test('sửa lớp chỉ gửi phần đã đổi, kết thúc lớp phải xác nhận', async () => {
  const { user, calls } = setup('/admin/courses/c1', { 'PATCH /classes/k1': data(active) });
  await choose(user, 'T7 sáng', 'Sửa lớp');
  const dialog = within(screen.getByRole('dialog', { name: 'Sửa lớp T7 sáng' }));
  expect(dialog.getByRole('button', { name: 'Lưu lớp' })).toBeDisabled();
  await user.click(await dialog.findByRole('checkbox', { name: /Thầy Bình/ }));
  await user.click(dialog.getByRole('button', { name: 'Lưu lớp' }));
  await waitFor(() => expect(sent(calls, 'PATCH').map(({ body }) => body)).toEqual([{ teacherIds: ['t1', 't2'] }]));

  await choose(user, 'T7 sáng', 'Kết thúc lớp');
  expect(sent(calls, 'PATCH')).toHaveLength(1);
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Kết thúc lớp' }));
  expect(await screen.findByText('Lớp T7 sáng đã kết thúc.')).toBeInTheDocument();
  expect(sent(calls, 'PATCH')[1].body).toEqual({ status: 'finished' });
});

test('xóa lớp đã có học sinh: lý do hiện trong hộp xác nhận', async () => {
  const { user } = setup('/admin/courses/c1', { 'DELETE /classes/k1': apiError(409, 'IN_USE', 'Lớp đã có học sinh.') });
  await choose(user, 'T7 sáng', 'Xóa lớp');
  const dialog = within(screen.getByRole('alertdialog'));
  await user.click(dialog.getByRole('button', { name: 'Xóa lớp' }));
  expect(await dialog.findByText('Lớp đã có học sinh.')).toBeInTheDocument();
});

test('trang lớp: chỉ học sinh của lớp, thao tác đổi lớp và chuyển khóa', async () => {
  const { user, calls } = setup('/admin/courses/c1/classes/k1');
  expect(await screen.findByRole('link', { name: 'Bé An' })).toBeInTheDocument();
  expect(calls.find(({ path }) => path === '/courses/c1/students').query).toMatchObject({ classId: 'k1' });
  expect(screen.queryByText('Bé Chi')).not.toBeInTheDocument();
  expect(screen.getByText('Cô Hoa - cohoa')).toBeInTheDocument();
  expect(screen.getByText(/Khóa còn 1 học sinh chưa xếp lớp/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Thao tác: Bé An' }));
  expect(screen.getAllByRole('menuitem').map(({ textContent }) => textContent)).toEqual(['Xem kết quả', 'Đổi lớp', 'Chuyển khóa']);
});

test('lớp đã kết thúc không có nút thêm học sinh', async () => {
  setup('/admin/courses/c1/classes/k1', { 'GET /classes/k1': data({ ...active, status: 'finished' }) });
  expect(await screen.findByText('Lớp đã kết thúc nên không nhận thêm học sinh.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Thêm học sinh' })).not.toBeInTheDocument();
});

test('trang lớp: xóa xong về khóa học, không tải lại lớp đã xóa', async () => {
  const { user, calls, router } = setup('/admin/courses/c1/classes/k1', { 'DELETE /classes/k1': NO_CONTENT });
  await choose(user, 'T7 sáng', 'Xóa lớp');
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xóa lớp' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/courses/c1'));
  expect(calls.filter(({ method, path }) => method === 'GET' && path === '/classes/k1')).toHaveLength(1);
});

test('lộ trình của lớp: thấy ai mở, khóa lại đúng lớp sau khi xác nhận', async () => {
  let isOpen = true;
  const { user, calls } = setup('/admin/courses/c1/classes/k1?tab=lessons', {
    'GET /courses/c1/lessons': () => data([lesson('l1', 'Cảm biến', isOpen), lesson('l2', 'Động cơ', false)]),
    'POST /classes/k1/lessons/l1/close': () => {
      isOpen = false;
      return data(lesson('l1', 'Cảm biến', false));
    },
  });
  expect(await screen.findByText(/^Mở lúc .* bởi Cô Hoa$/)).toBeInTheDocument();
  expect(calls.find(({ path }) => path === '/courses/c1/lessons').query).toEqual({ classId: 'k1' });
  await user.click(screen.getByRole('button', { name: 'Khóa bài: Cảm biến' }));
  const dialog = screen.getByRole('alertdialog', { name: 'Khóa lại bài học?' });
  expect(dialog).toHaveTextContent('2 học sinh của lớp T7 sáng sẽ bị chặn khỏi bài Cảm biến ngay');
  expect(sent(calls, 'POST')).toHaveLength(0);
  await user.click(within(dialog).getByRole('button', { name: 'Khóa bài' }));
  expect(await screen.findByText('Đã khóa bài "Cảm biến" của lớp T7 sáng.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Khóa bài: Cảm biến' })).not.toBeInTheDocument());
});

test('lộ trình của khóa: đếm số lớp đã mở', async () => {
  setup('/admin/courses/c1?tab=lessons', { 'GET /courses/c1/lessons': data([lesson('l1', 'Cảm biến', true), lesson('l2', 'Động cơ', false)]) });
  expect(await screen.findByText('Đã mở cho 1/3 lớp')).toBeInTheDocument();
  expect(screen.getByText('Chưa mở cho lớp nào')).toBeInTheDocument();
});

test('trang soạn bài: trạng thái mở theo từng lớp, khóa lỗi thì báo trong hộp', async () => {
  const detail = {
    ...lesson('l1', 'Cảm biến', true),
    courseName: 'Robotics',
    content: '',
    practiceGuide: '',
    assets: [], slideDecks: [],
    classes: [
      { id: 'k1', name: 'T7 sáng', status: 'active', isOpen: true, openedAt: AT, openedBy: { id: 't1', fullName: 'Cô Hoa' } },
      { id: 'k2', name: 'Hè 2027', status: 'upcoming', isOpen: false, openedAt: null, openedBy: null },
    ],
  };
  const { user, calls } = setup('/admin/lessons/l1', { 'GET /lessons/l1': data(detail), 'GET /lessons/l1/questions': data([]), 'POST /classes/k1/lessons/l1/close': apiError(500, 'INTERNAL_ERROR', 'Hệ thống đang bận.') });
  const classes = within(await screen.findByRole('region', { name: 'Mở bài theo lớp' }));
  expect(classes.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual([expect.stringMatching(/T7 sáng.*bởi Cô Hoa.*Đã mở/), expect.stringMatching(/Hè 2027.*Chưa mở/)]);
  expect(classes.queryByRole('button', { name: 'Khóa bài cho lớp Hè 2027' })).not.toBeInTheDocument();
  await user.click(classes.getByRole('button', { name: 'Khóa bài cho lớp T7 sáng' }));
  const dialog = within(screen.getByRole('alertdialog'));
  await user.click(dialog.getByRole('button', { name: 'Khóa bài' }));
  expect(await dialog.findByText('Hệ thống đang bận.')).toBeInTheDocument();
  expect(sent(calls, 'POST')).toHaveLength(1);
});
