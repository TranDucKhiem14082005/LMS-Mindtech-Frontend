import { fireEvent, screen, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { data, mockApi, renderApp, USERS } from './render-app.jsx';

const base = { 'GET /auth/session': data(USERS.student) };
const questions = [
  { id: 'q1', type: 'fill_blank', prompt: 'Robot có ___ bánh và ___ mắt.', points: 2, options: [{ id: 'b1', content: '' }, { id: 'b2', content: '' }], matches: [] },
  { id: 'q2', type: 'ordering', prompt: 'Xếp các bước lắp robot.', points: 1, options: [{ id: 'o1', content: 'Chạy thử' }, { id: 'o2', content: 'Lắp khung' }, { id: 'o3', content: 'Gắn pin' }], matches: [] },
  { id: 'q3', type: 'true_false_group', prompt: 'Mỗi ý đúng hay sai?', points: 1, options: [{ id: 's1', content: 'Robot cần pin.' }, { id: 's2', content: 'Robot biết buồn.' }], matches: [] },
  { id: 'q4', type: 'essay', prompt: 'Kể về robot của em.', points: 5, options: [], matches: [] },
];
const quizOf = (...items) => data({ lessonId: 'l1', lessonTitle: 'Động cơ', questions: items });

const answerBase = { explanation: '', hasImage: false, options: [], selectedOptionIds: [], correctOptionIds: [], text: null, acceptedAnswers: [], pairs: [], blanks: [], ordering: [], statements: [], earnedPoints: 0, feedback: null, gradedAt: null };
const essay = { ...answerBase, position: 4, type: 'essay', prompt: 'Kể về robot của em.', points: 5, text: 'Robot của em\nbiết nhảy.', isCorrect: null, earnedPoints: null };
const attempt = {
  id: 't1', lessonId: 'l1', score: 1, maxScore: 9, correctCount: 1, totalCount: 4, pendingCount: 1, submittedAt: '2026-12-01T03:00:00.000Z', lessonCompleted: true,
  answers: [
    { ...answerBase, position: 1, type: 'fill_blank', prompt: questions[0].prompt, points: 2, isCorrect: false, blanks: [{ selected: 'bốn', accepted: ['bốn', '4'], isCorrect: true }, { selected: 'ba', accepted: ['hai', '2'], isCorrect: false }] },
    { ...answerBase, position: 2, type: 'ordering', prompt: questions[1].prompt, points: 1, isCorrect: false, ordering: [{ selected: 'Lắp khung', correct: 'Lắp khung' }, { selected: 'Chạy thử', correct: 'Gắn pin' }, { selected: 'Gắn pin', correct: 'Chạy thử' }] },
    { ...answerBase, position: 3, type: 'true_false_group', prompt: questions[2].prompt, points: 1, isCorrect: true, earnedPoints: 1, statements: [{ content: 'Robot cần pin.', selected: true, correct: true }, { content: 'Robot biết buồn.', selected: false, correct: false }] },
    essay,
  ],
};
const graded = (extra) => ({ ...attempt, pendingCount: 0, answers: [{ ...essay, gradedAt: '2026-12-02T03:00:00.000Z', ...extra }] });
const cardOf = async (text) => (await screen.findByText(text)).closest('li');

test('làm đủ 4 dạng mới rồi nộp đúng dữ liệu', async () => {
  const calls = mockApi({ ...base, 'GET /lessons/l1/quiz': quizOf(...questions), 'POST /lessons/l1/attempts': data(attempt, 201), 'GET /attempts/t1': data(attempt) });
  const { user, router } = renderApp('/student/lessons/l1/quiz');
  const submit = await screen.findByRole('button', { name: 'Nộp bài' });
  expect(screen.queryByText(/___/)).not.toBeInTheDocument();
  expect(screen.getByText('Còn 4 câu chưa trả lời')).toBeInTheDocument();

  await user.type(screen.getByRole('textbox', { name: 'Ô trống 1' }), ' bốn ');
  expect(screen.getByText('Còn 4 câu chưa trả lời')).toBeInTheDocument();
  await user.type(screen.getByRole('textbox', { name: 'Ô trống 2' }), 'hai');
  expect(screen.getByText('Còn 3 câu chưa trả lời')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Chuyển "Chạy thử" xuống' }));
  expect(screen.getByText('Còn 2 câu chưa trả lời')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Chuyển "Chạy thử" xuống' })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Chuyển "Chạy thử" xuống' }));
  expect(screen.getByRole('button', { name: 'Chuyển "Chạy thử" lên' })).toHaveFocus();

  await user.click(within(screen.getByRole('radiogroup', { name: 'Robot cần pin.' })).getByRole('radio', { name: 'Đúng' }));
  expect(screen.getByText('Còn 2 câu chưa trả lời')).toBeInTheDocument();
  await user.click(within(screen.getByRole('radiogroup', { name: 'Robot biết buồn.' })).getByRole('radio', { name: 'Sai' }));
  expect(screen.getByText('Còn 1 câu chưa trả lời')).toBeInTheDocument();

  const box = screen.getByRole('textbox', { name: 'Bài viết của em' });
  await user.type(box, '   ');
  expect(submit).toBeDisabled();
  await user.type(box, 'Robot của em{Enter}biết nhảy.');
  expect(box).toHaveAttribute('maxlength', '5000');
  expect(box).toHaveAccessibleDescription('26/5000 ký tự');
  await user.click(submit);

  expect(await screen.findByText('Em đã hoàn thành bài học này!')).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/student/attempts/t1');
  expect(calls.find(({ method }) => method === 'POST').body).toEqual({
    answers: [
      { questionId: 'q1', blanks: [{ optionId: 'b1', text: 'bốn' }, { optionId: 'b2', text: 'hai' }] },
      { questionId: 'q2', optionIds: ['o2', 'o3', 'o1'] },
      { questionId: 'q3', statements: [{ optionId: 's1', isTrue: true }, { optionId: 's2', isTrue: false }] },
      { questionId: 'q4', text: 'Robot của em\nbiết nhảy.' },
    ],
  });
});

test('Enter trong ô trống không nộp bài', async () => {
  const calls = mockApi({ ...base, 'GET /lessons/l1/quiz': quizOf(questions[0]) });
  const { user } = renderApp('/student/lessons/l1/quiz');
  await user.type(await screen.findByRole('textbox', { name: 'Ô trống 1' }), 'bốn');
  await user.type(screen.getByRole('textbox', { name: 'Ô trống 2' }), 'hai{Enter}');
  expect(screen.getByRole('button', { name: 'Nộp bài' })).toBeEnabled();
  expect(fireEvent.keyDown(screen.getByRole('textbox', { name: 'Ô trống 2' }), { key: 'Enter' })).toBe(false);
  expect(calls.some(({ method }) => method === 'POST')).toBe(false);
});

test('xem lại: chỉ rõ chỗ sai và câu tự luận chờ chấm', async () => {
  mockApi({ ...base, 'GET /attempts/t1': data(attempt) });
  renderApp('/student/attempts/t1');
  expect(await screen.findByText(/điểm tạm tính. Còn 1 câu chờ giáo viên chấm/)).toBeInTheDocument();
  expect(screen.queryByText(/___/)).not.toBeInTheDocument();
  expect(await cardOf('Ô 1: bốn')).toHaveTextContent('Em điền đúng');
  expect(await cardOf('Ô 2: ba')).toHaveTextContent('Đáp án đúng: hai hoặc 2');
  expect(await cardOf('1. Lắp khung')).toHaveTextContent('Em xếp đúng');
  expect(await cardOf('2. Chạy thử')).toHaveTextContent('Đúng ra là: Gắn pin');
  expect(await cardOf('Robot biết buồn.')).toHaveTextContent('Em chọn Sai');
  const review = await cardOf(/Câu 4\. Kể về robot/);
  expect(review).toHaveTextContent('Chờ chấm');
  expect(review).not.toHaveTextContent('Chưa đúng');
});

test.each([
  [3, false],
  [5, true],
])('xem lại câu tự luận đã chấm %i điểm, có nhận xét', async (earnedPoints, isCorrect) => {
  mockApi({ ...base, 'GET /attempts/t1': data(graded({ earnedPoints, isCorrect, feedback: 'Em viết hay lắm.' })) });
  renderApp('/student/attempts/t1');
  const review = await cardOf(/Câu 4\. Kể về robot/);
  expect(review).toHaveTextContent(`${earnedPoints}/5 điểm`);
  expect(review).toHaveTextContent('Nhận xét của giáo viênEm viết hay lắm.');
  expect(screen.queryByText(/Chờ chấm|tạm tính|Chưa đúng/)).not.toBeInTheDocument();
});

const courseProgress = (role, best) => ({
  'GET /auth/session': data(USERS[role]),
  'GET /courses/c1/progress': data({
    course: { id: 'c1', code: 'RBS', name: 'Robotics' }, student: { id: 's1', fullName: 'An' }, class: null,
    summary: { totalLessons: 1, openedLessons: 1, completedLessons: 1, completionPercent: 100 },
    lessons: [{ lessonId: 'l1', title: 'Động cơ', position: 1, isOpen: true, hasQuiz: true, status: 'completed', firstViewedAt: attempt.submittedAt, completedAt: attempt.submittedAt, attemptCount: 1, best }],
  }),
  'GET /lessons/l1/attempts': data([best]),
  'GET /attempts/t1': data(attempt),
});

test('kết quả của em ghi Chờ chấm khi điểm còn tạm tính', async () => {
  mockApi(courseProgress('student', attempt));
  const { router } = renderApp('/student/courses/c1/progress');
  expect(await screen.findByRole('link', { name: /Động cơ/ })).toHaveTextContent('Chờ chấm');
  await router.navigate('/student/courses/c1/progress/l1');
  expect((await screen.findByText('Điểm cao nhất')).nextSibling).toHaveTextContent('1/9Chờ chấm');
});

test('thiếu pendingCount thì coi như đã chấm xong', async () => {
  const { pendingCount: _pendingCount, ...old } = attempt;
  mockApi(courseProgress('student', old));
  renderApp('/student/courses/c1/progress');
  expect(await screen.findByRole('link', { name: /Động cơ/ })).not.toHaveTextContent('Chờ chấm');
});

test('giáo viên thấy lượt chờ chấm và bài viết của học sinh', async () => {
  mockApi(courseProgress('admin', attempt));
  const { user } = renderApp('/admin/courses/c1/students/s1');
  await user.click(await screen.findByRole('button', { name: 'Xem 1 lượt làm bài Động cơ' }));
  const dialog = await screen.findByRole('dialog');
  expect(await within(dialog).findByText('Chờ chấm')).toBeInTheDocument();
  await user.click(within(dialog).getByRole('button', { name: /Xem lượt nộp/ }));
  expect(await within(dialog).findByText('Học sinh viết')).toBeInTheDocument();
});
