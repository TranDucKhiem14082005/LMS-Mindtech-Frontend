import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { questionProblems } from '../src/features/questions/question-rules.js';
import { QUESTION_TYPES } from '../src/utils/labels.js';
import { apiError, data, mockApi, mockUpload, renderApp, USERS } from './render-app.jsx';

const lesson = { id: 'l1', courseId: 'c1', courseName: 'Robotics', title: 'Cảm biến', position: 1, isOpen: false, hasQuiz: true, isActive: true, completeOnView: false, quizQuestionCount: null, canManageQuestions: true, content: 'Nội dung', practiceGuide: '', assets: [], slideDecks: [], classes: [] };
const option = (id, content, isCorrect, matchContent = null) => ({ id, content, isCorrect, matchContent, position: 1 });
const matching = {
  id: 'q3', lessonId: 'l1', type: 'matching', prompt: 'Ghép bộ phận', explanation: 'Động cơ tạo chuyển động.', hasImage: true, points: 3, position: 1, isActive: true,
  options: [option('a', 'Động cơ', true, 'Quay'), option('b', 'Pin', true, 'Cấp điện')],
};
const sent = (calls, method) => calls.filter((call) => call.method === method);

function editor(role, { questions = [], lesson: part, ...extra } = {}) {
  const calls = mockApi({
    'GET /auth/session': data(USERS[role]),
    'GET /lessons/l1': () => data({ ...lesson, ...part }),
    'GET /lessons/l1/questions': () => data(questions),
    ...extra,
  });
  return { calls, ...renderApp(`/${role}/lessons/l1`) };
}

async function openForm(user, type) {
  await user.click(await screen.findByRole('button', { name: 'Thêm câu hỏi' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Thêm câu hỏi' }));
  await user.click(dialog.getByRole('radio', { name: QUESTION_TYPES[type] }));
  await user.type(dialog.getByLabelText(/^Câu hỏi/), 'Hỏi gì?');
  return dialog;
}

test('soạn câu nhiều đáp án: cần ít nhất hai đáp án đúng, gửi kèm giải thích', async () => {
  const { user, calls } = editor('admin', { 'POST /lessons/l1/questions': data(matching, 201) });
  const dialog = await openForm(user, 'multiple_choice');
  await user.type(dialog.getByLabelText('Lựa chọn 1'), 'Pin');
  await user.type(dialog.getByLabelText('Lựa chọn 2'), 'Dây');
  await user.click(dialog.getByRole('checkbox', { name: 'Lựa chọn 1 là đáp án đúng' }));
  await user.type(dialog.getByLabelText('Giải thích đáp án'), ' Vì cần điện. ');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  expect(dialog.getByText('Chọn ít nhất hai đáp án đúng.')).toBeInTheDocument();
  expect(sent(calls, 'POST')).toHaveLength(0);

  await user.click(dialog.getByRole('checkbox', { name: 'Lựa chọn 2 là đáp án đúng' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() =>
    expect(sent(calls, 'POST')[0]?.body).toEqual({
      type: 'multiple_choice', prompt: 'Hỏi gì?', points: 1, explanation: 'Vì cần điện.', isActive: true,
      options: [{ content: 'Pin', isCorrect: true }, { content: 'Dây', isCorrect: true }],
    }),
  );
});

test('soạn câu trả lời ngắn và câu ghép nối đúng dạng hợp đồng', async () => {
  const { user, calls } = editor('admin', { 'POST /lessons/l1/questions': data(matching, 201) });
  let dialog = await openForm(user, 'short_answer');
  await user.type(dialog.getByLabelText('Đáp án 1'), 'mô tơ');
  await user.click(dialog.getByRole('button', { name: 'Thêm đáp án' }));
  await user.type(dialog.getByLabelText('Đáp án 2'), 'động cơ');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() => expect(sent(calls, 'POST')[0]?.body.options).toEqual([{ content: 'mô tơ', isCorrect: true }, { content: 'động cơ', isCorrect: true }]));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  dialog = await openForm(user, 'matching');
  await user.type(dialog.getByLabelText('Vế trái 1'), 'Pin');
  await user.type(dialog.getByLabelText('Vế phải 1'), 'Cấp điện');
  await user.type(dialog.getByLabelText('Vế trái 2'), 'Bánh xe');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  expect(dialog.getByText('Nhập đủ hai vế của mọi cặp.')).toBeInTheDocument();
  await user.type(dialog.getByLabelText('Vế phải 2'), 'Lăn');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() => expect(sent(calls, 'POST')[1]?.body.options).toEqual([{ content: 'Pin', matchContent: 'Cấp điện' }, { content: 'Bánh xe', matchContent: 'Lăn' }]));
});

test('điền vào chỗ trống: bôi đen từ thành ô trống, ô đồng bộ theo đề, nhiều đáp án', async () => {
  const { user, calls } = editor('admin', { 'POST /lessons/l1/questions': data(matching, 201) });
  const dialog = await openForm(user, 'fill_blank');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  expect(dialog.getByText('Chèn ít nhất một ô trống vào câu hỏi.')).toBeInTheDocument();

  const prompt = dialog.getByLabelText(/^Câu hỏi/);
  await user.clear(prompt);
  await user.type(prompt, 'Xe có bốn bánh và chạy bằng pin');
  prompt.setSelectionRange(6, 9);
  await user.click(dialog.getByRole('button', { name: 'Chèn ô trống' }));
  expect(prompt).toHaveValue('Xe có ___ bánh và chạy bằng pin');
  expect(dialog.getByLabelText('Ô trống 1')).toHaveValue('bốn');
  prompt.setSelectionRange(28, 31);
  await user.click(dialog.getByRole('button', { name: 'Chèn ô trống' }));
  expect(dialog.getByLabelText('Ô trống 2')).toHaveValue('pin');
  expect(dialog.getByRole('group', { name: 'Xem trước câu hỏi' })).toHaveTextContent('Xe có ô trống 1 bánh và chạy bằng ô trống 2');

  await user.type(prompt, '{Backspace}', { initialSelectionStart: 6, initialSelectionEnd: 9 });
  expect(dialog.getByLabelText('Ô trống 1')).toHaveValue('pin');
  expect(dialog.queryByLabelText('Ô trống 2')).not.toBeInTheDocument();
  await user.type(dialog.getByLabelText('Ô trống 1'), ' | ắc quy |');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() => expect(sent(calls, 'POST')[0]?.body).toMatchObject({ type: 'fill_blank', prompt: 'Xe có  bánh và chạy bằng ___', options: [{ content: 'pin|ắc quy' }] }));
});

test('sắp xếp thứ tự: tối thiểu 3 mục, không trùng, gửi theo thứ tự đúng', async () => {
  const { user, calls } = editor('admin', { 'POST /lessons/l1/questions': data(matching, 201) });
  const dialog = await openForm(user, 'ordering');
  expect(dialog.getByRole('button', { name: 'Bỏ mục 1' })).toBeDisabled();
  for (const [index, text] of ['Lắp', 'Nạp', 'Lắp'].entries()) await user.type(dialog.getByLabelText(`Mục ${index + 1}`), text);
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  expect(dialog.getByText('Các mục không được trùng nhau.')).toBeInTheDocument();
  await user.type(dialog.getByLabelText('Mục 3'), ' pin');
  await user.click(dialog.getByRole('button', { name: 'Chuyển "Mục 3" lên' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() => expect(sent(calls, 'POST')[0]?.body.options).toEqual([{ content: 'Lắp' }, { content: 'Lắp pin' }, { content: 'Nạp' }]));
});

test('đúng/sai nhiều ý: phải chọn cho từng ý', async () => {
  const { user, calls } = editor('admin', { 'POST /lessons/l1/questions': data(matching, 201) });
  const dialog = await openForm(user, 'true_false_group');
  await user.type(dialog.getByLabelText('Ý 1'), 'Pin cấp điện');
  await user.type(dialog.getByLabelText('Ý 2'), 'Lá cây phát sáng');
  await user.click(dialog.getByRole('radio', { name: 'Ý 1: Đúng' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  expect(dialog.getByText('Chọn Đúng hoặc Sai cho mọi ý.')).toBeInTheDocument();
  await user.click(dialog.getByRole('radio', { name: 'Ý 2: Sai' }));
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() => expect(sent(calls, 'POST')[0]?.body.options).toEqual([{ content: 'Pin cấp điện', isCorrect: true }, { content: 'Lá cây phát sáng', isCorrect: false }]));
});

test('tự luận: không có đáp án, có gợi ý đáp án, danh sách ghi chấm tay', async () => {
  const essay = { ...matching, type: 'essay', prompt: 'Kể về robot', options: [] };
  const { user, calls } = editor('admin', { questions: [essay, { ...matching, id: 'q4', isActive: false }], 'POST /lessons/l1/questions': data(essay, 201) });
  expect(await screen.findByText('1/2 câu đang dùng, tổng 3 điểm.')).toBeInTheDocument();
  expect(screen.getByText('Chấm tay ở trang "Chấm bài"')).toBeInTheDocument();
  const dialog = await openForm(user, 'essay');
  expect(dialog.getByText(/không có đáp án sẵn/)).toBeInTheDocument();
  await user.type(dialog.getByLabelText('Gợi ý đáp án'), 'Nêu hai ý');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() => expect(sent(calls, 'POST')[0]?.body).toMatchObject({ type: 'essay', explanation: 'Nêu hai ý', options: [] }));
});

test('sửa câu: đổi dạng vẫn giữ đề bài và nội dung đã nhập', async () => {
  const question = { ...matching, type: 'multiple_choice', prompt: 'Robot có gì?', options: [option('a', 'Pin', true), option('b', 'Lá', false), option('c', 'Dây', true)] };
  const { user, calls } = editor('admin', { questions: [question], 'PATCH /questions/q3': data(question) });
  await user.click(await screen.findByRole('button', { name: 'Sửa: Robot có gì?' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Sửa câu hỏi' }));
  await user.click(dialog.getByRole('button', { name: 'Đổi dạng' }));
  expect(dialog.getByRole('radio', { name: 'Trắc nghiệm nhiều đáp án' })).toHaveFocus();
  await user.click(dialog.getByRole('radio', { name: 'Tự luận' }));
  await user.click(dialog.getByRole('radio', { name: 'Trắc nghiệm một đáp án' }));
  expect(dialog.getByLabelText('Câu hỏi (bắt buộc)')).toHaveValue('Robot có gì?');
  await user.click(dialog.getByRole('button', { name: 'Lưu câu hỏi' }));
  await waitFor(() =>
    expect(sent(calls, 'PATCH')[0]?.body).toMatchObject({
      type: 'single_choice', points: 3, explanation: 'Động cơ tạo chuyển động.',
      options: [{ content: 'Pin', isCorrect: true }, { content: 'Lá', isCorrect: false }, { content: 'Dây', isCorrect: false }],
    }),
  );
});

test('quy tắc câu ghép nối: mỗi vế không được trùng', () => {
  const check = (options) => questionProblems({ type: 'matching', prompt: 'Hỏi', points: '1', options }).options;
  const pair = (content, matchContent) => ({ content, matchContent });
  expect(check([pair('A', '1'), pair('B', '2')])).toBeFalsy();
  expect(check([pair('A', '1'), pair('A', '2')])).toBeTruthy();
  expect(check([pair('A', '1'), pair('B', '1')])).toBeTruthy();
});

test('ảnh câu hỏi: lưu câu mới rồi thêm ảnh, thay ảnh, xóa có xác nhận', async () => {
  let questions = [];
  const uploads = mockUpload(() => {
    questions = [{ ...matching, hasImage: true }];
    return data(questions[0]);
  });
  const { user, container } = editor('admin', {
    'GET /lessons/l1/questions': () => data(questions),
    'POST /lessons/l1/questions': () => {
      questions = [{ ...matching, hasImage: false }];
      return data(questions[0], 201);
    },
    'DELETE /questions/q3/image': () => {
      questions = [{ ...matching, hasImage: false }];
      return { status: 204 };
    },
  });
  const form = await openForm(user, 'short_answer');
  await user.type(form.getByLabelText('Đáp án 1'), 'pin');
  await user.click(form.getByRole('button', { name: 'Lưu và thêm ảnh' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Ảnh câu hỏi' }));
  expect(dialog.queryByRole('img')).not.toBeInTheDocument();
  await user.upload(dialog.getByLabelText('Tải ảnh lên'), new File(['x'], 'so-do.png', { type: 'image/png' }));
  expect(await screen.findByText('Đã lưu ảnh câu hỏi.')).toBeInTheDocument();
  expect(uploads).toMatchObject([{ method: 'PUT', path: '/questions/q3/image' }]);
  const image = await dialog.findByRole('img', { name: 'Hình minh họa câu hỏi' });
  expect(image.getAttribute('src')).toMatch(/^\/api\/v1\/questions\/q3\/image\?v=\d+$/);
  expect(dialog.getByLabelText('Thay ảnh')).toBeInTheDocument();

  await user.click(dialog.getByRole('button', { name: 'Xóa ảnh' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Xóa ảnh' }));
  expect(await screen.findByText('Đã xóa ảnh câu hỏi.')).toBeInTheDocument();
  await waitFor(() => expect(container.querySelector('dialog img')).toBeNull());
});

test('giáo viên được cấp quyền thì soạn câu hỏi trong trang bài học', async () => {
  const { user } = editor('teacher', { questions: [matching] });
  expect(await screen.findByText('Đáp án đúng: Động cơ - Quay; Pin - Cấp điện')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Thao tác: Ghép bộ phận' }));
  await user.click(screen.getByRole('menuitem', { name: 'Xem câu hỏi' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Xem câu hỏi' }));
  expect(dialog.getByText('Động cơ tạo chuyển động.')).toBeInTheDocument();
  expect(within(dialog.getByRole('list', { name: 'Các cặp ghép đúng' })).getAllByRole('listitem')).toHaveLength(2);
});

test('giáo viên không có quyền thì không thấy và không gọi API câu hỏi', async () => {
  const { calls } = editor('teacher', { lesson: { canManageQuestions: false } });
  await screen.findByText('Nội dung');
  expect(screen.queryByText('Câu hỏi ôn tập')).not.toBeInTheDocument();
  expect(calls.some(({ path }) => path.endsWith('/questions'))).toBe(false);
});

test('số câu mỗi lượt: gửi số, để trống gửi null, sai thì báo', async () => {
  let current = lesson;
  const { user, calls } = editor('admin', {
    questions: Array.from({ length: 6 }, (_item, index) => ({ ...matching, id: `m${index}` })),
    'GET /lessons/l1': () => data(current),
    'PATCH /lessons/l1': ({ body }) => {
      current = { ...current, ...body };
      return data(current);
    },
  });
  const field = await screen.findByLabelText('Số câu mỗi lượt');
  await waitFor(() => expect(field).toHaveAccessibleDescription(/ngẫu nhiên/));
  await user.type(field, '0');
  await user.click(screen.getByRole('button', { name: 'Lưu bài học' }));
  expect(field).toHaveAccessibleDescription(/Nhập số nguyên từ 1 đến 1000/);
  await user.clear(field);
  await user.type(field, '5');
  await user.click(screen.getByRole('button', { name: 'Lưu bài học' }));
  expect(await screen.findByText('Mỗi lượt làm lấy ngẫu nhiên 5 câu trong các câu đang dùng.')).toBeInTheDocument();
  await user.clear(field);
  await user.click(screen.getByRole('button', { name: 'Lưu bài học' }));
  await waitFor(() => expect(sent(calls, 'PATCH').map(({ body }) => body)).toEqual([{ quizQuestionCount: 5 }, { quizQuestionCount: null }]));
});

const quiz = {
  lessonId: 'l1', lessonTitle: 'Cảm biến',
  questions: [
    { id: 'q1', type: 'multiple_choice', prompt: 'Robot cần gì?', points: 1, hasImage: true, options: [{ id: 'a', content: 'Pin' }, { id: 'b', content: 'Dây' }, { id: 'c', content: 'Lá' }], matches: [] },
    { id: 'q2', type: 'short_answer', prompt: 'Bộ phận quay?', points: 1, hasImage: false, options: [], matches: [] },
    { id: 'q3', type: 'matching', prompt: 'Ghép', points: 1, hasImage: false, options: [{ id: 'x', content: 'Động cơ' }, { id: 'y', content: 'Pin' }], matches: [{ id: 'm1', content: 'Cấp điện' }, { id: 'm2', content: 'Quay' }] },
  ],
};
const empty = { options: [], selectedOptionIds: [], correctOptionIds: [], text: null, acceptedAnswers: [], pairs: [], explanation: '', hasImage: false, points: 1 };
const attempt = {
  id: 't1', lessonId: 'l1', score: 0, maxScore: 3, correctCount: 0, totalCount: 3, submittedAt: '2026-12-01T03:00:00.000Z', lessonCompleted: true,
  answers: [
    { ...empty, position: 1, type: 'multiple_choice', prompt: 'Robot cần gì?', hasImage: true, isCorrect: false, options: quiz.questions[0].options, selectedOptionIds: ['a', 'c'], correctOptionIds: ['a', 'b'], explanation: 'Pin và dây tạo mạch điện.' },
    { ...empty, position: 2, type: 'short_answer', prompt: 'Bộ phận quay?', isCorrect: false, text: 'cánh', acceptedAnswers: ['mô tơ', 'động cơ'] },
    { ...empty, position: 3, type: 'matching', prompt: 'Ghép', isCorrect: false, pairs: [{ content: 'Động cơ', selected: 'Cấp điện', correct: 'Quay' }, { content: 'Pin', selected: 'Quay', correct: 'Cấp điện' }] },
  ],
};

test('làm ba dạng câu mới, xem kết quả có giải thích, làm lại thì tải đề mới', async () => {
  const calls = mockApi({ 'GET /auth/session': data(USERS.student), 'GET /lessons/l1/quiz': data(quiz), 'POST /lessons/l1/attempts': data(attempt, 201), 'GET /attempts/t1': data(attempt) });
  const { user } = renderApp('/student/lessons/l1/quiz');
  const submit = await screen.findByRole('button', { name: 'Nộp bài' });
  expect(screen.getByText('Chọn tất cả đáp án đúng.')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Hình minh họa câu 1' })).toHaveAttribute('src', '/api/v1/questions/q1/image');

  await user.click(screen.getByRole('checkbox', { name: 'Pin' }));
  await user.click(screen.getByRole('checkbox', { name: 'Lá' }));
  await user.type(screen.getByLabelText('Câu trả lời của em'), ' cánh {Enter}');
  await user.selectOptions(screen.getByLabelText('Động cơ'), 'Cấp điện');
  expect(screen.getByText('Còn 1 câu chưa trả lời')).toBeInTheDocument();
  expect(submit).toBeDisabled();
  expect(within(screen.getByLabelText('Pin', { selector: 'select' })).getByRole('option', { name: 'Cấp điện' })).toBeDisabled();
  await user.selectOptions(screen.getByLabelText('Pin', { selector: 'select' }), 'Quay');
  await user.click(submit);

  expect(await screen.findByText('Pin và dây tạo mạch điện.')).toBeInTheDocument();
  expect(sent(calls, 'POST')[0].body).toEqual({
    answers: [
      { questionId: 'q1', optionIds: ['a', 'c'] },
      { questionId: 'q2', text: 'cánh' },
      { questionId: 'q3', pairs: [{ optionId: 'x', matchId: 'm1' }, { optionId: 'y', matchId: 'm2' }] },
    ],
  });
  expect(screen.getByRole('img', { name: 'Hình minh họa câu 1' })).toHaveAttribute('src', '/api/v1/attempts/t1/answers/1/image');
  expect(screen.getByText('Em chọn - Đáp án đúng')).toBeInTheDocument();
  expect(screen.getByText('mô tơ; động cơ')).toBeInTheDocument();
  expect(screen.getByText('Em ghép - Đáp án đúng: Quay')).toBeInTheDocument();

  const quizCalls = () => calls.filter(({ path }) => path === '/lessons/l1/quiz').length;
  expect(quizCalls()).toBe(1);
  await user.click(screen.getByRole('link', { name: 'Làm lại' }));
  await waitFor(() => expect(quizCalls()).toBe(2));
  expect(await screen.findByRole('checkbox', { name: 'Pin' })).not.toBeChecked();
});

test('ảnh sai loại thì báo ngay, lỗi tải lên hiện trong hộp', async () => {
  const uploads = mockUpload(() => apiError(415, 'UNSUPPORTED_FILE', 'Tệp không phải ảnh.'));
  const { user } = editor('admin', { questions: [matching] });
  await user.click(await screen.findByRole('button', { name: 'Thao tác: Ghép bộ phận' }));
  await user.click(screen.getByRole('menuitem', { name: 'Ảnh câu hỏi' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Ảnh câu hỏi' }));
  await user.upload(dialog.getByLabelText('Thay ảnh'), new File(['x'], 'gia.png', { type: 'image/png' }));
  expect(await dialog.findByText('Tệp không phải ảnh.')).toBeInTheDocument();
  expect(uploads).toHaveLength(1);
});
