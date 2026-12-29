import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { apiError, data, mockApi, renderApp, USERS } from './render-app.jsx';

const ROW_HEIGHT = 80;
const me = { 'GET /auth/session': data(USERS.admin), 'GET /notifications/unread-count': data({ count: 0 }) };
const course = { id: 'c1', code: 'RBS', name: 'Robotics', status: 'active', studentCount: 0, lessonCount: 3, openedLessonCount: 0 };
const lesson = { id: 'l1', courseId: 'c1', courseName: 'Robotics', title: 'Cảm biến', position: 1, isOpen: false, hasQuiz: false, isActive: true, completeOnView: false, content: 'Nội dung bài', practiceGuide: '', assets: [] };
const image = { id: 'a1', type: 'image', name: 'so-do.png', mime: 'image/png', size: 2048, externalUrl: null };
const link = { id: 'a2', type: 'video_link', name: 'Phim', mime: null, size: null, externalUrl: 'https://vimeo.com/76979871' };
const question = {
  id: 'q1',
  type: 'single_choice',
  prompt: 'Robot có gì?',
  points: 2,
  isActive: true,
  options: ['Động cơ', 'Cánh', 'Lá'].map((content, index) => ({ id: `o${index}`, content, isCorrect: index === 0 })),
};

// jsdom không tính bố cục: xếp các dòng của một danh sách chồng lên nhau theo thứ tự.
beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function rect() {
    const row = this.closest('li');
    const top = row ? [...row.parentElement.children].indexOf(row) * ROW_HEIGHT : 0;
    return { x: 0, y: top, top, left: 0, width: 600, height: ROW_HEIGHT, right: 600, bottom: top + ROW_HEIGHT };
  });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(() => vi.restoreAllMocks());

const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 60)));

async function dragDown(handle, steps = 1) {
  handle.focus();
  fireEvent.keyDown(handle, { code: 'Space' });
  await settle();
  for (let step = 0; step < steps; step += 1) {
    fireEvent.keyDown(document, { code: 'ArrowDown' });
    await settle();
  }
  fireEvent.keyDown(document, { code: 'Space' });
  await settle();
}

const sent = (calls, method) => calls.filter((call) => call.method === method);

function lessonsApi(extra) {
  let lessons = ['a', 'b', 'c'].map((id, index) => ({ ...lesson, id, title: `Bài ${id}`, position: index + 1 }));
  return mockApi({
    ...me,
    'GET /courses/c1': data(course),
    'GET /courses/c1/lessons': () => data(lessons),
    'PUT /courses/c1/lessons/order': ({ body }) => {
      lessons = body.lessonIds.map((id, index) => ({ ...lessons.find((item) => item.id === id), position: index + 1 }));
      return data(lessons);
    },
    'DELETE /lessons/b': () => {
      lessons = lessons.filter(({ id }) => id !== 'b');
      return { status: 204 };
    },
    ...extra,
  });
}

function editorApi({ assets = [], questions = [], ...extra } = {}) {
  return mockApi({
    ...me,
    'GET /lessons/l1': () => data({ ...lesson, assets }),
    'GET /lessons/l1/questions': () => data(questions),
    ...extra,
  });
}

test('lộ trình: kéo thả gửi đủ mọi bài và báo đã lưu', async () => {
  const calls = lessonsApi();
  renderApp('/admin/courses/c1');
  await dragDown(await screen.findByRole('button', { name: 'Kéo để sắp xếp "Bài a"' }), 2);
  await waitFor(() => expect(sent(calls, 'PUT').map(({ body }) => body)).toEqual([{ lessonIds: ['b', 'c', 'a'] }]));
  expect(await screen.findByText('Đã lưu thứ tự mới.')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /^Xem: / }).map((button) => button.getAttribute('aria-label'))).toEqual(['Xem: Bài b', 'Xem: Bài c', 'Xem: Bài a']);
});

test('lộ trình: lưu thứ tự lỗi thì báo và trả về như cũ', async () => {
  lessonsApi({ 'PUT /courses/c1/lessons/order': apiError(409, 'CONFLICT', 'Lộ trình vừa thay đổi.') });
  renderApp('/admin/courses/c1');
  await dragDown(await screen.findByRole('button', { name: 'Kéo để sắp xếp "Bài a"' }));
  expect(await screen.findByText('Lộ trình vừa thay đổi.')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /^Xem: / })[0]).toHaveAccessibleName('Xem: Bài a');
});

test('lộ trình: xem bài trong popup rồi sang trang sửa', async () => {
  lessonsApi({ 'GET /lessons/b': data({ ...lesson, id: 'b', title: 'Bài b' }), 'GET /lessons/b/questions': data([]) });
  const { user, router } = renderApp('/admin/courses/c1');
  await user.click(await screen.findByRole('button', { name: 'Xem: Bài b' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Bài b' }));
  expect(await dialog.findByText('Nội dung bài')).toBeInTheDocument();
  await user.click(dialog.getByRole('link', { name: 'Sửa bài học' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/lessons/b'));
});

test('lộ trình: xóa phải xác nhận và có thông báo', async () => {
  const calls = lessonsApi();
  const { user } = renderApp('/admin/courses/c1');
  await user.click(await screen.findByRole('button', { name: 'Xóa: Bài b' }));
  expect(sent(calls, 'DELETE')).toHaveLength(0);
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xóa bài học' }));
  expect(await screen.findByText('Đã xóa bài học.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Xem: Bài b' })).not.toBeInTheDocument());
});

test('lộ trình: bài đã có học sinh xem thì hiện lý do ngay trong hộp', async () => {
  lessonsApi({ 'DELETE /lessons/b': apiError(409, 'IN_USE', 'Bài học đã có học sinh xem.') });
  const { user } = renderApp('/admin/courses/c1');
  await user.click(await screen.findByRole('button', { name: 'Xóa: Bài b' }));
  const dialog = within(screen.getByRole('alertdialog'));
  await user.click(dialog.getByRole('button', { name: 'Xóa bài học' }));
  expect(await dialog.findByText('Bài học đã có học sinh xem.')).toBeInTheDocument();
});

test('trang soạn: xóa bài khi còn thay đổi chưa lưu thì về khóa, không hỏi lại, không tải lại bài', async () => {
  let isDeleted = false;
  const calls = mockApi({
    ...me,
    'GET /lessons/l1': () => (isDeleted ? apiError(404, 'NOT_FOUND', 'Không tìm thấy bài học.') : data(lesson)),
    'GET /lessons/l1/questions': data([]),
    'DELETE /lessons/l1': () => {
      isDeleted = true;
      return { status: 204 };
    },
    'GET /courses/c1': data(course),
    'GET /courses/c1/lessons': data([]),
  });
  const { user, router } = renderApp('/admin/lessons/l1');
  await user.type(await screen.findByLabelText(/^Tên bài học/), ' mới');
  await user.click(screen.getByRole('button', { name: 'Xóa bài học' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xóa bài học' }));
  await waitFor(() => expect(router.state.location.pathname).toBe('/admin/courses/c1'));
  expect(await screen.findByText('Lộ trình chưa có bài học')).toBeInTheDocument();
  expect(screen.getByText('Đã xóa bài học.')).toBeInTheDocument();
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  const deletedAt = calls.findIndex(({ method }) => method === 'DELETE');
  expect(calls.slice(deletedAt + 1).some(({ path }) => path.startsWith('/lessons/l1'))).toBe(false);
});

test('câu hỏi: xem đủ lựa chọn, đáp án đúng ghi bằng chữ, chuyển sang sửa', async () => {
  editorApi({ questions: [question] });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Xem: Robot có gì?' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Xem câu hỏi' }));
  const options = within(dialog.getByRole('list', { name: 'Các lựa chọn' })).getAllByRole('listitem');
  expect(options.map(({ textContent }) => textContent)).toEqual(['Động cơĐáp án đúng', 'Cánh', 'Lá']);
  await user.click(dialog.getByRole('button', { name: 'Sửa câu hỏi' }));
  expect(screen.getByRole('dialog', { name: 'Sửa câu hỏi' })).toBeInTheDocument();
});

test('câu hỏi: kéo thả đổi thứ tự, xóa có thông báo', async () => {
  let questions = [question, { ...question, id: 'q2', prompt: 'Câu hai' }];
  const calls = editorApi({
    'GET /lessons/l1/questions': () => data(questions),
    'PUT /lessons/l1/questions/order': ({ body }) => {
      questions = body.questionIds.map((id) => questions.find((item) => item.id === id));
      return data(questions);
    },
    'DELETE /questions/q2': () => {
      questions = questions.filter(({ id }) => id !== 'q2');
      return { status: 204 };
    },
  });
  const { user } = renderApp('/admin/lessons/l1');
  await dragDown(await screen.findByRole('button', { name: 'Kéo để sắp xếp "Robot có gì?"' }));
  await waitFor(() => expect(sent(calls, 'PUT').map(({ body }) => body)).toEqual([{ questionIds: ['q2', 'q1'] }]));
  await user.click(screen.getByRole('button', { name: 'Xóa: Câu hai' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xóa câu hỏi' }));
  expect(await screen.findByText('Đã xóa câu hỏi.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Xóa: Câu hai' })).not.toBeInTheDocument());
});

test('soạn câu hỏi: kéo lựa chọn thì đáp án đúng đi theo, bỏ lựa chọn khác không đổi đáp án', async () => {
  const calls = editorApi({ questions: [question], 'PATCH /questions/q1': data(question) });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Sửa: Robot có gì?' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Sửa câu hỏi' }));
  await dragDown(dialog.getByRole('button', { name: 'Kéo để sắp xếp "Lựa chọn 1"' }), 2);
  expect(dialog.getByLabelText('Lựa chọn 3')).toHaveValue('Động cơ');
  expect(dialog.getByLabelText('Lựa chọn 3 là đáp án đúng')).toBeChecked();
  await user.click(dialog.getByRole('button', { name: 'Bỏ lựa chọn 1' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() =>
    expect(sent(calls, 'PATCH')[0]?.body.options).toEqual([
      { content: 'Lá', isCorrect: false },
      { content: 'Động cơ', isCorrect: true },
    ]),
  );
  expect(await screen.findByText('Đã lưu câu hỏi.')).toBeInTheDocument();
});

test('soạn câu hỏi đúng/sai: thứ tự cố định', async () => {
  const calls = editorApi({ 'POST /lessons/l1/questions': data(question, 201) });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Thêm câu hỏi' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Thêm câu hỏi' }));
  await user.selectOptions(dialog.getByLabelText('Dạng câu hỏi'), 'true_false');
  expect(dialog.queryByRole('button', { name: /^Kéo để sắp xếp/ })).not.toBeInTheDocument();
  await user.type(dialog.getByLabelText(/^Câu hỏi/), 'Robot biết bay?');
  await user.click(dialog.getByLabelText('Lựa chọn 2 là đáp án đúng'));
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() =>
    expect(sent(calls, 'POST')[0]?.body.options).toEqual([
      { content: 'Đúng', isCorrect: false },
      { content: 'Sai', isCorrect: true },
    ]),
  );
});

test('tệp: kéo thả và nút lên xuống đều lưu thứ tự', async () => {
  let assets = [image, link];
  const calls = editorApi({
    'GET /lessons/l1': () => data({ ...lesson, assets }),
    'PUT /lessons/l1/assets/order': ({ body }) => {
      assets = body.assetIds.map((id) => assets.find((item) => item.id === id));
      return { status: 204 };
    },
  });
  const { user } = renderApp('/admin/lessons/l1');
  await dragDown(await screen.findByRole('button', { name: 'Kéo để sắp xếp "so-do.png"' }));
  await waitFor(() => expect(sent(calls, 'PUT').map(({ body }) => body)).toEqual([{ assetIds: ['a2', 'a1'] }]));
  await user.click(screen.getByRole('button', { name: 'Chuyển "so-do.png" lên' }));
  await waitFor(() => expect(sent(calls, 'PUT')[1]?.body).toEqual({ assetIds: ['a1', 'a2'] }));
  expect(screen.getByLabelText(/^Tên bài học/)).toHaveValue('Cảm biến');
});

test('tệp: xem trước, sửa tên, sửa link và xóa đều qua popup', async () => {
  const calls = editorApi({ assets: [image, link], 'PATCH /assets/a1': data(image), 'PATCH /assets/a2': data(link), 'DELETE /assets/a1': { status: 204 } });
  const { user } = renderApp('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Xem so-do.png' }));
  let dialog = within(screen.getByRole('dialog', { name: 'Xem trước' }));
  expect(dialog.getByRole('img', { name: 'so-do.png' })).toHaveAttribute('src', '/api/v1/assets/a1/content');
  await user.click(dialog.getByRole('button', { name: 'Đóng' }));

  await user.click(screen.getByRole('button', { name: 'Sửa so-do.png' }));
  dialog = within(screen.getByRole('dialog', { name: 'Sửa tên tệp' }));
  expect(dialog.queryByLabelText(/^Link video/)).not.toBeInTheDocument();
  await user.clear(dialog.getByLabelText(/^Tên tệp/));
  await user.type(dialog.getByLabelText(/^Tên tệp/), 'Sơ đồ');
  await user.click(dialog.getByRole('button', { name: 'Lưu' }));
  expect(await screen.findByText('Đã lưu thay đổi.')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  await user.click(screen.getByRole('button', { name: 'Sửa Phim' }));
  dialog = within(screen.getByRole('dialog', { name: 'Sửa link video' }));
  await user.clear(dialog.getByLabelText(/^Link video/));
  await user.type(dialog.getByLabelText(/^Link video/), 'http://vimeo.com/1');
  await user.click(dialog.getByRole('button', { name: 'Lưu' }));
  expect(dialog.getByText('Nhập link bắt đầu bằng https://')).toBeInTheDocument();
  await user.clear(dialog.getByLabelText(/^Link video/));
  await user.type(dialog.getByLabelText(/^Link video/), 'https://vimeo.com/1');
  await user.click(dialog.getByRole('button', { name: 'Lưu' }));
  await waitFor(() => expect(sent(calls, 'PATCH').map(({ body }) => body)).toEqual([{ name: 'Sơ đồ' }, { name: 'Phim', externalUrl: 'https://vimeo.com/1' }]));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  await user.click(screen.getByRole('button', { name: 'Xóa so-do.png' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xóa tệp' }));
  expect(await screen.findByText('Đã xóa tệp.')).toBeInTheDocument();
});
