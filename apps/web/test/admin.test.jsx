import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { questionProblems } from '../src/features/questions/question-rules.js';
import { TRANSITIONS } from '../src/features/enrollments/transitions.js';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const me = { 'GET /auth/session': data(USERS.admin) };
const student = { id: 's1', fullName: 'Bé An', email: null, username: 'bean' };
const enrollment = (status) => ({ id: 'e1', status, student, course: { id: 'c1', code: 'RBS', name: 'Robotics Beta Set' }, grantedAt: null, revokedAt: null, createdAt: '2026-12-01T03:00:00.000Z' });
const lesson = { id: 'l1', courseId: 'c1', courseName: 'Robotics', title: 'Cảm biến', position: 1, isOpen: false, hasQuiz: false, isActive: true, completeOnView: false, content: 'Nội dung', practiceGuide: '', assets: [], slideDecks: [] };

test('lỗi validate của API hiện dưới đúng ô nhập', async () => {
  mockApi({ ...me, 'POST /users': apiError(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', [{ field: 'username', message: 'Tên tài khoản không hợp lệ.' }]) });
  const { user } = renderApp('/admin/users/new');
  await user.type(await screen.findByLabelText(/Họ và tên/), 'Bé An');
  await user.type(screen.getByLabelText('Tên tài khoản'), 'bean');
  await user.type(screen.getByLabelText(/Mật khẩu ban đầu/), 'matkhau123');
  await user.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
  await waitFor(() => expect(screen.getByLabelText('Tên tài khoản')).toHaveAccessibleDescription(/Tên tài khoản không hợp lệ/));
  expect(screen.getByLabelText('Tên tài khoản')).toHaveFocus();
});

test('tạo tài khoản: kiểm tra trước khi gửi và bỏ ô trống', async () => {
  const calls = mockApi({ ...me, 'POST /users': data({ ...USERS.student, fullName: 'Bé An' }, 201), 'GET /users': list([]) });
  const { user } = renderApp('/admin/users/new');
  await user.click(await screen.findByRole('button', { name: 'Tạo tài khoản' }));
  expect(screen.getByText('Nhập email hoặc tên tài khoản.')).toBeInTheDocument();
  expect(calls.some(({ method }) => method === 'POST')).toBe(false);

  await user.type(screen.getByLabelText(/Họ và tên/), 'Bé An');
  await user.type(screen.getByLabelText('Tên tài khoản'), 'bean');
  await user.type(screen.getByLabelText(/Mật khẩu ban đầu/), 'matkhau123');
  await user.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
  await waitFor(() => expect(calls.find(({ method }) => method === 'POST')?.body).toEqual({ fullName: 'Bé An', username: 'bean', password: 'matkhau123', role: 'student' }));
});

test('bộ lọc nằm trên URL và được gửi tới API', async () => {
  const calls = mockApi({ ...me, 'GET /users': list([]) });
  const { user, router } = renderApp('/admin/users?role=teacher&page=3');
  await screen.findByText('Không có tài khoản phù hợp');
  expect(calls.at(-1).query).toMatchObject({ role: 'teacher', page: '3', sort: '-createdAt' });
  await user.selectOptions(screen.getByLabelText('Trạng thái'), 'locked');
  await waitFor(() => expect(calls.at(-1).query).toMatchObject({ role: 'teacher', status: 'locked', page: '1' }));
  await user.type(screen.getByLabelText('Tìm kiếm'), 'hoa');
  await waitFor(() => expect(new URLSearchParams(router.state.location.search).get('q')).toBe('hoa'));
});

test('cấp quyền rồi thu hồi, cả hai đều qua hộp thoại', async () => {
  let status = 'pending';
  const calls = mockApi({
    ...me,
    'GET /enrollments': () => list([enrollment(status)]),
    'GET /courses': list([]),
    'GET /courses/c1/classes': data([]),
    'PATCH /enrollments/e1': ({ body }) => {
      status = body.status;
      return data(enrollment(status));
    },
  });
  const patches = () => calls.filter(({ method }) => method === 'PATCH').map(({ body }) => body.status);
  const { user } = renderApp('/admin/enrollments');
  await user.click(await screen.findByRole('button', { name: 'Cấp quyền: Bé An' }));
  const grant = within(screen.getByRole('dialog', { name: 'Cấp quyền và xếp lớp' })).getByRole('button', { name: 'Cấp quyền' });
  await waitFor(() => expect(grant).toBeEnabled());
  await user.click(grant);
  await screen.findByRole('button', { name: 'Xếp lớp: Bé An' });
  await user.click(screen.getByRole('button', { name: 'Thao tác khác: Bé An' }));
  await user.click(screen.getByRole('menuitem', { name: 'Thu hồi quyền' }));
  expect(patches()).toEqual(['granted']);
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Thu hồi quyền' }));
  await waitFor(() => expect(patches()).toEqual(['granted', 'revoked']));
});

const dashboard = {
  role: 'admin', studentCount: 4, teacherCount: 2, courseCount: 35, activeCourseCount: 34, activeClassCount: 1, grantedCount: 3, averageCompletionPercent: 6,
  todo: { pendingEnrollments: 2, confirmedEnrollments: 0, unassignedStudents: 1, newConsultations: 0, classesWithoutTeacher: 0 },
  courses: [{ id: 'c1', code: 'RBS', name: 'Robotics', studentCount: 3, activeClassCount: 1, averageCompletionPercent: 6 }],
};

test('tổng quan: chỉ liệt kê việc còn lại, liên kết thẳng tới danh sách', async () => {
  mockApi({ ...me, 'GET /dashboard': data(dashboard) });
  renderApp('/admin');
  expect(await screen.findByRole('link', { name: /2 đăng ký chờ xử lý/ })).toHaveAttribute('href', '/admin/enrollments?status=pending');
  expect(screen.getByRole('link', { name: /1 lượt học chưa xếp lớp/ })).toHaveAttribute('href', '/admin/enrollments?unassigned=true');
  expect(screen.queryByText(/chờ cấp quyền/)).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Học sinh\s*4/ })).toHaveAttribute('href', '/admin/users?role=student');
});

test('tổng quan: hết việc và chưa có khóa nào có học sinh', async () => {
  const todo = Object.fromEntries(Object.keys(dashboard.todo).map((key) => [key, 0]));
  mockApi({ ...me, 'GET /dashboard': data({ ...dashboard, todo, courses: [] }) });
  renderApp('/admin');
  expect(await screen.findByText('Không còn việc cần xử lý.')).toBeInTheDocument();
  expect(screen.getByText('Chưa có khóa nào có học sinh')).toBeInTheDocument();
});

test('chuyển trạng thái đăng ký đúng hợp đồng API', () => {
  const sorted = Object.fromEntries(Object.entries(TRANSITIONS).map(([from, to]) => [from, [...to].sort()]));
  expect(sorted).toEqual({
    pending: ['cancelled', 'confirmed', 'granted', 'rejected'],
    confirmed: ['cancelled', 'granted'],
    granted: ['revoked'],
    revoked: ['granted'],
    rejected: ['pending'],
    cancelled: ['pending'],
  });
});

test('cảnh báo bài không hoàn thành được, tắt khi bật tùy chọn', async () => {
  const calls = mockApi({ ...me, 'GET /lessons/l1': data(lesson), 'GET /lessons/l1/questions': data([]), 'PATCH /lessons/l1': data({ ...lesson, completeOnView: true }) });
  const { user } = renderApp('/admin/lessons/l1');
  expect(await screen.findByText('Học sinh chưa hoàn thành được bài này.')).toBeInTheDocument();
  await user.click(screen.getByLabelText('Hoàn thành khi đã xem'));
  expect(screen.queryByText('Học sinh chưa hoàn thành được bài này.')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Lưu bài học' }));
  await waitFor(() => expect(calls.find(({ method }) => method === 'PATCH').body).toEqual({ completeOnView: true }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Lưu bài học' })).toBeDisabled());
});

test('đổi thứ tự bài bằng nút, gửi đủ mọi bài và giữ focus', async () => {
  let lessons = ['a', 'b', 'c'].map((id, index) => ({ ...lesson, id, title: `Bài ${id}`, position: index + 1 }));
  const calls = mockApi({
    ...me,
    'GET /courses/c1': data({ id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', studentCount: 0, lessonCount: 3, openedLessonCount: 0 }),
    'GET /courses/c1/lessons': () => data(lessons),
    'PUT /courses/c1/lessons/order': ({ body }) => {
      lessons = body.lessonIds.map((id, index) => ({ ...lessons.find((item) => item.id === id), position: index + 1 }));
      return data(lessons);
    },
  });
  const { user } = renderApp('/admin/courses/c1?tab=lessons');
  await user.click(await screen.findByRole('button', { name: 'Chuyển "Bài a" xuống' }));
  await waitFor(() => expect(calls.find(({ method }) => method === 'PUT').body).toEqual({ lessonIds: ['b', 'a', 'c'] }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Chuyển "Bài a" xuống' })).toHaveFocus());
  expect(screen.getByText('Đã chuyển "Bài a" tới vị trí 2')).toBeInTheDocument();
});

test('câu hỏi thiếu đáp án đúng thì không lưu được', async () => {
  const calls = mockApi({ ...me, 'GET /lessons/l1': data(lesson), 'GET /lessons/l1/questions': data([]) });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Thêm câu hỏi' }));
  const dialog = screen.getByRole('dialog', { name: 'Thêm câu hỏi' });
  await user.type(within(dialog).getByLabelText(/^Câu hỏi/), 'Robot có gì?');
  await user.type(within(dialog).getByLabelText('Lựa chọn 1'), 'Động cơ');
  await user.type(within(dialog).getByLabelText('Lựa chọn 2'), 'Cánh');
  await user.click(within(dialog).getByRole('button', { name: 'Lưu câu hỏi' }));
  expect(within(dialog).getByText('Chọn một đáp án đúng.')).toBeInTheDocument();
  expect(calls.some(({ method }) => method === 'POST')).toBe(false);
});

test('quy tắc câu hỏi', () => {
  const valid = { type: 'single_choice', prompt: 'Hỏi', points: '5', options: [{ content: 'A', isCorrect: true }, { content: 'B', isCorrect: false }] };
  expect(Object.values(questionProblems(valid)).filter(Boolean)).toEqual([]);
  expect(questionProblems({ ...valid, points: '0' }).points).toBeTruthy();
  expect(questionProblems({ ...valid, points: '1.5' }).points).toBeTruthy();
  expect(questionProblems({ ...valid, options: [{ content: 'A', isCorrect: true }, { content: ' ', isCorrect: false }] }).options).toBeTruthy();
});

test('xử lý đăng ký học thử: đổi trạng thái và ghi chú', async () => {
  const request = { id: 'r1', parentName: 'Chị Lan', studentName: 'Bé An', phone: '0900 000 000', email: null, message: '', course: null, status: 'new', note: '', createdAt: '2026-12-01T03:00:00.000Z' };
  const calls = mockApi({ ...me, 'GET /consultation-requests': list([request]), 'PATCH /consultation-requests/r1': data({ ...request, status: 'contacted' }) });
  const { user } = renderApp('/admin/consultations');
  await user.click(await screen.findByRole('button', { name: 'Xử lý: Chị Lan' }));
  const dialog = within(screen.getByRole('dialog'));
  await user.selectOptions(dialog.getByLabelText('Trạng thái'), 'contacted');
  await user.type(dialog.getByLabelText('Ghi chú của trung tâm'), 'Hẹn thứ 7');
  await user.click(dialog.getByRole('button', { name: 'Lưu' }));
  await waitFor(() => expect(calls.find(({ method }) => method === 'PATCH')?.body).toEqual({ status: 'contacted', note: 'Hẹn thứ 7' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

test('học thử: đánh dấu đã liên hệ ngay từ danh sách', async () => {
  const request = { id: 'r1', parentName: 'Chị Lan', studentName: 'Bé An', phone: '0900 000 000', email: null, message: '', course: null, status: 'new', note: '', createdAt: '2026-12-01T03:00:00.000Z' };
  const calls = mockApi({ ...me, 'GET /consultation-requests': list([request]), 'PATCH /consultation-requests/r1': data({ ...request, status: 'contacted' }) });
  const { user } = renderApp('/admin/consultations?status=new');
  expect(await screen.findByRole('link', { name: 'Gọi Chị Lan, 0900 000 000' })).toHaveAttribute('href', 'tel:0900000000');
  await user.click(screen.getByRole('button', { name: 'Thao tác khác: Chị Lan' }));
  await user.click(screen.getByRole('menuitem', { name: 'Đánh dấu đã liên hệ' }));
  expect(await screen.findByText('Chị Lan: đã liên hệ.')).toBeInTheDocument();
  expect(calls.find(({ method }) => method === 'PATCH').body).toEqual({ status: 'contacted' });
});
