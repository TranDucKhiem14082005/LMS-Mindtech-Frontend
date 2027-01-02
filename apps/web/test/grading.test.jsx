import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const essayOf = (id, fullName, extra) => ({
  attemptId: id, position: 1, prompt: 'Mô tả robot của em', explanation: 'Có bánh xe', hasImage: false, points: 10, text: `Bài viết của ${fullName}`, earnedPoints: null, feedback: '',
  submittedAt: AT, gradedAt: null, gradedBy: null, student: { id: `s-${id}`, fullName }, class: { id: 'k1', name: 'T7 sáng' }, course: { id: 'c1', name: 'Robotics' }, lesson: { id: 'l1', title: 'Cảm biến' }, ...extra,
});

function setup(path, role = 'teacher') {
  const essays = [essayOf('a1', 'Bé An'), essayOf('a2', 'Bé Bình')];
  const grade = (index) => ({ body }) => data(Object.assign(essays[index], { earnedPoints: body.points, feedback: body.feedback, gradedAt: AT, gradedBy: USERS[role] }));
  const classes = [{ id: 'k1', name: 'T7 sáng', status: 'active', course: { id: 'c1', name: 'Robotics' }, teachers: [], weeklySlots: [], studentCount: 2, lessonCount: 1, openedLessonCount: 1, averageCompletionPercent: 0 }];
  const calls = mockApi({
    'GET /auth/session': data(USERS[role]),
    'GET /dashboard': () => data({ role, classes, coursesWithoutClass: [], pendingEssays: essays.filter(({ gradedAt }) => !gradedAt).length, pendingSubmissions: 0 }),
    'GET /calendar': data([]),
    'GET /classes': list(classes),
    'GET /submissions': list([]),
    'GET /essays': ({ query }) => list(essays.filter(({ gradedAt }) => Boolean(gradedAt) === (query.get('status') === 'graded'))),
    'PUT /attempts/a1/answers/1/grade': grade(0),
    'PUT /attempts/a2/answers/1/grade': grade(1),
  });
  return { calls, ...renderApp(path) };
}
const graded = (calls) => calls.filter(({ method }) => method === 'PUT').map(({ path, body }) => [path, body]);

test('giáo viên chấm lần lượt từng bài, kiểm tra điểm trước khi gửi', async () => {
  const { user, calls } = setup('/teacher/grading');
  await user.click(await screen.findByRole('button', { name: 'Chấm bài: Bé An, Cảm biến' }));
  let dialog = screen.getByRole('dialog', { name: 'Bài của Bé An' });
  expect(within(dialog).getByText('Bài viết của Bé An')).toBeVisible();
  await user.type(within(dialog).getByLabelText(/^Điểm/), '11');
  await user.click(within(dialog).getByRole('button', { name: 'Lưu và chấm bài tiếp' }));
  expect(within(dialog).getByText('Nhập số nguyên từ 0 đến 10.')).toBeVisible();
  expect(graded(calls)).toEqual([]);

  await user.click(within(dialog).getByRole('button', { name: 'Đạt một nửa (5)' }));
  await user.type(within(dialog).getByLabelText(/^Nhận xét/), 'Viết rõ hơn nhé');
  await user.click(within(dialog).getByRole('button', { name: 'Lưu và chấm bài tiếp' }));
  dialog = await screen.findByRole('dialog', { name: 'Bài của Bé Bình' });
  expect(within(dialog).getByLabelText(/^Điểm/)).toHaveValue(null);
  await user.click(within(dialog).getByRole('button', { name: 'Trọn điểm (10)' }));
  await user.click(within(dialog).getByRole('button', { name: 'Lưu điểm' }));
  expect(await screen.findByText('Không còn bài nào chờ chấm')).toBeVisible();
  expect(graded(calls)).toEqual([
    ['/attempts/a1/answers/1/grade', { points: 5, feedback: 'Viết rõ hơn nhé' }],
    ['/attempts/a2/answers/1/grade', { points: 10, feedback: '' }],
  ]);

  await user.click(screen.getByRole('link', { name: 'Đã chấm' }));
  await user.click(await screen.findByRole('button', { name: 'Chấm lại: Bé An, Cảm biến' }));
  expect(screen.getByLabelText(/^Điểm/)).toHaveValue(5);
});

test('trang tổng quan của giáo viên nhắc bài chờ chấm', async () => {
  setup('/teacher');
  expect(await screen.findByRole('link', { name: /2 câu tự luận chờ chấm/ })).toHaveAttribute('href', '/teacher/grading');
});

test('Admin lọc bài theo lớp', async () => {
  const { user, calls } = setup('/admin/grading', 'admin');
  await screen.findByRole('button', { name: 'Chấm bài: Bé An, Cảm biến' });
  await user.selectOptions(screen.getByLabelText('Lớp'), await screen.findByRole('option', { name: 'T7 sáng - Robotics' }));
  await waitFor(() => expect(calls.at(-1)).toMatchObject({ path: '/essays', query: { classId: 'k1' } }));
});
