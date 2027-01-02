import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, test, vi } from 'vitest';
import { ToastProvider } from '../src/components/toast.jsx';
import { StudentProgressList } from '../src/features/progress/components/student-progress-list.jsx';
import { createQueryClient } from '../src/services/query-client.js';
import { apiError, data, list, mockApi, renderApp, USERS } from './render-app.jsx';

const AT = '2026-12-01T03:00:00.000Z';
const hoa = { id: 'u-teacher', fullName: 'Cô Hoa', email: null, username: 'cohoa' };
const course = { id: 'c1', code: 'RBS', name: 'Robotics Beta Set', status: 'active', classCount: 1, activeClassCount: 1, studentCount: 12, lessonCount: 1 };
const courseClass = (extra) => ({
  id: 'k1', name: 'Lớp 1', status: 'active', startDate: '2026-12-01', endDate: null, note: '', course: { id: 'c1', code: 'RBS', name: 'Robotics Beta Set', status: 'active' }, teachers: [hoa],
  lessonCount: 1, openedLessonCount: 0, studentCount: 12, averageCompletionPercent: 40, averageBestPercent: null, createdAt: AT, ...extra,
});
const LESSON = { id: 'l1', courseId: 'c1', courseName: 'Robotics Beta Set', title: 'Cảm biến', position: 1, hasQuiz: true, isActive: true, completeOnView: false };
const student = { student: { id: 's1', fullName: 'Bé An', email: null, username: 'bean' }, enrollmentId: 'e1', enrollmentStatus: 'granted', class: { id: 'k1', name: 'Lớp 1', status: 'active' }, progress: { totalLessons: 1, openedLessons: 1, completedLessons: 0, completionPercent: 0 }, averageBestPercent: 80 };

function setup(path, { openResult, status = 'active', ...handlers } = {}) {
  let isOpen = false;
  const opening = () => ({ isOpen, openedAt: isOpen ? AT : null, openedBy: isOpen ? { id: hoa.id, fullName: hoa.fullName } : null });
  const lesson = () => ({ ...LESSON, ...opening(), openClassCount: Number(isOpen) });
  const calls = mockApi({
    'GET /auth/session': data(USERS.teacher),
    'GET /classes/k1': () => data(courseClass({ status, openedLessonCount: Number(isOpen) })),
    'GET /courses/c1': data(course),
    'GET /courses/c1/classes': data([courseClass({ status })]),
    'GET /courses/c1/lessons': () => data([lesson()]),
    'GET /courses/c1/lesson-stats': () => data({ studentCount: 12, lessons: [{ id: 'l1', title: 'Cảm biến', position: 1, openClassCount: Number(isOpen), hasQuiz: true, completedCount: 3, attemptedCount: 4, averageBestPercent: 75 }] }),
    'GET /courses/c1/students': list([student]),
    'GET /lessons/l1': () =>
      data({ ...lesson(), content: 'Nội dung', practiceGuide: '', assets: [], slideDecks: [], canManageQuestions: false, classes: [{ id: 'k1', name: 'Lớp 1', status, ...opening() }, { id: 'k2', name: 'Lớp 2', status: 'finished', isOpen: false, openedAt: null, openedBy: null }] }),
    'POST /classes/k1/lessons/l1/open': () => {
      if (openResult) return openResult;
      isOpen = true;
      return data(lesson());
    },
    ...handlers,
  });
  return { calls, opens: () => calls.filter(({ method }) => method === 'POST'), ...renderApp(path) };
}

test('mở bài phải xác nhận, hộp thoại nêu tên bài, lớp và số học sinh', async () => {
  const { user, opens } = setup('/teacher/classes/k1');
  await user.click(await screen.findByRole('button', { name: 'Mở bài Cảm biến' }));
  const dialog = screen.getByRole('alertdialog', { name: 'Mở bài học?' });
  expect(dialog).toHaveTextContent('Bài Cảm biến sẽ mở cho 12 học sinh của Lớp 1, khóa Robotics Beta Set.');
  expect(opens()).toHaveLength(0);

  await user.click(within(dialog).getByRole('button', { name: 'Mở bài' }));
  expect(await screen.findByText('Đã mở bài "Cảm biến" cho Lớp 1.')).toBeInTheDocument();
  expect(opens().map(({ path }) => path)).toEqual(['/classes/k1/lessons/l1/open']);
  expect(await screen.findByText(/bởi Cô Hoa/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Mở bài Cảm biến' })).not.toBeInTheDocument();
});

test('hủy hoặc Escape thì không mở bài và trả focus về nút', async () => {
  const { user, opens } = setup('/teacher/classes/k1');
  const trigger = await screen.findByRole('button', { name: 'Mở bài Cảm biến' });
  await user.click(trigger);
  await user.click(screen.getByRole('button', { name: 'Hủy' }));
  expect(trigger).toHaveFocus();

  await user.click(trigger);
  fireEvent(screen.getByRole('alertdialog'), new Event('cancel', { cancelable: true }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  expect(trigger).toHaveFocus();
  expect(opens()).toHaveLength(0);
});

test('API từ chối thì hiện lỗi trong hộp thoại', async () => {
  const { user } = setup('/teacher/classes/k1', { openResult: apiError(409, 'CLASS_NOT_ACTIVE', 'Chỉ mở bài được cho lớp đang học.') });
  await user.click(await screen.findByRole('button', { name: 'Mở bài Cảm biến' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Mở bài' }));
  expect(await within(screen.getByRole('alertdialog')).findByRole('alert')).toHaveTextContent('Chỉ mở bài được cho lớp đang học');
});

test.each([
  ['upcoming', /Lớp chưa bắt đầu học nên chưa mở bài được/],
  ['finished', /Lớp đã kết thúc nên không mở thêm bài được/],
])('lớp %s: giải thích và không có nút mở bài', async (status, text) => {
  setup('/teacher/classes/k1', { status });
  expect(await screen.findByText(text)).toBeInTheDocument();
  expect(await screen.findByText('Cảm biến')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Mở bài/ })).not.toBeInTheDocument();
});

test('trang lớp: học sinh và thống kê chỉ lấy của lớp đó', async () => {
  const { user, calls } = setup('/teacher/classes/k1');
  await user.click(await screen.findByRole('link', { name: /^Học sinh/ }));
  expect(await screen.findByRole('link', { name: 'Bé An' })).toHaveAttribute('href', '/teacher/courses/c1/students/s1');
  expect(screen.queryByRole('columnheader', { name: 'Lớp' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'Thống kê bài' }));
  const table = within(await screen.findByRole('table', { name: 'Kết quả theo bài học' }));
  expect(table.getByText('3/12 học sinh')).toBeInTheDocument();
  expect(table.getByText('Chưa mở')).toBeInTheDocument();
  const scoped = calls.filter(({ path }) => /students|lesson-stats|lessons$/.test(path));
  expect(scoped.length).toBeGreaterThan(2);
  expect(scoped.every(({ query }) => query.classId === 'k1')).toBe(true);
});

test('trang khóa học: lộ trình chỉ xem, có danh sách lớp mình dạy', async () => {
  setup('/teacher/courses/c1');
  expect(await screen.findByRole('link', { name: 'Lớp 1' })).toHaveAttribute('href', '/teacher/classes/k1');
  expect(await screen.findByRole('link', { name: 'Cảm biến' })).toHaveAttribute('href', '/teacher/lessons/l1');
  expect(screen.queryByRole('button', { name: /^Mở bài/ })).not.toBeInTheDocument();
  expect(screen.queryByText(/Đăng ký|Cấp quyền|Thu hồi|Phân công/)).not.toBeInTheDocument();
});

test('trang bài học: mở riêng cho từng lớp, lớp đã kết thúc không có nút', async () => {
  const { user, opens } = setup('/teacher/lessons/l1?class=k1');
  expect(await screen.findByText('Lớp đã kết thúc nên không mở thêm bài được')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Mở bài cho Lớp 2' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Mở bài cho Lớp 1' }));
  const dialog = within(screen.getByRole('alertdialog'));
  expect(await dialog.findByText('12 học sinh')).toBeInTheDocument();
  await user.click(dialog.getByRole('button', { name: 'Mở bài' }));
  expect(await screen.findByText(/^Mở lúc .* bởi Cô Hoa$/)).toBeInTheDocument();
  expect(opens()).toHaveLength(1);
});

test('tổng quan: tách lớp theo trạng thái, khóa chưa có lớp ghi rõ', async () => {
  setup('/teacher', {
    'GET /dashboard': data({
      role: 'teacher',
      classes: [courseClass(), courseClass({ id: 'k2', name: 'Lớp 2', status: 'upcoming' }), courseClass({ id: 'k3', name: 'Lớp 3', status: 'finished' })],
      coursesWithoutClass: [{ id: 'c2', code: 'AI1', name: 'AI cơ bản' }],
    }),
  });
  const active = within(await screen.findByRole('region', { name: 'Lớp đang dạy' }));
  expect(active.getByRole('link', { name: 'Lớp 1' })).toHaveAttribute('href', '/teacher/classes/k1');
  expect(active.getByText('Đã mở 0/1 bài')).toBeInTheDocument();
  expect(active.queryByRole('link', { name: 'Lớp 2' })).not.toBeInTheDocument();
  expect(within(screen.getByRole('region', { name: 'Lớp sắp khai giảng' })).getByRole('link', { name: 'Lớp 2' })).toBeInTheDocument();
  expect(within(screen.getByRole('region', { name: 'Lớp đã kết thúc' })).getByRole('link', { name: 'Lớp 3' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'AI cơ bản' }).closest('li')).toHaveTextContent('Chưa có lớp');
});

test('danh sách học sinh dùng chung: lọc, xuất CSV cùng bộ lọc, có cột lớp và cột thao tác', async () => {
  URL.createObjectURL = vi.fn(() => 'blob:x');
  URL.revokeObjectURL = vi.fn();
  const calls = mockApi({ 'GET /courses/c1/students': list([{ ...student, class: null }]), 'GET /courses/c1/students/export': { file: 'csv' } });
  render(
    <QueryClientProvider client={createQueryClient()}>
      <ToastProvider>
        <MemoryRouter>
          <StudentProgressList courseId="c1" basePath="/admin/courses/c1/students" isAdmin unassigned renderActions={(row) => <button type="button">Xếp lớp {row.student.fullName}</button>} />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
  const user = userEvent.setup();
  expect(await screen.findByRole('button', { name: 'Xếp lớp Bé An' })).toBeInTheDocument();
  expect(screen.getByRole('cell', { name: 'Chưa xếp lớp' })).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Tiến trình', { selector: 'select' }), 'completed');
  await user.click(screen.getByRole('button', { name: 'Xuất CSV' }));
  await waitFor(() => expect(calls.at(-1).path).toBe('/courses/c1/students/export'));
  expect(calls.at(-1).query).toEqual({ unassigned: 'true', progress: 'completed' });
  expect(calls.at(-2).query).toMatchObject({ unassigned: 'true', progress: 'completed' });
});
