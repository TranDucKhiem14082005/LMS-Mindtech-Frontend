import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const course = { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', studentCount: 12, classCount: 2, lessonCount: 1 };
const log = (id, action, fullName) => ({ id, action, actor: { id: 'u', fullName }, course: { id: 'c1', name: 'Robotics' }, lesson: { id: 'l1', title: 'Cảm biến' }, class: { id: 'k1', name: 'Tối thứ Ba' }, target: null, createdAt: AT });

function setup(role, path, extra) {
  const open = { k1: true, k2: true };
  const opening = (id) => ({ isOpen: open[id], openedAt: open[id] ? AT : null, openedBy: null });
  const lesson = () => ({
    id: 'l1', courseId: 'c1', courseName: 'Robotics', title: 'Cảm biến', position: 1, isOpen: true, openedAt: null, openedBy: null, openClassCount: Object.values(open).filter(Boolean).length,
    hasQuiz: true, isActive: true, completeOnView: false, quizQuestionCount: null, content: 'Nội dung', practiceGuide: '', assets: [], slideDecks: [],
    classes: [{ id: 'k1', name: 'Tối thứ Ba', status: 'active', ...opening('k1') }, { id: 'k2', name: 'Sáng Chủ nhật', status: 'active', ...opening('k2') }],
  });
  const calls = mockApi({
    'GET /auth/session': data(USERS[role]),
    'GET /courses/c1': data(course),
    'GET /courses/c1/classes': data([]),
    'GET /courses/c1/lessons': () => data([lesson()]),
    'GET /courses/c1/lesson-stats': data({ studentCount: 12, lessons: [] }),
    'GET /lessons/l1': () => data(lesson()),
    'GET /lessons/l1/questions': data([]),
    'GET /lessons/l1/history': data([log('h2', 'lesson_closed', 'Quản Trị'), log('h1', 'lesson_opened', 'Cô Hoa')]),
    'POST /classes/k1/lessons/l1/close': () => {
      open.k1 = false;
      return data(lesson());
    },
    ...extra,
  });
  return { calls, ...renderApp(path) };
}

const rowOf = async (name) => within((await screen.findByRole('link', { name })).closest('li'));

test('Admin khóa bài cho một lớp: nêu lớp, xác nhận mới gửi, lớp khác không đổi', async () => {
  const { user, calls } = setup('admin', '/admin/lessons/l1');
  await user.click((await rowOf('Tối thứ Ba')).getByRole('button', { name: /^Khóa bài/ }));
  const dialog = screen.getByRole('alertdialog', { name: 'Khóa lại bài học?' });
  expect(dialog).toHaveTextContent(/Tối thứ Ba sẽ bị chặn khỏi bài Cảm biến ngay/);
  expect(dialog).toHaveTextContent('Tiến trình và các lượt làm bài được giữ nguyên');
  expect(calls.some(({ method }) => method === 'POST')).toBe(false);
  await user.click(within(dialog).getByRole('button', { name: 'Khóa bài' }));
  expect(await screen.findByText(/^Đã khóa bài "Cảm biến"/)).toBeInTheDocument();
  expect(calls.filter(({ method }) => method === 'POST').map(({ path }) => path)).toEqual(['/classes/k1/lessons/l1/close']);
  const closed = await rowOf('Tối thứ Ba');
  await waitFor(() => expect(closed.queryByRole('button', { name: /^Khóa bài/ })).not.toBeInTheDocument());
  expect((await rowOf('Sáng Chủ nhật')).getByRole('button', { name: /^Khóa bài/ })).toBeInTheDocument();
});

test('khóa bài lỗi thì báo trong hộp', async () => {
  const { user } = setup('admin', '/admin/lessons/l1', { 'POST /classes/k1/lessons/l1/close': apiError(500, 'INTERNAL_ERROR', 'Hệ thống đang bận.') });
  await user.click((await rowOf('Tối thứ Ba')).getByRole('button', { name: /^Khóa bài/ }));
  const dialog = within(screen.getByRole('alertdialog'));
  await user.click(dialog.getByRole('button', { name: 'Khóa bài' }));
  expect(await dialog.findByText('Hệ thống đang bận.')).toBeInTheDocument();
});

test.each([
  ['admin', '/admin/lessons/l1'],
  ['teacher', '/teacher/courses/c1'],
])('%s xem lịch sử mở, khóa bài', async (role, path) => {
  const { user } = setup(role, path);
  if (role === 'admin') {
    await user.click(await screen.findByRole('button', { name: 'Thao tác: Cảm biến' }));
    await user.click(screen.getByRole('menuitem', { name: 'Lịch sử mở, khóa' }));
  } else {
    await user.click(await screen.findByRole('button', { name: 'Lịch sử mở, khóa: Cảm biến' }));
  }
  const dialog = within(screen.getByRole('dialog', { name: 'Lịch sử mở, khóa: Cảm biến' }));
  const rows = await dialog.findAllByRole('row');
  expect(rows[1]).toHaveTextContent(/Khóa bài.*Tối thứ Ba.*Quản Trị/);
  expect(rows[2]).toHaveTextContent(/Mở bài.*Tối thứ Ba.*Cô Hoa/);
  if (role === 'teacher') expect(screen.queryByRole('button', { name: /^Khóa bài/ })).not.toBeInTheDocument();
});

const student = { 'GET /auth/session': data(USERS.student) };
const progress = { totalLessons: 1, openedLessons: 0, completedLessons: 1, completionPercent: 100 };

test('học sinh: bài đã xong nhưng bị khóa thì hiện đang khóa, không có link', async () => {
  mockApi({ ...student, 'GET /courses/c1': data({ ...course, progress }), 'GET /courses/c1/lessons': data([{ id: 'l1', courseId: 'c1', title: 'Cảm biến', position: 1, isOpen: false, hasQuiz: true, status: 'completed' }]) });
  renderApp('/student/courses/c1');
  const row = (await screen.findByText('Cảm biến')).closest('li');
  expect(row).toHaveTextContent('Đang khóa');
  expect(within(row).queryByRole('link')).not.toBeInTheDocument();
});

test('học sinh: kết quả từng bài và lượt làm gần đây không link vào bài đang khóa', async () => {
  const best = { id: 't1', score: 2, maxScore: 3 };
  mockApi({
    ...student,
    'GET /courses/c1/progress': data({ course, student: USERS.student, summary: progress, lessons: [{ lessonId: 'l1', title: 'Cảm biến', position: 1, isOpen: false, hasQuiz: true, status: 'completed', attemptCount: 2, best }] }),
    'GET /dashboard': data({ role: 'student', courses: [], recentAttempts: [{ attemptId: 't1', lessonId: 'l1', lessonTitle: 'Cảm biến', courseName: 'Robotics', score: 2, maxScore: 3, submittedAt: AT, isOpen: false }] }),
  });
  const { router, user } = renderApp('/student/courses/c1/progress');
  const row = (await screen.findByText('Bài 1. Cảm biến')).closest('li');
  expect(row).toHaveTextContent(/Đã xong.*Đang khóa/);
  await user.click(within(row).getByRole('link'));
  expect(await screen.findByText('Bài học này đang khóa')).toBeInTheDocument();
  expect(screen.getByText(/Điểm cao nhất của em là 2\/3/)).toBeInTheDocument();
  expect(screen.getAllByRole('link').filter((link) => link.getAttribute('href').includes('/student/lessons/'))).toEqual([]);

  await router.navigate('/student');
  expect(await screen.findByText('Bài đang khóa')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /^Xem kết quả/ })).not.toBeInTheDocument();
});

test('học sinh: trang các lượt làm của bài đang khóa không có link làm bài', async () => {
  mockApi({ ...student, 'GET /lessons/l1': apiError(403, 'LESSON_NOT_OPEN', 'Bài học chưa được mở.'), 'GET /lessons/l1/attempts': data([{ id: 't1', score: 2, maxScore: 3, correctCount: 1, totalCount: 2, submittedAt: AT }]) });
  renderApp('/student/lessons/l1/attempts');
  expect(await screen.findByText('Bài học này chưa mở')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Làm ôn tập' })).not.toBeInTheDocument();
});
