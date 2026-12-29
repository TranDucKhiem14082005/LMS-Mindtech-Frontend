// API giả lập theo docs/02-ky-thuat/api-contract.md, chỉ dùng khi dev hoặc test giao diện.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_PORT ?? 4010);
const PASSWORD = 'matkhau123';
const MAX_BODY = 60 * 1024 * 1024;
const now = () => new Date().toISOString();
const daysAgo = (days) => new Date(Date.now() - days * 864e5).toISOString();

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}
const notFound = () => new HttpError(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
const forbidden = () => new HttpError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
const invalid = (field, message) => new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', [{ field, message }]);
const conflict = (message) => new HttpError(409, 'CONFLICT', message);
const inUse = (message) => new HttpError(409, 'IN_USE', message);

const db = { users: [], courses: [], lessons: [], assets: [], questions: [], teachers: [], enrollments: [], consultations: [], notifications: [], views: new Map(), completed: new Map(), attempts: [], sessions: new Map(), files: new Map() };

function addUser(role, fullName, username, email = null, days = 10) {
  const user = { id: randomUUID(), fullName, email, username, role, status: 'active', phone: null, hasAvatar: false, createdAt: daysAgo(days), updatedAt: daysAgo(days), password: PASSWORD };
  db.users.push(user);
  return user;
}
function addCourse(code, name, extra = {}) {
  const course = { id: randomUUID(), code, name, category: 'Robotics', description: `${name} là khóa học mẫu dùng để kiểm tra giao diện.`, objectives: '', audience: '', prerequisites: '', overview: '', status: 'active', isPublic: true, hasThumbnail: false, createdAt: daysAgo(30 - db.courses.length), updatedAt: daysAgo(5), ...extra };
  db.courses.push(course);
  return course;
}
function addLesson(course, title, extra = {}) {
  const position = db.lessons.filter(({ courseId }) => courseId === course.id).length + 1;
  const lesson = { id: randomUUID(), courseId: course.id, title, position, content: '', practiceGuide: '', isActive: true, completeOnView: false, openedAt: null, openedBy: null, ...extra };
  db.lessons.push(lesson);
  return lesson;
}
function addQuestion(lesson, type, prompt, points, contents, correct, isActive = true) {
  const position = db.questions.filter(({ lessonId }) => lessonId === lesson.id).length + 1;
  const options = contents.map((content, index) => ({ id: randomUUID(), content, isCorrect: index === correct, position: index + 1 }));
  const question = { id: randomUUID(), lessonId: lesson.id, type, prompt, points, position, isActive, options };
  db.questions.push(question);
  return question;
}

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkMPxfDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

function seed() {
  addUser('admin', 'Quản Trị Viên', 'admin', 'admin@example.com', 60);
  const teacher = addUser('teacher', 'Nguyễn Thị Giáo Viên', 'giaovien', 'giaovien@example.com', 50);
  addUser('teacher', 'Trần Văn Hướng Dẫn', 'huongdan', null, 40);
  const student = addUser('student', 'Lê Minh Học Sinh', 'hocsinh', null, 30);
  const names = ['Phạm Gia Bảo', 'Võ Ngọc Ánh', 'Đặng Quốc Khánh', 'Bùi Thảo Nguyên', 'Hoàng Đức Trí', 'Ngô Khánh Linh'];
  const others = Array.from({ length: 24 }, (_, index) => addUser('student', index < 6 ? names[index] : `${names[index % 6]} ${index}`, `hocsinh${index + 1}`, index % 3 ? null : `hocsinh${index + 1}@example.com`, 20 - (index % 15)));
  db.users.at(-1).status = 'locked';

  const beta = addCourse('RBS', 'Robotics Beta Set', { objectives: 'Lắp ráp robot cơ bản.\nHiểu động cơ và cảm biến.', audience: 'Học sinh tiểu học', prerequisites: 'Không yêu cầu', overview: 'Mỗi bài gồm phần học, thực hành và ôn tập.' });
  const alpha = addCourse('RAA', 'Robotics Alpha A');
  addCourse('DF6', 'Digital Fluency 6 (DF6)', { category: 'Tin học', status: 'draft', isPublic: false });
  addCourse('RSM', 'RoboSim', { category: 'Mô phỏng', status: 'inactive' });
  addCourse('INT', 'Intelli', { category: 'Lập trình' });

  const opened = (days) => ({ openedAt: daysAgo(days), openedBy: { id: teacher.id, fullName: teacher.fullName } });
  const first = addLesson(beta, 'Làm quen với bộ Robotics', {
    ...opened(9),
    content: '# Bộ Robotics có gì?\n\nTrong hộp có **khối lắp ráp**, *động cơ* và cảm biến.\n\n- Khối thẳng và khối góc\n- Bánh xe\n- Bộ điều khiển\n\n> Kiểm tra đủ chi tiết trước khi lắp.\n\n| Chi tiết | Số lượng |\n|---|---|\n| Động cơ | 2 |\n| Cảm biến | 1 |\n\n<script>window.__xss = true</script>\n\n[Liên kết xấu](javascript:alert(1)) và [liên kết tốt](https://example.com)',
    practiceGuide: '1. Xếp chi tiết theo màu.\n2. Lắp khung xe.\n3. Nhờ giáo viên kiểm tra.',
  });
  const second = addLesson(beta, 'Động cơ và chuyển động', { ...opened(3), content: '## Động cơ quay thế nào?\n\nĐộng cơ biến điện thành chuyển động.' });
  addLesson(beta, 'Cảm biến khoảng cách', { ...opened(1), completeOnView: true, content: 'Cảm biến giúp robot "nhìn" thấy vật cản.' });
  addLesson(beta, 'Robot tránh vật cản', { content: 'Bài này chưa mở.' });
  const fifth = addLesson(beta, 'Lập trình robot đi theo đường kẻ và quay về điểm xuất phát');
  addLesson(beta, 'Dự án cuối khóa');
  addLesson(beta, 'Bài nháp đang soạn', { isActive: false });
  addLesson(alpha, 'Robot đầu tiên của em', { ...opened(2), content: 'Chào mừng em!' });
  addLesson(alpha, 'Bánh răng');

  const questions = [
    addQuestion(first, 'single_choice', 'Bộ phận nào giúp robot di chuyển?', 5, ['Cảm biến', 'Động cơ', 'Vỏ hộp', 'Sách hướng dẫn'], 1),
    addQuestion(first, 'true_false', 'Cảm biến giúp robot nhận biết môi trường xung quanh.', 3, ['Đúng', 'Sai'], 0),
    addQuestion(first, 'single_choice', 'Trước khi lắp robot, em nên làm gì?', 2, ['Kiểm tra đủ chi tiết', 'Bật nguồn ngay'], 0),
  ];
  addQuestion(first, 'true_false', 'Câu hỏi cũ đã ngừng dùng.', 1, ['Đúng', 'Sai'], 0, false);
  addQuestion(second, 'single_choice', 'Động cơ biến điện thành gì?', 10, ['Ánh sáng', 'Chuyển động', 'Âm thanh'], 1);
  addQuestion(fifth, 'true_false', 'Robot có thể đi theo đường kẻ.', 1, ['Đúng', 'Sai'], 0);

  const addAsset = (data, body) => {
    const asset = { id: randomUUID(), lessonId: first.id, mime: null, size: null, externalUrl: null, ...data };
    db.assets.push(asset);
    if (body) db.files.set(asset.id, body);
  };
  addAsset({ type: 'image', name: 'Sơ đồ lắp ráp', mime: 'image/png', size: PNG.length }, PNG);
  addAsset({ type: 'video_link', name: 'Video giới thiệu', externalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });
  addAsset({ type: 'video_link', name: 'Video trên trang khác', externalUrl: 'https://example.com/video' });
  addAsset({ type: 'document', name: 'Phiếu thực hành.pdf', mime: 'application/pdf', size: 245760 }, Buffer.from('%PDF-1.4\n'));

  db.teachers.push({ courseId: beta.id, teacherId: teacher.id, grantedAt: daysAgo(12) }, { courseId: alpha.id, teacherId: teacher.id, grantedAt: daysAgo(12) });
  const enroll = (user, course, status, days) => db.enrollments.push({ id: randomUUID(), studentId: user.id, courseId: course.id, status, grantedAt: ['granted', 'revoked'].includes(status) ? daysAgo(days) : null, revokedAt: status === 'revoked' ? daysAgo(1) : null, createdAt: daysAgo(days), updatedAt: daysAgo(days) });
  enroll(student, beta, 'granted', 11);
  enroll(student, alpha, 'granted', 11);
  others.forEach((user, index) => enroll(user, beta, index < 21 ? 'granted' : ['pending', 'confirmed', 'revoked'][index - 21], 10 - (index % 9)));
  enroll(others[0], alpha, 'rejected', 4);

  const attempt = (user, picks, days) => submit(user, first, questions.map((question, index) => ({ questionId: question.id, optionId: question.options[picks[index]].id })), daysAgo(days));
  for (const [index, user] of [student, ...others.slice(0, 9)].entries()) {
    db.views.set(`${user.id}:${first.id}`, daysAgo(8));
    attempt(user, [index % 2, 0, index % 2], 7);
    if (index % 3 === 0) attempt(user, [1, 0, 0], 5);
  }
  notify('course_granted', [student.id, teacher.id], beta, { days: 11 });
  db.notifications.forEach((item) => { item.readAt = daysAgo(10); });
  notify('lesson_opened', [student.id], beta, { lesson: second, days: 3 });
  notify('content_added', [student.id], beta, { lesson: first, days: 1 });
  notify('lesson_completed', [teacher.id], beta, { lesson: first, actor: student, days: 7 });
}

const activeLessons = (courseId) => db.lessons.filter((lesson) => lesson.courseId === courseId && lesson.isActive).sort((a, b) => a.position - b.position);
const activeQuestions = (lessonId) => db.questions.filter((question) => question.lessonId === lessonId && question.isActive).sort((a, b) => a.position - b.position);
const grantedStudents = (courseId) => db.enrollments.filter((item) => item.courseId === courseId && item.status === 'granted').map(({ studentId }) => studentId);
const attemptsOf = (studentId, lessonId) => db.attempts.filter((item) => item.studentId === studentId && item.lessonId === lessonId).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
const ratio = ({ score, maxScore }) => score / maxScore;
const bestOf = (studentId, lessonId) => attemptsOf(studentId, lessonId).reduce((best, item) => (!best || ratio(item) > ratio(best) ? item : best), null);
const average = (values) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);
const pick = (object, keys) => Object.fromEntries(keys.map((key) => [key, object[key]]));

function completedAt(studentId, lesson) {
  const key = `${studentId}:${lesson.id}`;
  if (db.completed.has(key)) return db.completed.get(key);
  if (lesson.completeOnView && activeQuestions(lesson.id).length === 0) return db.views.get(key) ?? null;
  return null;
}
const statusOf = (studentId, lesson) => (completedAt(studentId, lesson) ? 'completed' : lesson.openedAt ? 'open' : 'locked');
function summaryOf(studentId, courseId) {
  const lessons = activeLessons(courseId);
  const completedLessons = lessons.filter((lesson) => completedAt(studentId, lesson)).length;
  return { totalLessons: lessons.length, openedLessons: lessons.filter(({ openedAt }) => openedAt).length, completedLessons, completionPercent: lessons.length ? Math.round((completedLessons / lessons.length) * 100) : 0 };
}
function averageBest(studentId, courseId) {
  return average(activeLessons(courseId).map(({ id }) => bestOf(studentId, id)).filter(Boolean).map((item) => ratio(item) * 100));
}

const DEFAULT_SETTINGS = { theme: 'light', textSize: 'normal', reduceMotion: false, mutedNotifications: [] };
const toUser = ({ password, settings, ...user }) => user;
const toSelf = (user) => ({ ...toUser(user), settings: { ...DEFAULT_SETTINGS, ...user.settings } });
function notify(type, userIds, course, { lesson = null, actor = null, days = 0 } = {}) {
  for (const userId of userIds) {
    if (db.users.find(({ id }) => id === userId).settings?.mutedNotifications?.includes(type)) continue;
    db.notifications.push({ id: randomUUID(), userId, type, course: pick(course, ['id', 'name']), lesson: lesson && pick(lesson, ['id', 'title']), actor: actor && pick(actor, ['id', 'fullName']), readAt: null, createdAt: daysAgo(days) });
  }
}
const toNotification = ({ userId, ...item }) => item;
const dropWhere = (key, test) => { db[key] = db[key].filter((item) => !test(item)); };
const toPerson = (id) => pick(db.users.find((user) => user.id === id), ['id', 'fullName', 'email', 'username']);
const PUBLIC_KEYS = ['id', 'code', 'name', 'category', 'description', 'objectives', 'audience', 'prerequisites', 'overview', 'hasThumbnail'];
const toPublicCourse = (course) => ({ ...pick(course, PUBLIC_KEYS), lessonCount: activeLessons(course.id).length });
function toCourse(course, user) {
  const lessons = activeLessons(course.id);
  return { ...course, lessonCount: lessons.length, openedLessonCount: lessons.filter(({ openedAt }) => openedAt).length, ...(user.role === 'student' ? { progress: summaryOf(user.id, course.id) } : { studentCount: grantedStudents(course.id).length }) };
}
function toLessonItem(lesson, user) {
  const base = { ...pick(lesson, ['id', 'courseId', 'title', 'position', 'openedAt']), isOpen: Boolean(lesson.openedAt), hasQuiz: activeQuestions(lesson.id).length > 0 };
  if (user.role === 'student') return { ...base, status: statusOf(user.id, lesson), completedAt: completedAt(user.id, lesson) };
  return { ...base, ...pick(lesson, ['isActive', 'completeOnView', 'openedBy']) };
}
const toAsset = ({ lessonId, ...asset }) => asset;
const toLesson = (lesson, user) => ({ ...toLessonItem(lesson, user), content: lesson.content, practiceGuide: lesson.practiceGuide, assets: db.assets.filter(({ lessonId }) => lessonId === lesson.id).map(toAsset), courseName: db.courses.find(({ id }) => id === lesson.courseId).name });
const toEnrollment = ({ studentId, courseId, ...item }) => ({ ...item, student: toPerson(studentId), course: pick(db.courses.find(({ id }) => id === courseId), ['id', 'code', 'name']) });
const toAttempt = (attempt) => attempt && pick(attempt, ['id', 'score', 'maxScore', 'correctCount', 'totalCount', 'submittedAt']);
const toAttemptDetail = (attempt) => ({ ...toAttempt(attempt), lessonId: attempt.lessonId, lessonCompleted: Boolean(completedAt(attempt.studentId, db.lessons.find(({ id }) => id === attempt.lessonId))), answers: attempt.answers });

function submit(user, lesson, answers, submittedAt = now()) {
  const questions = activeQuestions(lesson.id);
  const byQuestion = new Map(answers?.map(({ questionId, optionId }) => [questionId, optionId]));
  const isComplete = questions.length > 0 && answers.length === questions.length && questions.every(({ id, options }) => options.some((option) => option.id === byQuestion.get(id)));
  if (!isComplete) throw new HttpError(422, 'QUIZ_INCOMPLETE', 'Em cần trả lời đủ các câu hỏi.');
  const graded = questions.map(({ id, type, prompt, explanation = '', options, points }, index) => {
    const correctOptionId = options.find(({ isCorrect }) => isCorrect).id;
    const selectedOptionId = byQuestion.get(id);
    return { position: index + 1, type, prompt, explanation, hasImage: false, points, isCorrect: selectedOptionId === correctOptionId, options: options.map((option) => pick(option, ['id', 'content'])), selectedOptionIds: [selectedOptionId], correctOptionIds: [correctOptionId], text: null, acceptedAnswers: [], pairs: [] };
  });
  const correct = graded.filter(({ isCorrect }) => isCorrect);
  const sum = (items) => items.reduce((total, { points }) => total + points, 0);
  const attempt = { id: randomUUID(), studentId: user.id, lessonId: lesson.id, score: sum(correct), maxScore: sum(graded), correctCount: correct.length, totalCount: graded.length, submittedAt, answers: graded };
  db.attempts.push(attempt);
  const key = `${user.id}:${lesson.id}`;
  if (!db.completed.has(key)) db.completed.set(key, submittedAt);
  return attempt;
}

function paginate(rows, query, sortKeys = { name: 'name' }) {
  const page = Number(query.get('page') ?? 1);
  const pageSize = Number(query.get('pageSize') ?? 20);
  const sort = query.get('sort') ?? '-createdAt';
  const key = sortKeys[sort.replace('-', '')] ?? sort.replace('-', '');
  const sorted = key in (rows[0] ?? {}) ? [...rows].sort((a, b) => String(a[key]).localeCompare(String(b[key]), 'vi') * (sort.startsWith('-') ? -1 : 1)) : rows;
  return { data: sorted.slice((page - 1) * pageSize, page * pageSize), meta: { page, pageSize, total: rows.length } };
}
const matches = (query, ...values) => {
  const q = (query.get('q') ?? '').toLowerCase();
  return values.some((value) => value?.toLowerCase().includes(q)) || !q;
};
const same = (query, key, value) => !query.get(key) || query.get(key) === value;

function courseFor(user, id) {
  const course = db.courses.find((item) => item.id === id);
  if (!course) throw notFound();
  const allowed = user.role === 'admin' || (user.role === 'teacher' && db.teachers.some((item) => item.courseId === id && item.teacherId === user.id)) || (user.role === 'student' && course.status === 'active' && grantedStudents(id).includes(user.id));
  if (!allowed) throw forbidden();
  return course;
}
function lessonFor(user, id) {
  const lesson = db.lessons.find((item) => item.id === id);
  if (!lesson) throw notFound();
  courseFor(user, lesson.courseId);
  if (!lesson.isActive && user.role !== 'admin') throw notFound();
  if (user.role === 'student' && !lesson.openedAt) throw new HttpError(403, 'LESSON_NOT_OPEN', 'Bài học chưa được mở.');
  return lesson;
}
const need = (user, ...roles) => {
  if (!roles.includes(user.role)) throw forbidden();
};
const find = (rows, id) => rows.find((row) => row.id === id) ?? (() => { throw notFound(); })();
const targetStudent = (user, query) => (user.role === 'student' ? user.id : (query.get('studentId') ?? (() => { throw invalid('studentId', 'Thiếu học sinh.'); })()));
function reorder(rows, ids) {
  if (ids.length !== rows.length || !rows.every(({ id }) => ids.includes(id))) throw invalid('ids', 'Danh sách không đủ.');
  ids.forEach((id, index) => { find(rows, id).position = index + 1; });
}
function checkQuestion({ options }) {
  if (options && options.filter(({ isCorrect }) => isCorrect).length !== 1) throw invalid('options', 'Chọn đúng một đáp án đúng.');
}

const routes = [];
const route = (method, path, handler, isPublic = false) => routes.push({ method, isPublic, handler, pattern: new RegExp(`^/api/v1${path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`) });
const file = (body, type) => ({ file: body, type });

route('POST', '/auth/login', ({ body, res }) => {
  const id = body.identifier?.toLowerCase();
  const user = db.users.find((item) => item.email === id || item.username === id);
  if (!user || user.password !== body.password) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Tài khoản hoặc mật khẩu không đúng.');
  if (user.status === 'locked') throw new HttpError(403, 'ACCOUNT_LOCKED', 'Tài khoản đang bị khóa. Liên hệ trung tâm để được hỗ trợ.');
  const sid = randomUUID();
  db.sessions.set(sid, user.id);
  res.setHeader('Set-Cookie', `__Host-sid=${sid}; Path=/; HttpOnly; Secure; SameSite=Lax`);
  return { data: toSelf(user) };
}, true);
route('POST', '/auth/logout', ({ sid, res }) => {
  db.sessions.delete(sid);
  res.setHeader('Set-Cookie', '__Host-sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
});
route('GET', '/auth/session', ({ user }) => ({ data: user ? toSelf(user) : null }), true);
route('GET', '/me', ({ user }) => ({ data: toSelf(user) }));

const killSessions = (userId) => db.sessions.forEach((value, key) => value === userId && db.sessions.delete(key));
function checkUserUnique({ email, username }, id) {
  if (email && db.users.some((user) => user.email === email.toLowerCase() && user.id !== id)) throw conflict('Email đã được dùng.');
  if (username && db.users.some((user) => user.username === username.toLowerCase() && user.id !== id)) throw conflict('Tên tài khoản đã được dùng.');
}
function killOtherSessions(user, sid) {
  const others = [...db.sessions].filter(([key, value]) => value === user.id && key !== sid);
  others.forEach(([key]) => db.sessions.delete(key));
  return others.length;
}
route('PATCH', '/me', ({ user, body }) => {
  const changes = Object.fromEntries(Object.entries(body).filter(([key]) => ['fullName', 'email', 'phone'].includes(key)));
  checkUserUnique(changes, user.id);
  return { data: toSelf(Object.assign(user, changes, { updatedAt: now() })) };
});
route('PUT', '/me/avatar', ({ user, upload }) => {
  db.files.set(user.id, upload.body);
  return { data: toUser(Object.assign(user, { hasAvatar: true, updatedAt: now() })) };
});
function removeImage(target, flag) {
  db.files.delete(target.id);
  Object.assign(target, { [flag]: false, updatedAt: now() });
}
route('DELETE', '/me/avatar', ({ user }) => removeImage(user, 'hasAvatar'));
route('POST', '/me/change-password', ({ user, sid, body }) => {
  if (body.currentPassword !== user.password) throw invalid('currentPassword', 'Mật khẩu hiện tại không đúng.');
  if ((body.newPassword ?? '').length < 8) throw invalid('newPassword', 'Mật khẩu cần ít nhất 8 ký tự.');
  user.password = body.newPassword;
  killOtherSessions(user, sid);
});
route('POST', '/me/logout-others', ({ user, sid }) => ({ data: { count: killOtherSessions(user, sid) } }));
route('PATCH', '/me/settings', ({ user, body }) => {
  user.settings = { ...user.settings, ...body };
  return { data: toSelf(user).settings };
});

const ownNotifications = (user) => db.notifications.filter(({ userId }) => userId === user.id);
route('GET', '/notifications', ({ user, query }) => paginate(ownNotifications(user).filter(({ readAt }) => query.get('unread') !== 'true' || !readAt).map(toNotification), query));
route('GET', '/notifications/unread-count', ({ user }) => ({ data: { count: ownNotifications(user).filter(({ readAt }) => !readAt).length } }));
route('POST', '/notifications/read-all', ({ user }) => ownNotifications(user).forEach((item) => { item.readAt ??= now(); }));
route('POST', '/notifications/:id/read', ({ user, id }) => {
  const item = find(ownNotifications(user), id);
  item.readAt ??= now();
  return { data: toNotification(item) };
});
route('DELETE', '/notifications/read', ({ user }) => dropWhere('notifications', ({ userId, readAt }) => userId === user.id && readAt));
route('DELETE', '/notifications/:id', ({ user, id }) => {
  const target = find(ownNotifications(user), id);
  dropWhere('notifications', (item) => item === target);
});

route('GET', '/users', ({ user, query }) => {
  need(user, 'admin');
  const rows = db.users.filter((item) => matches(query, item.fullName, item.email, item.username) && same(query, 'role', item.role) && same(query, 'status', item.status));
  return paginate(rows.map(toUser), query, { name: 'fullName' });
});
route('POST', '/users', ({ user, body }) => {
  need(user, 'admin');
  if (!body.password || body.password.length < 8) throw invalid('password', 'Mật khẩu cần ít nhất 8 ký tự.');
  checkUserUnique(body);
  const created = addUser(body.role, body.fullName, body.username?.toLowerCase() ?? null, body.email?.toLowerCase() ?? null, 0);
  Object.assign(created, { password: body.password, phone: body.phone ?? null });
  return { status: 201, data: toUser(created) };
});
route('GET', '/users/:id', ({ user, id }) => (need(user, 'admin'), { data: toUser(find(db.users, id)) }));
route('PATCH', '/users/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const target = find(db.users, id);
  checkUserUnique(body, id);
  const admins = db.users.filter((item) => item.role === 'admin' && item.status === 'active');
  const demotes = body.status === 'locked' || (body.role && body.role !== 'admin');
  if (demotes && admins.length === 1 && admins[0] === target) throw new HttpError(409, 'LAST_ADMIN', 'Không thể khóa hoặc đổi vai trò của quản trị viên cuối cùng.');
  if (body.status === 'locked' || (body.role && body.role !== target.role)) killSessions(id);
  Object.assign(target, body, { updatedAt: now() });
  return { data: toUser(target) };
});
route('DELETE', '/users/:id', ({ user, id }) => {
  need(user, 'admin');
  const target = find(db.users, id);
  if (target === user) throw new HttpError(409, 'SELF_DELETE', 'Bạn không thể xóa tài khoản đang đăng nhập.');
  const isUsed = db.enrollments.some(({ studentId }) => studentId === id) || db.teachers.some(({ teacherId }) => teacherId === id) || db.lessons.some(({ openedBy }) => openedBy?.id === id);
  if (isUsed) throw inUse('Tài khoản đã có dữ liệu học tập, phân công hoặc cấp quyền nên không xóa được. Hãy khóa tài khoản.');
  killSessions(id);
  dropWhere('notifications', ({ userId }) => userId === id);
  dropWhere('users', (item) => item === target);
});
route('DELETE', '/users/:id/avatar', ({ user, id }) => (need(user, 'admin'), removeImage(find(db.users, id), 'hasAvatar')));
route('POST', '/users/:id/reset-password', ({ user, id, body }) => {
  need(user, 'admin');
  find(db.users, id).password = body.password;
  killSessions(id);
});
route('PUT', '/users/:id/avatar', ({ user, id, upload }) => {
  need(user, 'admin');
  const target = find(db.users, id);
  db.files.set(id, upload.body);
  Object.assign(target, { hasAvatar: true, updatedAt: now() });
  return { data: toUser(target) };
});
route('GET', '/users/:id/avatar', ({ id }) => file(db.files.get(id), 'image/png'));

route('GET', '/courses', ({ user, query }) => {
  const visible = db.courses.filter((course) => {
    try { return Boolean(courseFor(user, course.id)); } catch { return false; }
  });
  const rows = visible.filter((course) => matches(query, course.name, course.code) && same(query, 'status', course.status) && same(query, 'category', course.category));
  return paginate(rows.map((course) => toCourse(course, user)), query);
});
route('GET', '/courses/categories', ({ user }) => (need(user, 'admin'), { data: [...new Set(db.courses.map(({ category }) => category).filter(Boolean))].sort() }));
route('POST', '/courses', ({ user, body }) => {
  need(user, 'admin');
  if (db.courses.some(({ code }) => code === body.code)) throw conflict('Mã khóa học đã tồn tại.');
  return { status: 201, data: toCourse(addCourse(body.code, body.name, { category: null, description: '', status: 'draft', isPublic: false, ...body, createdAt: now(), updatedAt: now() }), user) };
});
route('GET', '/courses/:id', ({ user, id }) => ({ data: toCourse(courseFor(user, id), user) }));
route('PATCH', '/courses/:id', ({ user, id, body }) => {
  need(user, 'admin');
  if (body.code && db.courses.some((item) => item.code === body.code && item.id !== id)) throw conflict('Mã khóa học đã tồn tại.');
  return { data: toCourse(Object.assign(find(db.courses, id), body, { updatedAt: now() }), user) };
});
route('PUT', '/courses/:id/thumbnail', ({ user, id, upload }) => {
  need(user, 'admin');
  db.files.set(id, upload.body);
  return { data: toCourse(Object.assign(find(db.courses, id), { hasThumbnail: true, updatedAt: now() }), user) };
});
route('DELETE', '/courses/:id/thumbnail', ({ user, id }) => (need(user, 'admin'), removeImage(find(db.courses, id), 'hasThumbnail')));
function dropLessons(ids) {
  dropWhere('assets', ({ lessonId }) => ids.includes(lessonId));
  dropWhere('questions', ({ lessonId }) => ids.includes(lessonId));
  dropWhere('notifications', ({ lesson }) => ids.includes(lesson?.id));
  dropWhere('lessons', ({ id }) => ids.includes(id));
}
route('DELETE', '/courses/:id', ({ user, id }) => {
  need(user, 'admin');
  find(db.courses, id);
  if (db.enrollments.some(({ courseId }) => courseId === id)) throw inUse('Khóa học đã có đăng ký hoặc dữ liệu học tập nên không xóa được. Hãy chuyển sang ngừng hoạt động.');
  dropLessons(db.lessons.filter(({ courseId }) => courseId === id).map((lesson) => lesson.id));
  dropWhere('teachers', ({ courseId }) => courseId === id);
  dropWhere('notifications', ({ course }) => course.id === id);
  dropWhere('courses', (course) => course.id === id);
});
route('GET', '/courses/:id/thumbnail', ({ user, id }) => (courseFor(user, id), file(db.files.get(id), 'image/png')));
const publicCourses = () => db.courses.filter(({ status, isPublic }) => status === 'active' && isPublic);
route('GET', '/public/courses', ({ query }) => paginate(publicCourses().filter(({ name, code }) => matches(query, name, code)).map(toPublicCourse), query), true);
route('GET', '/public/courses/:id', ({ id }) => ({ data: toPublicCourse(find(publicCourses(), id)) }), true);
route('GET', '/public/courses/:id/thumbnail', ({ id }) => file(db.files.get(find(publicCourses(), id).id), 'image/png'), true);

route('GET', '/courses/:id/lessons', ({ user, id }) => {
  courseFor(user, id);
  const rows = user.role === 'admin' ? db.lessons.filter(({ courseId }) => courseId === id).sort((a, b) => a.position - b.position) : activeLessons(id);
  return { data: rows.map((lesson) => toLessonItem(lesson, user)) };
});
route('POST', '/courses/:id/lessons', ({ user, id, body }) => (need(user, 'admin'), { status: 201, data: toLesson(addLesson(find(db.courses, id), body.title, body), user) }));
route('PUT', '/courses/:id/lessons/order', ({ user, id, body }) => {
  need(user, 'admin');
  const rows = db.lessons.filter(({ courseId }) => courseId === id);
  reorder(rows, body.lessonIds);
  return { data: rows.sort((a, b) => a.position - b.position).map((lesson) => toLessonItem(lesson, user)) };
});
route('GET', '/lessons/:id', ({ user, id }) => {
  const lesson = lessonFor(user, id);
  const key = `${user.id}:${id}`;
  if (user.role === 'student' && !db.views.has(key)) db.views.set(key, now());
  return { data: toLesson(lesson, user) };
});
route('PATCH', '/lessons/:id', ({ user, id, body }) => (need(user, 'admin'), { data: toLesson(Object.assign(find(db.lessons, id), body), user) }));
route('DELETE', '/lessons/:id', ({ user, id }) => {
  need(user, 'admin');
  const { courseId } = find(db.lessons, id);
  if ([...db.views.keys()].some((key) => key.endsWith(`:${id}`)) || db.attempts.some(({ lessonId }) => lessonId === id)) throw inUse('Bài đã có học sinh học nên không xóa được. Hãy ngừng dùng bài.');
  dropLessons([id]);
  db.lessons.filter((lesson) => lesson.courseId === courseId).sort((a, b) => a.position - b.position).forEach((lesson, index) => { lesson.position = index + 1; });
});
route('POST', '/lessons/:id/open', ({ user, id }) => {
  need(user, 'teacher');
  const lesson = lessonFor(user, id);
  if (!lesson.openedAt) {
    Object.assign(lesson, { openedAt: now(), openedBy: pick(user, ['id', 'fullName']) });
    notify('lesson_opened', grantedStudents(lesson.courseId), find(db.courses, lesson.courseId), { lesson });
  }
  return { data: toLessonItem(lesson, user) };
});
route('POST', '/lessons/:id/assets', ({ user, id, body, upload }) => {
  need(user, 'admin');
  find(db.lessons, id);
  const asset = { id: randomUUID(), lessonId: id, mime: null, size: null, externalUrl: null };
  if (upload) {
    const kind = upload.type.split('/')[0];
    Object.assign(asset, { type: ['image', 'video'].includes(kind) ? kind : 'document', name: upload.fields.name ?? upload.filename, mime: upload.type, size: upload.body.length });
    db.files.set(asset.id, upload.body);
  } else Object.assign(asset, body);
  db.assets.push(asset);
  return { status: 201, data: toAsset(asset) };
});
route('PUT', '/lessons/:id/assets/order', ({ user, id, body }) => {
  need(user, 'admin');
  find(db.lessons, id);
  const rows = db.assets.filter(({ lessonId }) => lessonId === id);
  if (body.assetIds.length !== rows.length || !rows.every((asset) => body.assetIds.includes(asset.id))) throw invalid('assetIds', 'Danh sách phải gồm đủ mọi tệp của bài, không trùng.');
  dropWhere('assets', ({ lessonId }) => lessonId === id);
  db.assets.push(...body.assetIds.map((assetId) => find(rows, assetId)));
});
route('PATCH', '/assets/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const asset = find(db.assets, id);
  if (body.externalUrl && asset.type !== 'video_link') throw invalid('externalUrl', 'Chỉ link video mới đổi được địa chỉ.');
  return { data: toAsset(Object.assign(asset, body)) };
});
route('DELETE', '/assets/:id', ({ user, id }) => {
  need(user, 'admin');
  db.assets.splice(db.assets.indexOf(find(db.assets, id)), 1);
});
route('GET', '/assets/:id/content', ({ user, id }) => {
  const asset = find(db.assets, id);
  lessonFor(user, asset.lessonId);
  if (!db.files.has(id)) throw notFound();
  return file(db.files.get(id), asset.mime);
});

route('GET', '/courses/:id/teachers', ({ user, id }) => (need(user, 'admin'), { data: db.teachers.filter(({ courseId }) => courseId === id).map(({ teacherId, grantedAt }) => ({ teacher: toPerson(teacherId), grantedAt })) }));
route('POST', '/courses/:id/teachers', ({ user, id, body }) => {
  need(user, 'admin');
  if (db.teachers.some((item) => item.courseId === id && item.teacherId === body.teacherId)) throw conflict('Giáo viên đã được phân công.');
  db.teachers.push({ courseId: id, teacherId: body.teacherId, grantedAt: now() });
  return { status: 201, data: { teacher: toPerson(body.teacherId), grantedAt: now() } };
});
route('DELETE', '/courses/:id/teachers/:teacherId', ({ user, id, teacherId }) => {
  need(user, 'admin');
  db.teachers = db.teachers.filter((item) => item.courseId !== id || item.teacherId !== teacherId);
});

route('GET', '/enrollments', ({ user, query }) => {
  need(user, 'admin');
  const rows = db.enrollments.map(toEnrollment).filter(({ student, course, status }) => matches(query, student.fullName, student.email, student.username) && same(query, 'courseId', course.id) && same(query, 'studentId', student.id) && same(query, 'status', status));
  return paginate(rows, query);
});
route('POST', '/enrollments', ({ user, body }) => {
  need(user, 'admin');
  if (db.enrollments.some((item) => item.studentId === body.studentId && item.courseId === body.courseId)) throw conflict('Học sinh đã đăng ký khóa học này.');
  const item = { id: randomUUID(), ...pick(body, ['studentId', 'courseId']), status: 'pending', grantedAt: null, revokedAt: null, createdAt: now(), updatedAt: now() };
  db.enrollments.push(item);
  return { status: 201, data: toEnrollment(item) };
});
const TRANSITIONS = { pending: ['confirmed', 'granted', 'rejected', 'cancelled'], confirmed: ['granted', 'cancelled'], granted: ['revoked'], revoked: ['granted'], rejected: ['pending'], cancelled: ['pending'] };
route('PATCH', '/enrollments/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const item = find(db.enrollments, id);
  if (!TRANSITIONS[item.status].includes(body.status)) throw new HttpError(409, 'INVALID_TRANSITION', 'Không thể chuyển sang trạng thái này.');
  Object.assign(item, { status: body.status, updatedAt: now() }, body.status === 'granted' && { grantedAt: now(), revokedAt: null }, body.status === 'revoked' && { revokedAt: now() });
  if (body.status === 'granted') notify('course_granted', [item.studentId], find(db.courses, item.courseId));
  return { data: toEnrollment(item) };
});
route('DELETE', '/enrollments/:id', ({ user, id }) => {
  need(user, 'admin');
  if (find(db.enrollments, id).grantedAt) throw inUse('Đăng ký đã từng được cấp quyền nên phải giữ lại lịch sử. Hãy thu hồi quyền.');
  dropWhere('enrollments', (item) => item.id === id);
});

const courseRef = (courseId) => {
  const course = db.courses.find(({ id }) => id === courseId);
  return course ? pick(course, ['id', 'code', 'name']) : null;
};
function addConsultation(body) {
  const item = { id: randomUUID(), ...pick(body, ['parentName', 'studentName', 'phone']), email: body.email || null, message: body.message ?? '', course: courseRef(body.courseId), status: body.status ?? 'new', note: body.note ?? '', createdAt: now(), updatedAt: now() };
  db.consultations.push(item);
  return item;
}
route('POST', '/public/consultation-requests', ({ body }) => {
  addConsultation({ ...body, status: 'new', note: '' });
  return { status: 201, data: { received: true } };
}, true);
route('GET', '/consultation-requests', ({ user, query }) => {
  need(user, 'admin');
  return paginate(db.consultations.filter((item) => matches(query, item.parentName, item.studentName, item.phone, item.email) && same(query, 'status', item.status)), query);
});
route('PATCH', '/consultation-requests/:id', ({ user, id, body }) => {
  need(user, 'admin');
  const { courseId, ...fields } = body;
  return { data: Object.assign(find(db.consultations, id), fields, courseId !== undefined && { course: courseRef(courseId) }, { updatedAt: now() }) };
});
route('POST', '/consultation-requests', ({ user, body }) => (need(user, 'admin'), { status: 201, data: addConsultation(body) }));
route('DELETE', '/consultation-requests/:id', ({ user, id }) => {
  need(user, 'admin');
  find(db.consultations, id);
  dropWhere('consultations', (item) => item.id === id);
});

route('GET', '/lessons/:id/questions', ({ user, id }) => (need(user, 'admin'), { data: db.questions.filter(({ lessonId }) => lessonId === id).sort((a, b) => a.position - b.position) }));
route('POST', '/lessons/:id/questions', ({ user, id, body }) => {
  need(user, 'admin');
  checkQuestion(body);
  const correct = body.options.findIndex(({ isCorrect }) => isCorrect);
  return { status: 201, data: addQuestion(find(db.lessons, id), body.type, body.prompt, body.points, body.options.map(({ content }) => content), correct, body.isActive ?? true) };
});
route('PUT', '/lessons/:id/questions/order', ({ user, id, body }) => {
  need(user, 'admin');
  const rows = db.questions.filter(({ lessonId }) => lessonId === id);
  reorder(rows, body.questionIds);
  return { data: rows.sort((a, b) => a.position - b.position) };
});
route('PATCH', '/questions/:id', ({ user, id, body }) => {
  need(user, 'admin');
  checkQuestion(body);
  const options = body.options?.map((option, index) => ({ id: randomUUID(), ...option, position: index + 1 }));
  return { data: Object.assign(find(db.questions, id), body, options && { options }) };
});
route('DELETE', '/questions/:id', ({ user, id }) => {
  need(user, 'admin');
  db.questions.splice(db.questions.indexOf(find(db.questions, id)), 1);
});
route('GET', '/lessons/:id/quiz', ({ user, id }) => {
  need(user, 'student');
  const lesson = lessonFor(user, id);
  return { data: { lessonId: id, lessonTitle: lesson.title, questions: activeQuestions(id).map((question) => ({ ...pick(question, ['id', 'type', 'prompt', 'points']), hasImage: false, matches: [], options: question.options.map((option) => pick(option, ['id', 'content'])) })) } };
});
route('POST', '/lessons/:id/attempts', ({ user, id, body }) => {
  need(user, 'student');
  const lesson = lessonFor(user, id);
  if (!db.views.has(`${user.id}:${id}`)) throw new HttpError(409, 'LESSON_NOT_VIEWED', 'Em cần xem bài học trước khi nộp bài.');
  return { status: 201, data: toAttemptDetail(submit(user, lesson, body.answers)) };
});
route('GET', '/lessons/:id/attempts', ({ user, id, query }) => {
  lessonFor(user, id);
  return { data: attemptsOf(targetStudent(user, query), id).map(toAttempt) };
});
route('GET', '/attempts/:id', ({ user, id }) => {
  const attempt = find(db.attempts, id);
  lessonFor(user, attempt.lessonId);
  if (user.role === 'student' && attempt.studentId !== user.id) throw forbidden();
  return { data: toAttemptDetail(attempt) };
});

route('GET', '/courses/:id/students', ({ user, id, query }) => {
  need(user, 'admin', 'teacher');
  courseFor(user, id);
  const statuses = user.role === 'admin' && query.get('includeRevoked') === 'true' ? ['granted', 'revoked'] : ['granted'];
  const rows = db.enrollments
    .filter((item) => item.courseId === id && statuses.includes(item.status))
    .map((item) => ({ student: toPerson(item.studentId), enrollmentStatus: item.status, progress: summaryOf(item.studentId, id), averageBestPercent: averageBest(item.studentId, id) }))
    .filter(({ student, progress: { completedLessons, totalLessons } }) => {
      const state = completedLessons === 0 ? 'not_started' : completedLessons === totalLessons ? 'completed' : 'in_progress';
      return matches(query, student.fullName, student.email, student.username) && same(query, 'progress', state);
    });
  return paginate(rows, query);
});
route('GET', '/courses/:id/progress', ({ user, id, query }) => {
  const course = courseFor(user, id);
  const studentId = targetStudent(user, query);
  const lessons = activeLessons(id).map((lesson) => ({
    lessonId: lesson.id, ...pick(lesson, ['title', 'position']), isOpen: Boolean(lesson.openedAt), hasQuiz: activeQuestions(lesson.id).length > 0, status: statusOf(studentId, lesson),
    firstViewedAt: db.views.get(`${studentId}:${lesson.id}`) ?? null, completedAt: completedAt(studentId, lesson), attemptCount: attemptsOf(studentId, lesson.id).length, best: toAttempt(bestOf(studentId, lesson.id)),
  }));
  return { data: { course: pick(course, ['id', 'code', 'name']), student: pick(find(db.users, studentId), ['id', 'fullName']), summary: summaryOf(studentId, id), lessons } };
});
route('GET', '/courses/:id/lesson-stats', ({ user, id }) => {
  need(user, 'admin', 'teacher');
  courseFor(user, id);
  const students = grantedStudents(id);
  return { data: { studentCount: students.length, lessons: activeLessons(id).map((lesson) => {
    const best = students.map((studentId) => bestOf(studentId, lesson.id)).filter(Boolean);
    return { ...pick(lesson, ['id', 'title', 'position']), isOpen: Boolean(lesson.openedAt), hasQuiz: activeQuestions(lesson.id).length > 0, completedCount: students.filter((studentId) => completedAt(studentId, lesson)).length, attemptedCount: best.length, averageBestPercent: average(best.map((item) => ratio(item) * 100)) };
  }) } };
});
const courseAverage = (id) => average(grantedStudents(id).map((studentId) => summaryOf(studentId, id).completionPercent)) ?? 0;
route('GET', '/dashboard', ({ user }) => {
  if (user.role === 'admin') {
    const active = db.courses.filter(({ status }) => status === 'active');
    const count = (role) => db.users.filter((item) => item.role === role).length;
    return { data: { role: 'admin', studentCount: count('student'), teacherCount: count('teacher'), courseCount: db.courses.length, activeCourseCount: active.length, grantedCount: db.enrollments.filter(({ status }) => status === 'granted').length, averageCompletionPercent: average(active.map(({ id }) => courseAverage(id))) ?? 0, courses: active.map((course) => ({ ...pick(course, ['id', 'code', 'name']), studentCount: grantedStudents(course.id).length, averageCompletionPercent: courseAverage(course.id) })).sort((a, b) => b.studentCount - a.studentCount).slice(0, 10) } };
  }
  if (user.role === 'teacher') {
    return { data: { role: 'teacher', courses: db.teachers.filter(({ teacherId }) => teacherId === user.id).map(({ courseId }) => {
      const lessons = activeLessons(courseId);
      return { ...pick(find(db.courses, courseId), ['id', 'code', 'name']), studentCount: grantedStudents(courseId).length, totalLessons: lessons.length, openedLessons: lessons.filter(({ openedAt }) => openedAt).length, averageCompletionPercent: courseAverage(courseId), averageBestPercent: average(grantedStudents(courseId).map((id) => averageBest(id, courseId)).filter((value) => value !== null)) };
    }) } };
  }
  const courses = db.courses.filter(({ id, status }) => status === 'active' && grantedStudents(id).includes(user.id));
  const lessonsById = new Map(courses.flatMap((course) => activeLessons(course.id).map((lesson) => [lesson.id, { lesson, course }])));
  return { data: {
    role: 'student',
    courses: courses.map((course) => {
      const lessons = activeLessons(course.id);
      return { ...pick(course, ['id', 'code', 'name', 'hasThumbnail']), progress: summaryOf(user.id, course.id), openLessons: lessons.filter((lesson) => statusOf(user.id, lesson) === 'open').map((lesson) => pick(lesson, ['id', 'title', 'position'])), lockedLessonCount: lessons.filter(({ openedAt }) => !openedAt).length };
    }),
    recentAttempts: db.attempts.filter((item) => item.studentId === user.id && lessonsById.has(item.lessonId)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 5).map((item) => ({ attemptId: item.id, lessonId: item.lessonId, lessonTitle: lessonsById.get(item.lessonId).lesson.title, courseName: lessonsById.get(item.lessonId).course.name, ...pick(item, ['score', 'maxScore', 'submittedAt']), isOpen: true })),
  } };
});

function parseMultipart(raw, contentType) {
  const boundary = Buffer.from(`--${contentType.match(/boundary=(.+)$/)[1]}`);
  const upload = { fields: {} };
  let start = raw.indexOf(boundary);
  while (start !== -1) {
    const end = raw.indexOf(boundary, start + boundary.length);
    if (end === -1) break;
    const part = raw.subarray(start + boundary.length + 2, end - 2);
    const split = part.indexOf('\r\n\r\n');
    const head = part.subarray(0, split).toString();
    const body = part.subarray(split + 4);
    const filename = head.match(/filename="([^"]*)"/)?.[1];
    if (filename === undefined) upload.fields[head.match(/name="([^"]*)"/)[1]] = body.toString();
    else Object.assign(upload, { filename, type: head.match(/Content-Type: (.+)/)?.[1].trim() ?? 'application/octet-stream', body });
    start = end;
  }
  return upload;
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, 'FILE_TOO_LARGE', 'Tệp quá lớn.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://mock');
  if (url.pathname === '/health') return { status: 200, raw: { status: 'ok' } };
  if (req.method !== 'GET' && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(req.headers.origin ?? '')) throw new HttpError(403, 'INVALID_ORIGIN', 'Nguồn yêu cầu không hợp lệ.');
  const matched = routes.map((item) => ({ ...item, match: url.pathname.match(item.pattern) })).find(({ method, match }) => match && method === req.method);
  if (!matched) throw notFound();
  const sid = req.headers.cookie?.match(/__Host-sid=([^;]+)/)?.[1];
  const user = db.users.find(({ id }) => id === db.sessions.get(sid));
  if (!user && !matched.isPublic) throw new HttpError(401, 'UNAUTHENTICATED', 'Phiên đăng nhập đã hết hạn.');
  const raw = await readBody(req);
  const type = req.headers['content-type'] ?? '';
  const isMultipart = type.startsWith('multipart/form-data');
  return matched.handler({ ...matched.match.groups, req, res, user, sid, query: url.searchParams, upload: isMultipart ? parseMultipart(raw, type) : null, body: !isMultipart && raw.length ? JSON.parse(raw) : {} });
}

seed();
createServer(async (req, res) => {
  try {
    const result = await handle(req, res);
    if (!result) return res.writeHead(204).end();
    if (result.file) return res.writeHead(200, { 'Content-Type': result.type }).end(result.file);
    const { status = 200, raw, ...body } = result;
    return res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(raw ?? body));
  } catch (error) {
    if (!error.status) console.error(error);
    const { status = 500, code = 'INTERNAL', message, details } = error;
    return res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: { code, message, details } }));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`API giả lập: http://localhost:${PORT} (admin, giaovien, hocsinh / ${PASSWORD})`));
