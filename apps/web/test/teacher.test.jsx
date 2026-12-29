import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test } from 'vitest';
import { apiError, data, mockApi, renderApp, USERS } from './render-app.jsx';

function setup(openResult) {
  let isOpen = false;
  const lesson = () => ({ id: 'l1', courseId: 'c1', title: 'Cảm biến', position: 1, isOpen, openedAt: isOpen ? '2026-12-01T03:00:00.000Z' : null, openedBy: isOpen ? { id: 'u-teacher', fullName: 'Cô Hoa' } : null, hasQuiz: true, isActive: true, completeOnView: false });
  const calls = mockApi({
    'GET /auth/session': data(USERS.teacher),
    'GET /courses/c1': () => data({ id: 'c1', code: 'RBS', name: 'Robotics Beta Set', status: 'active', studentCount: 12, lessonCount: 1, openedLessonCount: Number(isOpen) }),
    'GET /courses/c1/lessons': () => data([lesson()]),
    'GET /courses/c1/lesson-stats': data({ studentCount: 12, lessons: [] }),
    'POST /lessons/l1/open': () => {
      if (openResult) return openResult;
      isOpen = true;
      return data(lesson());
    },
  });
  return { calls, opens: () => calls.filter(({ method }) => method === 'POST'), ...renderApp('/teacher/courses/c1') };
}

test('mở bài phải xác nhận, hộp thoại nêu tên bài và số học sinh', async () => {
  const { user, opens } = setup();
  await user.click(await screen.findByRole('button', { name: 'Mở bài Cảm biến' }));
  const dialog = screen.getByRole('alertdialog', { name: 'Mở bài học?' });
  expect(dialog).toHaveTextContent('Bài Cảm biến sẽ mở cho 12 học sinh');
  expect(opens()).toHaveLength(0);

  await user.click(within(dialog).getByRole('button', { name: 'Mở bài' }));
  expect(await screen.findByText('Đã mở bài "Cảm biến".')).toBeInTheDocument();
  expect(opens()).toHaveLength(1);
  expect(await screen.findByText(/bởi Cô Hoa/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Mở bài Cảm biến' })).not.toBeInTheDocument();
});

test('hủy hoặc Escape thì không mở bài và trả focus về nút', async () => {
  const { user, opens } = setup();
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
  const { user } = setup(apiError(403, 'FORBIDDEN', 'Bạn không còn quyền vào khóa học này.'));
  await user.click(await screen.findByRole('button', { name: 'Mở bài Cảm biến' }));
  await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Mở bài' }));
  expect(await within(screen.getByRole('alertdialog')).findByRole('alert')).toHaveTextContent('Bạn không còn quyền');
});

test('giáo viên không thấy chức năng cấp quyền', async () => {
  setup();
  await screen.findByText('Cảm biến');
  expect(screen.queryByText(/Đăng ký|Cấp quyền|Thu hồi|Phân công/)).not.toBeInTheDocument();
});
