import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const curriculum = {
  outcomes: ['Biết kéo thả lệnh.', 'Biết làm game.'],
  modules: [
    { fromSession: 1, toSession: 2, title: 'Làm quen', content: 'Giao diện', output: 'Hoạt cảnh' },
    { fromSession: 3, toSession: 3, title: 'Game hứng táo', content: 'Vòng lặp', output: 'Game' },
  ],
  foundation: 'Tư duy lập trình',
  nextSteps: 'Scratch Nâng cao',
};
const course = {
  id: 'c1', code: 'SCB', name: 'Scratch', status: 'active', isPublic: true, programId: null, program: null, level: null, gradeFrom: null, gradeTo: null, previousId: null, previous: null,
  description: 'Mô tả', objectives: 'Làm quen Scratch', audience: 'Người mới', prerequisites: '', overview: '', sessionCount: 20, sessionMinutes: 90, curriculum,
  lessonCount: 0, classCount: 0, activeClassCount: 0, studentCount: 0, createdAt: AT, updatedAt: AT,
};
const admin = { 'GET /auth/session': data(USERS.admin), 'GET /courses/c1': data(course), 'GET /courses': list([course]), 'GET /programs': data([]) };

test('Admin xem khung chương trình ở tab Giới thiệu', async () => {
  mockApi(admin);
  renderApp('/admin/courses/c1?tab=intro');
  const outcomes = await screen.findByRole('region', { name: 'Chuẩn đầu ra cuối khóa' });
  expect(within(outcomes).getAllByRole('listitem')).toHaveLength(2);
  const modules = within(screen.getByRole('region', { name: 'Nội dung theo nhóm buổi' }));
  expect(modules.getByText('Buổi 1-2')).toBeInTheDocument();
  expect(modules.getByText('Buổi 3')).toBeInTheDocument();
  expect(screen.getAllByText('20 buổi x 90 phút').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Làm quen Scratch')).toHaveLength(1);
});

test('Admin sửa khung: báo lỗi trong nhóm đang thu gọn, lưu đủ khung và xếp theo số buổi', async () => {
  const calls = mockApi({ ...admin, 'PATCH /courses/c1': ({ body }) => data({ ...course, ...body }) });
  const { user } = renderApp('/admin/courses/c1/edit');
  await user.click(await screen.findByRole('button', { name: 'Thêm nhóm buổi' }));
  expect(screen.getByLabelText(/^Từ buổi/)).toHaveValue(4);
  await user.click(screen.getByRole('button', { name: /Nhóm buổi chưa có tên/, expanded: true }));
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText('Nhập tên nhóm buổi.')).toBeInTheDocument();
  await waitFor(() => expect(screen.getByLabelText(/^Tên nhóm buổi/)).toHaveFocus());

  await user.type(screen.getByLabelText(/^Tên nhóm buổi/), 'Dự án');
  await user.click(screen.getByRole('button', { name: /Buổi 1-2/ }));
  await user.click(screen.getByRole('button', { name: 'Bỏ nhóm buổi: Làm quen' }));
  await user.type(screen.getByLabelText('Chuẩn đầu ra cuối khóa'), '\n\nBiết thuyết trình.');
  await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
  expect(await screen.findByText('Đã lưu khóa học.')).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PATCH').body).toEqual({
    curriculum: {
      ...curriculum,
      outcomes: [...curriculum.outcomes, 'Biết thuyết trình.'],
      modules: [curriculum.modules[1], { fromSession: 4, toSession: 4, title: 'Dự án', content: '', output: '' }],
    },
  });
});

test('học sinh xem khung trước khi đăng ký', async () => {
  const { curriculum: _omitted, ...card } = course;
  mockApi({
    'GET /auth/session': data(USERS.student),
    'GET /public/courses': list([card]),
    'GET /public/courses/c1': data(course),
    'GET /me/enrollments': data([]),
  });
  const { user } = renderApp('/student/courses/register');
  expect(await screen.findByText('20 buổi x 90 phút')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Xem giới thiệu khóa Scratch' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Scratch' }));
  expect(await dialog.findByText('Game hứng táo')).toBeInTheDocument();
  expect(dialog.getByText('Scratch Nâng cao')).toBeInTheDocument();
});
