import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, mockApi, renderApp, USERS } from './render-app.jsx';

const course = { id: 'c1', code: 'RBS', name: 'Robotics Beta Set', class: { name: 'Lớp 1', status: 'active', teachers: ['Cô Hoa'] }, progress: { totalLessons: 3, openedLessons: 2, completedLessons: 1, completionPercent: 33 } };
const lesson = (id, position, status) => ({ id, courseId: 'c1', title: `Bài học ${id}`, position, status, isOpen: status !== 'locked', hasQuiz: true });
const quiz = {
  lessonId: 'l1',
  lessonTitle: 'Động cơ',
  questions: [
    { id: 'q1', type: 'single_choice', prompt: 'Bộ phận nào quay?', points: 2, options: [{ id: 'a', content: 'Động cơ' }, { id: 'b', content: 'Vỏ' }] },
    { id: 'q2', type: 'true_false', prompt: 'Robot cần pin.', points: 1, options: [{ id: 'c', content: 'Đúng' }, { id: 'd', content: 'Sai' }] },
  ],
};
const attempt = {
  id: 't1', lessonId: 'l1', score: 2, maxScore: 3, correctCount: 1, totalCount: 2, submittedAt: '2026-12-01T03:00:00.000Z', lessonCompleted: true,
  answers: quiz.questions.map((question, index) => ({ ...question, position: index + 1, explanation: '', hasImage: false, selectedOptionIds: [question.options[index].id], correctOptionIds: [question.options[0].id], text: null, acceptedAnswers: [], pairs: [], isCorrect: index === 0 })),
};
const base = { 'GET /auth/session': data(USERS.student) };

test('lộ trình: bài chưa mở có chữ và không bấm được, hai trạng thái kia là link', async () => {
  mockApi({ ...base, 'GET /courses/c1': data(course), 'GET /courses/c1/lessons': data([lesson('l1', 1, 'completed'), lesson('l2', 2, 'open'), lesson('l3', 3, 'locked')]) });
  renderApp('/student/courses/c1');
  const items = within((await screen.findByText('Bài học l1')).closest('ol')).getAllByRole('listitem');
  expect(items.map((item) => item.textContent)).toEqual([expect.stringContaining('Đã xong'), expect.stringContaining('Vào học'), expect.stringContaining('Chưa mở')]);
  expect(within(items[0]).getByRole('link')).toHaveAttribute('href', '/student/lessons/l1');
  expect(within(items[1]).getByRole('link')).toHaveAttribute('href', '/student/lessons/l2');
  expect(within(items[2]).queryByRole('link')).not.toBeInTheDocument();
  expect(within(items[2]).queryByRole('button')).not.toBeInTheDocument();
});

const noClass = { ...course, class: null, progress: { totalLessons: 1, openedLessons: 0, completedLessons: 0, completionPercent: 0 } };

test('trang khóa hiện lớp và giáo viên của học sinh', async () => {
  mockApi({ ...base, 'GET /courses/c1': data(course), 'GET /courses/c1/lessons': data([]) });
  renderApp('/student/courses/c1');
  expect(await screen.findByText('Lớp 1')).toBeInTheDocument();
  expect(screen.getByText('Giáo viên: Cô Hoa')).toBeInTheDocument();
  expect(screen.queryByText(/chờ trung tâm xếp lớp/)).not.toBeInTheDocument();
});

test('chưa xếp lớp: vẫn thấy lộ trình, bài khóa và có lời nhắc dễ hiểu', async () => {
  mockApi({ ...base, 'GET /courses/c1': data(noClass), 'GET /courses/c1/lessons': data([lesson('l1', 1, 'locked')]), 'GET /dashboard': data({ role: 'student', courses: [{ ...noClass, openLessons: [], lockedLessonCount: 1 }], recentAttempts: [] }) });
  const { router } = renderApp('/student/courses/c1');
  expect(await screen.findByText(/^Em chờ trung tâm xếp lớp nhé/)).toBeInTheDocument();
  expect((await screen.findByText('Bài học l1')).closest('li')).toHaveTextContent('Chưa mở');

  await router.navigate('/student');
  expect(await screen.findByText('Em chờ trung tâm xếp lớp nhé.')).toBeInTheDocument();
  expect(screen.queryByText(/Giáo viên sẽ mở bài/)).not.toBeInTheDocument();
});

test('lớp đã kết thúc: báo vẫn xem lại được bài đã mở', async () => {
  mockApi({ ...base, 'GET /courses/c1': data({ ...course, class: { ...course.class, status: 'finished' } }), 'GET /courses/c1/lessons': data([lesson('l1', 1, 'completed')]) });
  renderApp('/student/courses/c1');
  expect(await screen.findByText('Lớp đã kết thúc. Em vẫn xem lại được các bài đã mở.')).toBeInTheDocument();
  expect((await screen.findByText('Bài học l1')).closest('a')).toHaveAttribute('href', '/student/lessons/l1');
});

test('nhập thẳng URL bài chưa mở thì báo chưa mở', async () => {
  mockApi({ ...base, 'GET /lessons/l3': apiError(403, 'LESSON_NOT_OPEN', 'Bài học chưa được mở.') });
  renderApp('/student/lessons/l3');
  expect(await screen.findByText('Bài học này chưa mở')).toBeInTheDocument();
});

test('chỉ nộp được khi trả lời đủ, nộp xong xem kết quả', async () => {
  const calls = mockApi({ ...base, 'GET /lessons/l1/quiz': data(quiz), 'POST /lessons/l1/attempts': data(attempt, 201), 'GET /attempts/t1': data(attempt) });
  const { user, router } = renderApp('/student/lessons/l1/quiz');
  const submit = await screen.findByRole('button', { name: 'Nộp bài' });
  expect(submit).toBeDisabled();
  expect(screen.getByText('Còn 2 câu chưa trả lời')).toBeInTheDocument();

  await user.click(screen.getByText('Động cơ', { selector: 'label span' }));
  expect(screen.getByText('Còn 1 câu chưa trả lời')).toBeInTheDocument();
  expect(submit).toBeDisabled();

  await user.click(screen.getByRole('radio', { name: 'Sai' }));
  expect(submit).toBeEnabled();
  await user.click(submit);

  expect(await screen.findByText('Em đã hoàn thành bài học này!')).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/student/attempts/t1');
  expect(calls.find(({ method }) => method === 'POST').body).toEqual({ answers: [{ questionId: 'q1', optionId: 'a' }, { questionId: 'q2', optionId: 'd' }] });
  expect(screen.getByText('Đúng 1/2 câu')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Làm lại' })).toBeInTheDocument();
});

test('chưa xem bài mà nộp thì dẫn về bài học, giữ nguyên đáp án', async () => {
  mockApi({ ...base, 'GET /lessons/l1/quiz': data(quiz), 'POST /lessons/l1/attempts': apiError(409, 'LESSON_NOT_VIEWED', 'Em cần xem bài học trước.') });
  const { user } = renderApp('/student/lessons/l1/quiz');
  await user.click(await screen.findByRole('radio', { name: 'Động cơ' }));
  await user.click(screen.getByRole('radio', { name: 'Đúng' }));
  await user.click(screen.getByRole('button', { name: 'Nộp bài' }));
  expect(await screen.findByRole('link', { name: 'Xem bài học' })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: 'Động cơ' })).toBeChecked();
});

test('câu hỏi bị đổi giữa chừng thì báo rõ và cho tải lại đề', async () => {
  let current = quiz;
  mockApi({ ...base, 'GET /lessons/l1/quiz': () => data(current), 'POST /lessons/l1/attempts': apiError(422, 'QUIZ_INCOMPLETE', 'Thiếu câu trả lời.') });
  const { user } = renderApp('/student/lessons/l1/quiz');
  await user.click(await screen.findByRole('radio', { name: 'Động cơ' }));
  await user.click(screen.getByRole('radio', { name: 'Đúng' }));
  await user.click(screen.getByRole('button', { name: 'Nộp bài' }));
  current = { ...quiz, questions: [{ ...quiz.questions[0], options: [{ id: 'x', content: 'Động cơ mới' }, { id: 'y', content: 'Vỏ' }] }] };
  await user.click(await screen.findByRole('button', { name: 'Tải lại câu hỏi' }));
  expect(await screen.findByRole('radio', { name: 'Động cơ mới' })).not.toBeChecked();
  expect(screen.queryByText(/Câu hỏi vừa được cập nhật/)).not.toBeInTheDocument();
});

test('tiến trình dùng phần trăm của API, không tự làm tròn lên 100', async () => {
  mockApi({ ...base, 'GET /courses/c1': data({ ...course, progress: { totalLessons: 300, openedLessons: 300, completedLessons: 299, completionPercent: 99 } }), 'GET /courses/c1/lessons': data([]) });
  renderApp('/student/courses/c1');
  expect(await screen.findByText('299/300 bài (99%)')).toBeInTheDocument();
});

test('rời trang khi đang làm bài thì hỏi lại', async () => {
  mockApi({ ...base, 'GET /lessons/l1/quiz': data(quiz) });
  const { user, router } = renderApp('/student/lessons/l1/quiz');
  await user.click(await screen.findByRole('radio', { name: 'Động cơ' }));
  await user.click(screen.getByRole('link', { name: 'Trang chủ' }));
  await user.click(await screen.findByRole('button', { name: 'Ở lại' }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(router.state.location.pathname).toBe('/student/lessons/l1/quiz');
});

const progressOf = (lessons) => data({ course: { id: 'c1', code: 'RBS', name: 'Robotics Beta Set' }, student: { id: 's1', fullName: 'An' }, class: null, summary: course.progress, lessons });
const doneLesson = { lessonId: 'l1', title: 'Động cơ', position: 1, isOpen: true, hasQuiz: true, status: 'completed', firstViewedAt: '2026-12-01T02:00:00.000Z', completedAt: '2026-12-01T03:00:00.000Z', attemptCount: 1, best: attempt };

test('kết quả của em: bấm vào bài để xem bài làm và làm lại ôn tập', async () => {
  mockApi({ ...base, 'GET /courses/c1/progress': progressOf([doneLesson]), 'GET /lessons/l1/attempts': data([attempt]), 'GET /attempts/t1': data(attempt) });
  const { user } = renderApp('/student/courses/c1/progress');
  await user.click(await screen.findByRole('link', { name: /Động cơ/ }));
  expect(await screen.findByText(/Câu 1\. Bộ phận nào quay/)).toBeInTheDocument();
  expect(screen.getByText('Điểm cao nhất').nextSibling).toHaveTextContent('2/3');
  expect(screen.getByRole('link', { name: 'Làm lại ôn tập' })).toHaveAttribute('href', '/student/lessons/l1/quiz');
});

test('kết quả của em: bài chưa mở, chưa học, chưa làm đều có lời hướng dẫn đúng', async () => {
  const fresh = { ...doneLesson, status: 'open', firstViewedAt: null, completedAt: null, attemptCount: 0, best: null };
  const lessons = [{ ...fresh, lessonId: 'a', isOpen: false, status: 'locked' }, { ...fresh, lessonId: 'b' }, { ...fresh, lessonId: 'c', firstViewedAt: doneLesson.firstViewedAt }];
  mockApi({ ...base, 'GET /courses/c1/progress': progressOf(lessons) });
  const { router } = renderApp('/student/courses/c1/progress/a');
  expect(await screen.findByText('Bài học này chưa mở')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /ôn tập/ })).not.toBeInTheDocument();
  await router.navigate('/student/courses/c1/progress/b');
  expect(await screen.findByRole('link', { name: 'Vào bài học' })).toHaveAttribute('href', '/student/lessons/b');
  await router.navigate('/student/courses/c1/progress/c');
  expect(await screen.findByRole('link', { name: 'Làm ôn tập' })).toHaveAttribute('href', '/student/lessons/c/quiz');
});
