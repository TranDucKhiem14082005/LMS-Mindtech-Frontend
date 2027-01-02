import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { apiError, data, list, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

const AT = '2027-01-02T03:00:00.000Z';
const TEXT = { id: 'i1', type: 'text', prompt: 'Robot đi được bao xa?', isRequired: true };
const FILE = { id: 'i2', type: 'file', prompt: 'Ảnh robot của em', isRequired: true };
const photo = { id: 'f1', name: 'robot.jpg', mime: 'image/jpeg', size: 2048 };
const lesson = {
  id: 'l1', courseId: 'c1', courseName: 'Robotics', title: 'Cảm biến', position: 1, isOpen: true, hasQuiz: false, hasSubmission: true, isActive: true,
  completeOnView: false, status: 'open', content: 'Nội dung', practiceGuide: '', assets: [], slideDecks: [], slideStatus: null, classes: [],
};
const answers = (text, files) => [{ itemId: 'i1', type: 'text', prompt: TEXT.prompt, text, files: [] }, { itemId: 'i2', type: 'file', prompt: FILE.prompt, text: '', files }];
const sent = (extra) => ({ id: 's1', status: 'pending', comment: '', submittedAt: AT, reviewedAt: null, reviewedBy: null, answers: answers('Hai mét', [photo]), ...extra });
const redo = { status: 'redo', comment: 'Chụp rõ hơn nhé', reviewedAt: AT, reviewedBy: { id: 't', fullName: 'Cô Hoa' } };

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});
const callsTo = (calls, method, path) => calls.filter((call) => call.method === method && call.path === path);

function student(initial = {}, extra = {}, path = '/student/lessons/l1') {
  const state = { isEnabled: true, items: [TEXT, FILE], draft: null, submissions: [], ...initial };
  const calls = mockApi({
    'GET /auth/session': data(USERS.student),
    'GET /lessons/l1': data(lesson),
    'GET /lessons/l1/submission': () => data(structuredClone(state)),
    'PUT /lessons/l1/submission/draft': { status: 204 },
    'POST /lessons/l1/submission': ({ body }) => {
      state.submissions = [sent({ answers: answers(body.answers[0].text, [photo]) }), ...state.submissions];
      state.draft = null;
      return data(state.submissions[0], 201);
    },
    'DELETE /submission-files/f1': { status: 204 },
    ...extra,
  });
  const uploads = mockUpload(() => {
    state.draft = { answers: answers('', [photo]) };
    return data(photo, 201);
  });
  return { state, calls, uploads, ...renderApp(path) };
}

test('học sinh trả lời, nộp tệp và nộp một lần; báo đúng mục còn thiếu', async () => {
  const { user, calls, uploads } = student();
  await user.click(await screen.findByRole('button', { name: 'Nộp sản phẩm' }));
  expect(screen.getByText('Em chưa trả lời câu này.')).toBeVisible();
  expect(screen.getByText('Em chưa nộp tệp cho mục này.')).toBeVisible();
  expect(callsTo(calls, 'POST', '/lessons/l1/submission')).toEqual([]);

  await user.type(screen.getByLabelText(/Robot đi được bao xa/), 'Hai mét');
  const files = within(screen.getByRole('group', { name: /Ảnh robot của em/ }));
  await user.upload(files.getByLabelText('Chọn tệp'), new File(['x'], 'robot.jpg'));
  expect(await files.findByRole('link', { name: /robot.jpg/ })).toHaveAttribute('href', '/api/v1/submission-files/f1/content');
  expect(uploads.map(({ path }) => path)).toEqual(['/lessons/l1/submission/items/i2/files']);
  expect(screen.getByLabelText(/Robot đi được bao xa/)).toHaveValue('Hai mét');

  await user.click(screen.getByRole('button', { name: 'Nộp sản phẩm' }));
  expect(await screen.findByText('Chờ đánh giá')).toBeVisible();
  expect(callsTo(calls, 'POST', '/lessons/l1/submission')[0].body).toEqual({ answers: [{ itemId: 'i1', text: 'Hai mét' }] });
  expect(screen.getByRole('button', { name: 'Nộp lại bài khác' })).toBeVisible();
});

test('phần gõ dở tự lưu sau khi ngừng gõ và khi rời trang', async () => {
  const { user, calls, router } = student({ draft: { answers: answers('Hai', []) } });
  const field = await screen.findByLabelText(/Robot đi được bao xa/);
  expect(field).toHaveValue('Hai');
  const drafts = () => callsTo(calls, 'PUT', '/lessons/l1/submission/draft').map(({ body }) => body.answers);
  await user.type(field, ' mét');
  expect(drafts()).toEqual([]);
  expect(await screen.findByText('Đã lưu phần đang làm.', {}, { timeout: 3000 })).toBeVisible();
  expect(drafts()).toEqual([[{ itemId: 'i1', text: 'Hai mét' }]]);
  await user.type(field, '!');
  await act(() => router.navigate('/student/none'));
  await waitFor(() => expect(drafts().at(-1)).toEqual([{ itemId: 'i1', text: 'Hai mét!' }]));
});

test('tệp sai loại bị báo ngay, tệp hợp lệ vẫn được gửi; lỗi từ máy chủ gắn đúng mục', async () => {
  const error = apiError(422, 'SUBMISSION_INCOMPLETE', 'Em còn mục bắt buộc chưa làm.', [{ field: 'i1', message: 'Em chưa trả lời câu này.' }]);
  const { user, uploads } = student({}, { 'POST /lessons/l1/submission': error });
  const files = within(await screen.findByRole('group', { name: /Ảnh robot của em/ }));
  const anyFile = userEvent.setup({ applyAccept: false });
  await anyFile.upload(files.getByLabelText('Chọn tệp'), [new File(['x'], 'a.exe'), new File(['x'], 'robot.jpg')]);
  expect(await files.findByText(/a\.exe: Không hỗ trợ loại tệp này/)).toBeVisible();
  expect(uploads).toHaveLength(1);
  await user.type(screen.getByLabelText(/Robot đi được bao xa/), 'x');
  await user.click(screen.getByRole('button', { name: 'Nộp sản phẩm' }));
  await waitFor(() => expect(screen.getByLabelText(/Robot đi được bao xa/)).toBeInvalid());
});

test('bài cần làm lại: thấy nhận xét, bấm sửa thì bắt đầu từ bài cũ', async () => {
  const world = student({ submissions: [sent(redo)] });
  const { user, state } = world;
  expect(await screen.findByText('Chụp rõ hơn nhé')).toBeVisible();
  state.draft = { answers: answers('Hai mét', [photo]) };
  await user.click(screen.getByRole('button', { name: 'Sửa và nộp lại' }));
  expect(await screen.findByLabelText(/Robot đi được bao xa/)).toHaveValue('Hai mét');
  expect(screen.getByText(/Giáo viên muốn em làm lại/)).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Các lần đã nộp' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Xóa tệp robot.jpg' }));
  await waitFor(() => expect(callsTo(world.calls, 'DELETE', '/submission-files/f1')).toHaveLength(1));
});

test('Admin soạn yêu cầu nộp trong một hộp thoại và lưu một lần', async () => {
  let form = { isEnabled: false, items: [] };
  const calls = mockApi({
    'GET /auth/session': data(USERS.admin),
    'GET /lessons/l1': data({ ...lesson, hasSubmission: false }),
    'GET /lessons/l1/questions': data([]),
    'GET /lessons/l1/students': list([]),
    'GET /lessons/l1/submission-form': () => data(form),
    'PUT /lessons/l1/submission-form': ({ body }) => {
      form = { ...body, items: body.items.map((item, index) => ({ id: `i${index}`, ...item })) };
      return data(form);
    },
  });
  const { user } = renderApp('/admin/lessons/l1');
  expect(await screen.findByText('Bài này không yêu cầu nộp sản phẩm.')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Soạn yêu cầu nộp' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Yêu cầu nộp sản phẩm' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu yêu cầu' }));
  expect(dialog.getByText('Thêm ít nhất một yêu cầu.')).toBeVisible();
  await user.click(dialog.getByRole('button', { name: 'Thêm câu trả lời ngắn' }));
  await user.type(dialog.getByLabelText(/^Câu hỏi/), 'Robot chạy thế nào?');
  await user.click(dialog.getByRole('button', { name: 'Thêm mục nộp tệp' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu yêu cầu' }));
  expect(dialog.getByText('Nhập yêu cầu cho học sinh.')).toBeVisible();
  await user.type(dialog.getByLabelText(/^Học sinh cần nộp gì/), 'Ảnh robot');
  await user.click(dialog.getAllByLabelText('Bắt buộc')[1]);
  await user.click(dialog.getByRole('button', { name: 'Chuyển "Yêu cầu 2" lên' }));
  await user.click(dialog.getByRole('button', { name: 'Hủy' }));
  await user.click(screen.getByRole('button', { name: 'Ở lại' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu yêu cầu' }));
  expect(await screen.findByText('Nộp tệp, không bắt buộc')).toBeVisible();
  expect(callsTo(calls, 'PUT', '/lessons/l1/submission-form').map(({ body }) => body)).toEqual([
    { isEnabled: true, items: [{ type: 'file', prompt: 'Ảnh robot', isRequired: false }, { type: 'text', prompt: 'Robot chạy thế nào?', isRequired: true }] },
  ]);
});

const staff = (id, fullName, extra) => ({
  ...sent(), id, student: { id: `u-${id}`, fullName }, class: { id: 'k1', name: 'T7 sáng' }, course: { id: 'c1', name: 'Robotics' }, lesson: { id: 'l1', title: 'Cảm biến' }, ...extra,
});

test('giáo viên đánh giá lần lượt từng sản phẩm', async () => {
  const items = [staff('s1', 'Bé An'), staff('s2', 'Bé Bình')];
  const review = (index) => ({ body }) => data(Object.assign(items[index], body, { reviewedAt: AT, reviewedBy: USERS.teacher }));
  const calls = mockApi({
    'GET /auth/session': data(USERS.teacher),
    'GET /dashboard': data({ role: 'teacher', classes: [], coursesWithoutClass: [{ id: 'c1', code: 'R', name: 'Robotics' }], pendingEssays: 0, pendingSubmissions: 2 }),
    'GET /calendar': data([]),
    'GET /essays': list([]),
    'GET /submissions': ({ query }) => list(items.filter(({ status }) => (query.get('status') === 'pending') === (status === 'pending'))),
    'PUT /submissions/s1/review': review(0),
    'PUT /submissions/s2/review': review(1),
  });
  const { user } = renderApp('/teacher');
  await user.click(await screen.findByRole('link', { name: /2 sản phẩm chờ đánh giá/ }));
  await user.click(await screen.findByRole('button', { name: 'Xem và đánh giá: Bé An, Cảm biến' }));
  let dialog = within(screen.getByRole('dialog', { name: 'Sản phẩm của Bé An' }));
  expect(dialog.getByText('Hai mét')).toBeVisible();
  expect(dialog.getByRole('img', { name: 'robot.jpg' })).toHaveAttribute('src', '/api/v1/submission-files/f1/content');
  await user.type(dialog.getByLabelText(/^Nhận xét/), 'Chụp lại nhé');
  await user.click(dialog.getByRole('button', { name: 'Cần làm lại' }));
  dialog = within(await screen.findByRole('dialog', { name: 'Sản phẩm của Bé Bình' }));
  expect(dialog.getByLabelText(/^Nhận xét/)).toHaveValue('');
  await user.click(dialog.getByRole('button', { name: 'Đạt' }));
  expect(await screen.findByText('Không còn sản phẩm nào chờ đánh giá')).toBeVisible();
  expect(calls.filter(({ method }) => method === 'PUT').map(({ path, body }) => [path, body])).toEqual([
    ['/submissions/s1/review', { status: 'redo', comment: 'Chụp lại nhé' }],
    ['/submissions/s2/review', { status: 'passed', comment: '' }],
  ]);
});

test('Admin xem sản phẩm của từng học sinh trong kết quả bài học và đánh giá tại chỗ', async () => {
  const item = staff('s1', 'Bé An');
  mockApi({
    'GET /auth/session': data(USERS.admin),
    'GET /lessons/l1': data(lesson),
    'GET /lessons/l1/questions': data([]),
    'GET /lessons/l1/submission-form': data({ isEnabled: true, items: [TEXT] }),
    'GET /lessons/l1/students': () => list([{ student: { id: 'u1', fullName: 'Bé An', username: 'an' }, class: null, isOpen: true, firstViewedAt: AT, completedAt: AT, best: null, attemptCount: 0, submission: { status: item.status, submittedAt: AT } }]),
    'GET /lessons/l1/submissions': () => data([structuredClone(item)]),
    'PUT /submissions/s1/review': ({ body }) => data(Object.assign(item, body, { reviewedAt: AT, reviewedBy: USERS.admin })),
  });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Xem sản phẩm của Bé An' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Sản phẩm của Bé An: Cảm biến' }));
  await user.click(await dialog.findByRole('button', { name: 'Đánh giá bài mới nhất' }));
  await user.click(dialog.getByRole('button', { name: 'Đạt' }));
  expect(await dialog.findByRole('button', { name: 'Sửa đánh giá bài mới nhất' })).toBeVisible();
  expect(await dialog.findByText('Đạt')).toBeVisible();
});
