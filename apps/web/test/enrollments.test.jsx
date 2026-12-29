import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const me = { 'GET /auth/session': data(USERS.admin) };
const an = { id: 's1', fullName: 'Bé An', email: null, username: 'bean' };
const rob = { id: 'c1', code: 'ROB', name: 'Robotics', status: 'active' };
const ai = { id: 'c2', code: 'AI', name: 'Nhập môn AI', status: 'active' };
const web = { id: 'c3', code: 'WEB', name: 'Lập trình web', status: 'active' };
const group = (id, name, status = 'active') => ({ id, name, status, teachers: [] });
const enrollment = (status, extra = {}) => ({ id: 'e1', status, student: an, course: rob, class: null, transferredTo: null, grantedAt: status === 'granted' ? AT : null, revokedAt: null, createdAt: AT, updatedAt: AT, ...extra });
const base = (row) => ({
  ...me,
  'GET /enrollments': () => list([row]),
  'GET /courses': list([rob, ai, web]),
  'GET /users': list([an]),
  'GET /courses/c1/classes': data([group('k1', 'Sáng thứ 7'), group('k2', 'Tối thứ 3', 'upcoming'), group('k3', 'Lớp cũ', 'finished')]),
  'GET /courses/c2/classes': data([group('k9', 'Chiều chủ nhật')]),
});
const sent = (calls, method) => calls.filter((call) => call.method === method);
const listed = (calls) => calls.filter(({ method, path, query }) => method === 'GET' && path === '/enrollments' && query.sort).at(-1).query;
const openMenu = async (user, name, item) => {
  await user.click(await screen.findByRole('button', { name: `Thao tác khác: ${name}` }));
  await user.click(screen.getByRole('menuitem', { name: item }));
};
const optionsReady = (scope, label, count) => waitFor(() => expect(scope.getByLabelText(label).options).toHaveLength(count));

test('mở đúng nhóm việc từ URL và đổi nhóm giữ bộ lọc khác', async () => {
  const calls = mockApi(base(enrollment('granted')));
  const { user, router } = renderApp('/admin/enrollments?unassigned=true&courseId=c1&page=2');
  expect(await screen.findByRole('link', { name: /^Chưa xếp lớp/ })).toHaveAttribute('aria-current', 'page');
  await screen.findByRole('button', { name: 'Xếp lớp: Bé An' });
  expect(listed(calls)).toMatchObject({ unassigned: 'true', courseId: 'c1', page: '2' });

  await user.click(screen.getByRole('link', { name: /^Chờ xử lý/ }));
  await waitFor(() => expect(router.state.location.search).toBe('?courseId=c1&status=pending'));
  await waitFor(() => expect(listed(calls)).toEqual({ status: 'pending', courseId: 'c1', page: '1', sort: '-createdAt' }));
});

test('cấp quyền: chọn sẵn lớp đang học duy nhất, bỏ lớp đã kết thúc', async () => {
  const calls = mockApi({ ...base(enrollment('pending')), 'PATCH /enrollments/e1': data(enrollment('granted', { class: group('k1', 'Sáng thứ 7') })) });
  const { user } = renderApp('/admin/enrollments');
  await user.click(await screen.findByRole('button', { name: 'Cấp quyền: Bé An' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Cấp quyền và xếp lớp' }));
  await waitFor(() => expect(dialog.getByLabelText('Lớp học')).toHaveValue('k1'));
  expect(dialog.queryByRole('option', { name: /Lớp cũ/ })).not.toBeInTheDocument();
  await user.click(dialog.getByRole('button', { name: 'Cấp quyền' }));
  expect(await screen.findByText('Bé An: đã cấp quyền. Đã xếp vào "Sáng thứ 7".')).toBeInTheDocument();
  expect(sent(calls, 'PATCH')[0].body).toEqual({ status: 'granted', classId: 'k1' });
});

test('cấp quyền: được để chưa xếp lớp, lỗi hiện trong hộp thoại', async () => {
  const calls = mockApi({ ...base(enrollment('confirmed')), 'PATCH /enrollments/e1': apiError(409, 'INVALID_TRANSITION', 'Không thể chuyển đăng ký.') });
  const { user } = renderApp('/admin/enrollments');
  await user.click(await screen.findByRole('button', { name: 'Cấp quyền: Bé An' }));
  const dialog = within(screen.getByRole('dialog'));
  await optionsReady(dialog, 'Lớp học', 3);
  await user.selectOptions(dialog.getByLabelText('Lớp học'), '');
  await user.click(dialog.getByRole('button', { name: 'Cấp quyền' }));
  expect(await dialog.findByText('Không thể chuyển đăng ký.')).toBeInTheDocument();
  expect(sent(calls, 'PATCH')[0].body).toEqual({ status: 'granted', classId: null });
});

test('đổi lớp: phải chọn lớp khác, bỏ khỏi lớp thì báo hậu quả', async () => {
  const current = enrollment('granted', { class: group('k1', 'Sáng thứ 7') });
  const calls = mockApi({ ...base(current), 'PATCH /enrollments/e1': data({ ...current, class: null }) });
  const { user } = renderApp('/admin/enrollments');
  await openMenu(user, 'Bé An', 'Đổi lớp');
  const dialog = within(screen.getByRole('dialog', { name: 'Đổi lớp' }));
  await optionsReady(dialog, 'Lớp mới', 3);
  expect(dialog.getByRole('button', { name: 'Đổi lớp' })).toBeDisabled();
  await user.selectOptions(dialog.getByLabelText('Lớp mới'), '');
  expect(dialog.getByText(/mọi bài học bị khóa/)).toBeInTheDocument();
  await user.click(dialog.getByRole('button', { name: 'Đổi lớp' }));
  expect(await screen.findByText('Bé An: Chưa xếp lớp.')).toBeInTheDocument();
  expect(sent(calls, 'PATCH')[0].body).toEqual({ classId: null });
});

test('chuyển khóa: không chọn được khóa hiện tại hoặc khóa đang học, có xếp lớp', async () => {
  const current = enrollment('granted', { class: group('k1', 'Sáng thứ 7') });
  const other = enrollment('granted', { id: 'e2', course: web });
  const calls = mockApi({
    ...base(current),
    'GET /enrollments': ({ query }) => list(query.get('studentId') ? [current, other] : [current]),
    'POST /enrollments/e1/transfer': data(enrollment('granted', { id: 'e3', course: ai, class: group('k9', 'Chiều chủ nhật') })),
  });
  const { user } = renderApp('/admin/enrollments');
  await user.click(await screen.findByRole('button', { name: 'Chuyển khóa: Bé An' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Chuyển khóa' }));
  expect(await dialog.findByRole('radio', { name: /^Robotics/ })).toBeDisabled();
  await waitFor(() => expect(dialog.getByRole('radio', { name: /^Lập trình web/ })).toBeDisabled());
  expect(dialog.getByText(/kết quả đã học được giữ lại/)).toBeInTheDocument();
  expect(dialog.getByRole('button', { name: 'Chuyển khóa' })).toBeDisabled();
  await user.click(dialog.getByRole('radio', { name: /^Nhập môn AI/ }));
  await waitFor(() => expect(dialog.getByLabelText('Lớp ở khóa mới')).toHaveValue('k9'));
  await user.click(dialog.getByRole('button', { name: 'Chuyển khóa' }));
  expect(await screen.findByText('Đã chuyển Bé An sang Nhập môn AI. Đã xếp vào "Chiều chủ nhật".')).toBeInTheDocument();
  expect(sent(calls, 'POST')[0].body).toEqual({ courseId: 'c2', classId: 'k9' });
});

test('chuyển khóa khi còn chờ thì không hỏi lớp', async () => {
  const calls = mockApi({ ...base(enrollment('pending')), 'POST /enrollments/e1/transfer': data(enrollment('pending', { course: ai })) });
  const { user } = renderApp('/admin/enrollments');
  await openMenu(user, 'Bé An', 'Chuyển khóa');
  const dialog = within(screen.getByRole('dialog', { name: 'Chuyển khóa' }));
  await user.click(await dialog.findByRole('radio', { name: /^Nhập môn AI/ }));
  expect(dialog.queryByLabelText('Lớp ở khóa mới')).not.toBeInTheDocument();
  await user.click(dialog.getByRole('button', { name: 'Chuyển khóa' }));
  expect(await screen.findByText('Đã chuyển Bé An sang Nhập môn AI.')).toBeInTheDocument();
  expect(sent(calls, 'POST')[0].body).toEqual({ courseId: 'c2' });
});

test('dòng đã chuyển khóa ghi rõ khóa mới', async () => {
  mockApi(base(enrollment('revoked', { grantedAt: AT, transferredTo: ai })));
  renderApp('/admin/enrollments');
  expect(await screen.findByText('Đã chuyển sang Nhập môn AI')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Cấp quyền: Bé An' })).not.toBeInTheDocument();
});

test('trang học sinh: bổ sung khóa cho vào học ngay, khóa đang học bị chặn', async () => {
  const student = { ...USERS.student, ...an, createdAt: AT, updatedAt: AT };
  const calls = mockApi({ ...base(enrollment('granted', { class: group('k1', 'Sáng thứ 7') })), 'GET /users/s1': data(student), 'POST /enrollments': data(enrollment('granted', { course: ai, class: group('k9', 'Chiều chủ nhật') }), 201) });
  const { user } = renderApp('/admin/users/s1');
  expect(await screen.findByRole('button', { name: 'Chuyển khóa: Robotics' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Bổ sung khóa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Bổ sung khóa cho Bé An' }));
  expect(await dialog.findByText('Khóa đang có')).toBeInTheDocument();
  expect(await dialog.findByRole('radio', { name: /^Robotics/ })).toBeDisabled();
  await user.click(dialog.getByRole('radio', { name: /^Nhập môn AI/ }));
  await waitFor(() => expect(dialog.getByLabelText('Lớp học')).toHaveValue('k9'));
  await user.click(dialog.getByRole('button', { name: 'Cho vào học' }));
  expect(await screen.findByText('Bé An đã vào khóa Nhập môn AI. Đã xếp vào "Chiều chủ nhật".')).toBeInTheDocument();
  expect(sent(calls, 'POST')[0].body).toEqual({ studentId: 's1', courseId: 'c2', grant: true, classId: 'k9' });
});

test('chỉ ghi nhận đăng ký: không gửi lớp, khóa đã có đăng ký bị chặn', async () => {
  const calls = mockApi({ ...base(enrollment('cancelled')), 'POST /enrollments': data(enrollment('pending', { course: ai }), 201) });
  const { user } = renderApp('/admin/enrollments');
  await user.click(await screen.findByRole('button', { name: 'Thêm học sinh vào khóa' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Thêm học sinh vào khóa' }));
  await user.click(await dialog.findByRole('radio', { name: /^Bé An/ }));
  await user.click(dialog.getByRole('radio', { name: 'Chỉ ghi nhận đăng ký' }));
  await waitFor(() => expect(dialog.getByRole('radio', { name: /^Robotics/ })).toBeDisabled());
  await user.click(dialog.getByRole('radio', { name: /^Nhập môn AI/ }));
  await user.click(dialog.getByRole('button', { name: 'Ghi nhận đăng ký' }));
  await waitFor(() => expect(sent(calls, 'POST')[0]?.body).toEqual({ studentId: 's1', courseId: 'c2' }));
});
