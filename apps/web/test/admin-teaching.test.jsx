import { screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const hoa = { id: 't1', fullName: 'Cô Hoa', email: null, username: 'cohoa' };
const courseOf = (id, name, activeClassCount) => ({ id, code: id, name, status: 'active', level: 'basic', gradeFrom: 4, gradeTo: null, program: { id: 'p1', name: 'Robotics & IoT' }, previous: null, lessonCount: 3, studentCount: 3, classCount: 4, activeClassCount, unassignedCount: 0, hasThumbnail: false });
const robotics = courseOf('c1', 'Robotics', 2);
const iot = courseOf('c2', 'IoT', 0);
const classOf = (id, name, status, extra) => ({
  id, name, status, startDate: null, endDate: null, note: '', course: { id: 'c1', code: 'c1', name: 'Robotics', status: 'active' }, teachers: [hoa], weeklySlots: [{ weekday: 6, startTime: '08:00', endTime: '09:30' }],
  lessonCount: 3, openedLessonCount: 1, studentCount: 5, averageCompletionPercent: 50, averageBestPercent: 80, createdAt: AT, ...extra,
});
const saturday = classOf('k1', 'T7 sáng', 'active');
const sunday = classOf('k2', 'CN chiều', 'active', { studentCount: 8 });
const upcoming = classOf('k3', 'Hè 2027', 'upcoming');
const finished = classOf('k4', 'Khóa cũ', 'finished');
const CLASSES = [saturday, sunday, upcoming, finished];
const LESSONS = [
  { id: 'l1', title: 'Cảm biến', isActive: true },
  { id: 'l2', title: 'Động cơ', isActive: true },
  { id: 'l3', title: 'Bài nháp', isActive: false },
];
const row = (id, fullName, extra) => ({ student: { id, fullName, email: null, username: id }, class: { id: 'k1', name: 'T7 sáng', status: 'active' }, isOpen: true, firstViewedAt: null, completedAt: null, best: null, attemptCount: 0, ...extra });

// opened: tập "lớp bài" đang mở; máy chủ giả lưu thật nên màn hình phải tự tải lại sau khi mở.
function setup(path, { opened = [], classes = CLASSES, ...extra } = {}) {
  const open = new Set(opened);
  const lessonOf = (base, classId) => {
    const isOpen = open.has(`${classId} ${base.id}`);
    return {
      ...base, courseId: 'c1', courseName: 'Robotics', position: LESSONS.findIndex(({ id }) => id === base.id) + 1, hasQuiz: true, completeOnView: false, quizQuestionCount: null, content: '', practiceGuide: '', assets: [], slideDecks: [],
      isOpen, openedAt: isOpen ? AT : null, openedBy: isOpen ? hoa : null, openClassCount: classes.filter(({ id }) => open.has(`${id} ${base.id}`)).length,
      openActiveClassCount: classes.filter(({ id, status }) => status === 'active' && open.has(`${id} ${base.id}`)).length,
      classes: classes.map(({ id, name, status }) => ({ id, name, status, isOpen: open.has(`${id} ${base.id}`), openedAt: open.has(`${id} ${base.id}`) ? AT : null, openedBy: null })),
    };
  };
  const calls = mockApi({
    'GET /auth/session': data(USERS.admin),
    'GET /courses': list([robotics, iot]),
    'GET /courses/c1': data(robotics),
    'GET /courses/c1/classes': data(classes),
    'GET /courses/c2/classes': data([]),
    'GET /courses/c1/lessons': ({ query }) => data(LESSONS.map((lesson) => lessonOf(lesson, query.get('classId')))),
    'GET /courses/c2/lessons': data([]),
    'GET /courses/c1/lesson-stats': data({ studentCount: 5, lessons: [{ id: 'l1', completedCount: 3, averageBestPercent: 75 }] }),
    'GET /courses/c2/lesson-stats': data({ studentCount: 0, lessons: [] }),
    'GET /classes/k1': data(saturday),
    'GET /classes': list(classes),
    'GET /users': list([{ ...hoa, role: 'teacher', status: 'active' }]),
    'GET /lessons/l1': () => data(lessonOf(LESSONS[0])),
    'GET /lessons/l3': () => data(lessonOf(LESSONS[2])),
    'GET /lessons/l1/questions': data([]),
    'GET /lessons/l3/questions': data([]),
    'GET /lessons/l1/students': list([]),
    'GET /lessons/l3/students': list([]),
    'POST /courses/c1/lessons/open': ({ body }) => {
      const before = open.size;
      for (const classId of body.classIds) for (const lessonId of body.lessonIds) open.add(`${classId} ${lessonId}`);
      return data({ openedCount: open.size - before });
    },
    ...extra,
  });
  return { calls, ...renderApp(path) };
}

const posts = (calls) => calls.filter(({ method }) => method === 'POST').map(({ path, body }) => ({ path, body }));
const gets = (calls, path) => calls.filter((call) => call.method === 'GET' && call.path === path).map(({ query }) => query);
const check = (title) => screen.findByRole('checkbox', { name: `Chọn bài: ${title}` });
const OPEN = '/courses/c1/lessons/open';

test('cả khóa: bài đã mở cho mọi lớp đang học thì không còn chờ mở', async () => {
  setup('/admin/lessons?courseId=c1', { opened: ['k1 l1', 'k2 l1', 'k1 l2', 'k2 l2'] });
  expect(await screen.findByText('Mọi bài đang dùng đều đã mở.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Mở bài/ })).not.toBeInTheDocument();
});

test('mở nhiều bài đã chọn cho đúng một lớp', async () => {
  const { user, calls } = setup('/admin/lessons?courseId=c1&classId=k1');
  await user.click(await check('Cảm biến'));
  await user.click(await check('Động cơ'));
  expect(gets(calls, '/courses/c1/lessons')).toEqual([{ classId: 'k1' }]);
  await user.click(screen.getByRole('button', { name: 'Mở 2 bài đã chọn' }));
  const dialog = screen.getByRole('dialog', { name: 'Mở 2 bài học?' });
  expect(dialog).toHaveTextContent('5 học sinh của lớp T7 sáng sẽ vào học được ngay');
  expect(within(dialog).getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual(['Bài 1. Cảm biến', 'Bài 2. Động cơ']);
  expect(posts(calls)).toEqual([]);
  await user.click(within(dialog).getByRole('button', { name: 'Mở bài' }));
  expect(await screen.findByText('Đã mở 2 bài cho lớp T7 sáng.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([{ path: OPEN, body: { lessonIds: ['l1', 'l2'], classIds: ['k1'] } }]);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(await screen.findByRole('button', { name: 'Khóa bài: Cảm biến' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Khóa bài: Động cơ' })).toBeInTheDocument();
  expect(screen.getByText('Mọi bài đang dùng đều đã mở.')).toBeInTheDocument();
});

test('tab Lộ trình của lớp: mở một bài chỉ gửi bài và lớp đó', async () => {
  const { user, calls } = setup('/admin/courses/c1/classes/k1?tab=lessons', { opened: ['k1 l1'] });
  expect(await screen.findByText('3/5 học sinh đã xong - Điểm ôn tập trung bình 75%')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Mở bài: Cảm biến' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Mở bài: Động cơ' }));
  await user.click(within(screen.getByRole('dialog', { name: 'Mở bài học?' })).getByRole('button', { name: 'Mở bài' }));
  expect(await screen.findByText('Đã mở bài "Động cơ" cho lớp T7 sáng.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([{ path: OPEN, body: { lessonIds: ['l2'], classIds: ['k1'] } }]);
});

test('cả khóa: chỉ liệt kê lớp đang học, bỏ được một lớp, mở xong thì bỏ chọn bài', async () => {
  const { user, calls } = setup('/admin/lessons?courseId=c1');
  await user.click(await screen.findByRole('checkbox', { name: 'Chọn tất cả 2 bài chưa mở' }));
  expect(gets(calls, '/courses/c1/lessons')).toEqual([{}]);
  await user.click(screen.getByRole('button', { name: 'Mở 2 bài đã chọn' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Mở 2 bài học?' }));
  const options = await dialog.findAllByRole('checkbox');
  expect(options).toEqual([dialog.getByRole('checkbox', { name: 'T7 sáng - 5 học sinh' }), dialog.getByRole('checkbox', { name: 'CN chiều - 8 học sinh' })]);
  for (const option of options) expect(option).toBeChecked();
  expect(dialog.getByRole('button', { name: 'Mở cho 2 lớp' })).toBeEnabled();
  await user.click(options[0]);
  await user.click(options[1]);
  expect(dialog.getByRole('button', { name: 'Mở bài' })).toBeDisabled();
  await user.click(options[1]);
  await user.click(dialog.getByRole('button', { name: 'Mở cho 1 lớp' }));
  expect(await screen.findByText('Đã mở 2 bài cho lớp CN chiều.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([{ path: OPEN, body: { lessonIds: ['l1', 'l2'], classIds: ['k2'] } }]);
  await waitFor(() => expect(screen.getAllByText('Đã mở cho 1/4 lớp')).toHaveLength(2));
  expect(await check('Cảm biến')).not.toBeChecked();
  expect(await check('Động cơ')).not.toBeChecked();
  expect(screen.getByRole('button', { name: 'Mở bài đã chọn' })).toBeDisabled();
});

test('cả khóa: mở cho mọi lớp đang học', async () => {
  const { user, calls } = setup('/admin/lessons?courseId=c1');
  await user.click(await screen.findByRole('button', { name: 'Mở bài: Cảm biến' }));
  await user.click(await screen.findByRole('button', { name: 'Mở cho 2 lớp' }));
  expect(await screen.findByText('Đã mở bài "Cảm biến" cho 2 lớp.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([{ path: OPEN, body: { lessonIds: ['l1'], classIds: ['k1', 'k2'] } }]);
});

test('bài đã mở sẵn từ trước: báo không có gì thay đổi', async () => {
  const { user } = setup('/admin/lessons?courseId=c1&classId=k1', { [`POST ${OPEN}`]: data({ openedCount: 0 }) });
  await user.click(await screen.findByRole('button', { name: 'Mở bài: Cảm biến' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Mở bài' }));
  expect(await screen.findByText('Các bài này đã mở sẵn, không có gì thay đổi.')).toBeInTheDocument();
});

test('bài đang ẩn không chọn và không mở được', async () => {
  const { user } = setup('/admin/lessons?courseId=c1&classId=k1');
  expect(await check('Bài nháp')).toBeDisabled();
  expect(screen.getByText('Đang ẩn')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Mở bài: Bài nháp' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('checkbox', { name: 'Chọn tất cả 2 bài chưa mở' }));
  expect(await check('Bài nháp')).not.toBeChecked();
  expect(screen.getByRole('button', { name: 'Mở 2 bài đã chọn' })).toBeEnabled();
});

test.each([
  ['chưa bắt đầu', '&classId=k3', CLASSES, 'Lớp chưa bắt đầu học nên chưa mở bài được.'],
  ['đã kết thúc', '&classId=k4', CLASSES, 'Lớp đã kết thúc nên không mở thêm bài.'],
  ['cả khóa không có lớp đang học', '', [upcoming, finished], 'Khóa chưa có lớp nào đang học nên chưa mở bài được.'],
])('không mở được bài: %s', async (_name, search, classes, reason) => {
  setup(`/admin/lessons?courseId=c1${search}`, { classes });
  expect(await screen.findByText(reason)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Cảm biến' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Mở/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
});

test('mở bài lỗi: báo trong hộp, giữ nguyên các bài đã chọn', async () => {
  const { user } = setup('/admin/lessons?courseId=c1&classId=k1', { [`POST ${OPEN}`]: apiError(409, 'CLASS_NOT_ACTIVE', 'Lớp không còn đang học.') });
  await user.click(await check('Cảm biến'));
  await user.click(screen.getByRole('button', { name: 'Mở 1 bài đã chọn' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Mở bài học?' }));
  await user.click(dialog.getByRole('button', { name: 'Mở bài' }));
  expect(await dialog.findByText('Lớp không còn đang học.')).toBeInTheDocument();
  await user.click(dialog.getByRole('button', { name: 'Hủy' }));
  expect(await check('Cảm biến')).toBeChecked();
});

test('trang bài học: chọn lớp ghi vào địa chỉ, đổi khóa thì bỏ lớp', async () => {
  const { user, router, calls } = setup('/admin/lessons');
  await user.selectOptions(await screen.findByLabelText('Lớp'), 'k1');
  expect(router.state.location.search).toBe('?courseId=c1&classId=k1');
  expect(await screen.findByRole('heading', { name: 'T7 sáng' })).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Khóa học'), 'c2');
  expect(router.state.location.search).toBe('?courseId=c2');
  expect(await screen.findByText('Lộ trình chưa có bài học')).toBeInTheDocument();
  expect(screen.getByLabelText('Lớp')).toHaveValue('');
  expect(gets(calls, '/courses/c2/lessons')).toEqual([{}]);
});

test('danh sách lớp: cảnh báo thiếu giáo viên, giờ học; lớp đã kết thúc thì không', async () => {
  const bare = { teachers: [], weeklySlots: [] };
  setup('/admin/classes', { classes: [saturday, { ...sunday, ...bare }, { ...finished, ...bare }] });
  const rowOf = async (name) => (await screen.findByRole('link', { name })).closest('tr');
  expect(await rowOf('T7 sáng')).toHaveTextContent(/Robotics.*Đang học.*Cô Hoa.*T7 08:00.*Đã mở 1\/3 bài/);
  expect(await rowOf('T7 sáng')).not.toHaveTextContent('Chưa có');
  expect(await rowOf('CN chiều')).toHaveTextContent(/Chưa có giáo viên.*Chưa có giờ học/);
  expect(await rowOf('Khóa cũ')).not.toHaveTextContent('Chưa có');
  expect(screen.getByRole('link', { name: 'Mở bài cho lớp T7 sáng' })).toHaveAttribute('href', '/admin/courses/c1/classes/k1?tab=lessons');
  expect(screen.queryByRole('link', { name: 'Mở bài cho lớp Khóa cũ' })).not.toBeInTheDocument();
});

test('danh sách lớp: bộ lọc gửi đúng query và về trang 1', async () => {
  const { user, calls } = setup('/admin/classes?page=2', { 'GET /classes': ({ query }) => (query.get('q') ? list([]) : { body: { data: [saturday], meta: { page: Number(query.get('page')), pageSize: 20, total: 45 } } }) });
  const last = () => gets(calls, '/classes').at(-1);
  expect(await screen.findByText('Trang 2/3')).toBeInTheDocument();
  expect(last()).toEqual({ page: '2' });
  await user.click(screen.getByRole('button', { name: 'Sau' }));
  await waitFor(() => expect(last()).toEqual({ page: '3' }));
  const filters = within(screen.getByRole('search', { name: 'Lọc lớp học' }));
  await filters.findByRole('option', { name: 'Robotics' });
  await user.selectOptions(filters.getByLabelText('Khóa học'), 'c1');
  await user.selectOptions(filters.getByLabelText('Trạng thái'), 'active');
  await user.selectOptions(filters.getByLabelText('Cần xử lý'), 'schedule');
  await waitFor(() => expect(last()).toEqual({ page: '1', courseId: 'c1', status: 'active', needs: 'schedule' }));
  await user.type(filters.getByLabelText('Tìm kiếm'), 'hoa');
  await waitFor(() => expect(last()).toEqual({ page: '1', q: 'hoa', courseId: 'c1', status: 'active', needs: 'schedule' }));
  expect(await screen.findByText('Không có lớp phù hợp')).toBeInTheDocument();
});

test('tạo lớp từ danh sách chung: phải chọn khóa', async () => {
  const { user, calls } = setup('/admin/classes', { 'POST /courses/c2/classes': data(classOf('k9', 'Tối thứ Ba', 'upcoming'), 201) });
  await user.click(await screen.findByRole('button', { name: 'Tạo lớp' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Tạo lớp học' }));
  await user.type(dialog.getByLabelText(/^Tên lớp/), 'Tối thứ Ba');
  await user.click(dialog.getByRole('button', { name: 'Tạo lớp' }));
  expect(dialog.getByText('Chọn khóa học.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([]);
  await dialog.findByRole('option', { name: 'IoT' });
  await user.selectOptions(dialog.getByLabelText(/^Khóa học/), 'c2');
  await user.click(dialog.getByRole('button', { name: 'Tạo lớp' }));
  expect(await screen.findByText('Đã tạo lớp Tối thứ Ba.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([{ path: '/courses/c2/classes', body: { name: 'Tối thứ Ba', status: 'upcoming', startDate: null, endDate: null, note: '' } }]);
});

test('trang soạn bài: mở cho một lớp, chỉ lớp đang học có nút mở', async () => {
  const { user, calls } = setup('/admin/lessons/l1');
  const part = within(await screen.findByRole('region', { name: 'Mở bài theo lớp' }));
  expect(part.getAllByRole('button', { name: /^Mở bài cho/ }).map((button) => button.getAttribute('aria-label'))).toEqual(['Mở bài cho lớp T7 sáng', 'Mở bài cho lớp CN chiều']);
  await user.click(part.getByRole('button', { name: 'Mở bài cho lớp CN chiều' }));
  const dialog = screen.getByRole('dialog', { name: 'Mở bài học?' });
  expect(dialog).toHaveTextContent('Mọi học sinh của lớp CN chiều sẽ vào học được ngay');
  await user.click(within(dialog).getByRole('button', { name: 'Mở bài' }));
  expect(await screen.findByText('Đã mở bài "Cảm biến" cho lớp CN chiều.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([{ path: OPEN, body: { lessonIds: ['l1'], classIds: ['k2'] } }]);
  expect(await part.findByRole('button', { name: 'Khóa bài cho lớp CN chiều' })).toBeInTheDocument();
  expect(part.queryByRole('button', { name: 'Mở cho nhiều lớp' })).not.toBeInTheDocument();
});

test('trang soạn bài: mở cho nhiều lớp cùng lúc', async () => {
  const { user, calls } = setup('/admin/lessons/l1');
  await user.click(await screen.findByRole('button', { name: 'Mở cho nhiều lớp' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Mở bài học?' }));
  await user.click(await dialog.findByRole('button', { name: 'Mở cho 2 lớp' }));
  expect(await screen.findByText('Đã mở bài "Cảm biến" cho 2 lớp.')).toBeInTheDocument();
  expect(posts(calls)).toEqual([{ path: OPEN, body: { lessonIds: ['l1'], classIds: ['k1', 'k2'] } }]);
});

test('trang soạn bài: bài đang ẩn không có nút mở cho lớp nào', async () => {
  setup('/admin/lessons/l3');
  const part = within(await screen.findByRole('region', { name: 'Mở bài theo lớp' }));
  expect(part.getByText(/^Bài đang ẩn/)).toBeInTheDocument();
  expect(part.getByText('T7 sáng')).toBeInTheDocument();
  expect(part.queryByRole('button', { name: /^Mở/ })).not.toBeInTheDocument();
});

test('trang soạn bài: địa chỉ có #hoc-sinh thì nhảy tới kết quả học sinh', async () => {
  setup('/admin/lessons/l1#hoc-sinh');
  const part = await screen.findByRole('region', { name: 'Kết quả học sinh' });
  await waitFor(() => expect(document.activeElement).toBe(part.parentElement));
  expect(part.parentElement).toHaveAttribute('id', 'hoc-sinh');
});

test('kết quả học sinh của bài: trạng thái, điểm và xem lượt làm', async () => {
  const rows = [
    row('s1', 'Bé An', { firstViewedAt: AT, completedAt: AT, best: { id: 'a1', score: 4, maxScore: 5 }, attemptCount: 2 }),
    row('s2', 'Bé Bình', { firstViewedAt: AT }),
    row('s3', 'Bé Chi'),
    row('s4', 'Bé Dung', { class: null, isOpen: false }),
  ];
  const { user, calls } = setup('/admin/lessons/l1', { 'GET /lessons/l1/students': list(rows), 'GET /lessons/l1/attempts': list([]) });
  const table = within(await screen.findByRole('table', { name: 'Kết quả học sinh của bài' }));
  const text = (name) => table.getByRole('link', { name }).closest('tr');
  expect(text('Bé An')).toHaveTextContent(/T7 sáng.*Đã xong.*4\/5.*Xem 2 lượt/);
  expect(text('Bé Bình')).toHaveTextContent('Đang học');
  expect(text('Bé Chi')).toHaveTextContent('Chưa vào học');
  expect(text('Bé Dung')).toHaveTextContent(/Chưa xếp lớp.*Chưa mở bài/);
  expect(table.getByRole('link', { name: 'Bé An' })).toHaveAttribute('href', '/admin/courses/c1/students/s1');
  await user.click(table.getByRole('button', { name: 'Xem 2 lượt làm của Bé An' }));
  expect(screen.getByRole('dialog')).toHaveTextContent('Bé An');
  await waitFor(() => expect(gets(calls, '/lessons/l1/attempts')[0]).toMatchObject({ studentId: 's1' }));
});

test('kết quả học sinh của bài: phân trang, lọc theo tiến trình và lớp thì về trang 1', async () => {
  const { user, calls } = setup('/admin/lessons/l1', {
    'GET /lessons/l1/students': ({ query }) => (query.get('classId') ? list([]) : { body: { data: [row('s1', `Trang ${query.get('page')}`)], meta: { page: Number(query.get('page')), pageSize: 20, total: 25 } } }),
  });
  const part = within(await screen.findByRole('region', { name: 'Kết quả học sinh' }));
  const last = () => gets(calls, '/lessons/l1/students').at(-1);
  await user.click(await part.findByRole('button', { name: 'Sau' }));
  expect(await part.findByRole('link', { name: 'Trang 2' })).toBeInTheDocument();
  expect(last()).toEqual({ page: '2' });
  await user.selectOptions(part.getByLabelText('Tiến trình'), 'completed');
  await waitFor(() => expect(last()).toEqual({ page: '1', state: 'completed' }));
  await user.selectOptions(part.getByLabelText('Lớp'), 'k1');
  await waitFor(() => expect(last()).toEqual({ page: '1', state: 'completed', classId: 'k1' }));
  expect(await part.findByText('Không có học sinh phù hợp')).toBeInTheDocument();
});

test('danh sách học sinh: hiện bài đang tới', async () => {
  const progress = { totalLessons: 3, openedLessons: 2, completedLessons: 1, completionPercent: 33 };
  const base = { enrollmentStatus: 'granted', progress, averageBestPercent: 80 };
  setup('/admin/courses/c1/classes/k1', {
    'GET /courses/c1/students': list([
      { ...row('s1', 'Bé An'), ...base, enrollmentId: 'e1', latestLesson: { id: 'l2', title: 'Động cơ', position: 2 } },
      { ...row('s2', 'Bé Bình'), ...base, enrollmentId: 'e2', latestLesson: null },
    ]),
  });
  expect((await screen.findByRole('link', { name: 'Bé An' })).closest('tr')).toHaveTextContent('Đang tới bài 2. Động cơ');
  expect(screen.getByRole('link', { name: 'Bé Bình' }).closest('tr')).toHaveTextContent('Chưa vào học bài nào');
});
