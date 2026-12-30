import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ScrollStrip } from '../src/components/scroll-strip.jsx';

const sizes = { clientWidth: 300, scrollWidth: 900 };

test('hàng tab cuộn: chỉ hiện mũi tên ở phía còn mục bị khuất', () => {
  const { container } = render(
    <ScrollStrip aria-label="Các trang" current="a">
      <a href="#a" aria-current="page">Trang A</a>
      <a href="#b">Trang B</a>
    </ScrollStrip>,
  );
  const track = screen.getByRole('navigation', { name: 'Các trang' });
  const arrows = () => container.querySelectorAll('button').length;
  expect(arrows()).toBe(0);

  Object.entries(sizes).forEach(([key, value]) => Object.defineProperty(track, key, { value }));
  fireEvent.scroll(track);
  expect(arrows()).toBe(1);

  track.scrollLeft = 200;
  fireEvent.scroll(track);
  expect(arrows()).toBe(2);

  track.scrollLeft = 600;
  fireEvent.scroll(track);
  expect(arrows()).toBe(1);
  expect(screen.queryByRole('button')).toBeNull();
});
