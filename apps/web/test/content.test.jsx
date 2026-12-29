import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { checkFile, ASSET_RULES } from '../src/components/file-upload.jsx';
import { MarkdownView } from '../src/components/markdown-view.jsx';
import { splitErrors } from '../src/utils/form-errors.js';
import { toEmbedUrl } from '../src/utils/video-embed.js';

test('markdown không tạo HTML thô và chặn link javascript', () => {
  const { container } = render(
    <MarkdownView>
      {'# Tiêu đề\n\n<script>window.x = 1</script>\n\n<img src=x onerror="alert(1)">\n\n[xấu](javascript:alert(1)) [tốt](https://example.com) [ẩn](JaVaScRiPt:alert(1)) ![ảnh](javascript:alert(2)) [dữ liệu](data:text/html,x)'}
    </MarkdownView>,
  );
  expect(container.querySelector('script, img, [onerror]')).toBeNull();
  expect(container.innerHTML).not.toMatch(/javascript:|data:/i);
  const links = screen.getAllByRole('link');
  expect(links).toHaveLength(1);
  expect(links[0]).toHaveAttribute('rel', 'noopener noreferrer');
  expect(screen.getByRole('heading', { level: 2, name: 'Tiêu đề' })).toBeInTheDocument();
});

test('chỉ nhúng video từ YouTube và Vimeo', () => {
  expect(toEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
  expect(toEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
  expect(toEmbedUrl('https://vimeo.com/76979871')).toBe('https://player.vimeo.com/video/76979871');
  for (const url of ['http://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=../../x', 'javascript:alert(1)', 'https://example.com/a.mp4']) {
    expect(toEmbedUrl(url)).toBeNull();
  }
});

test('ghép lỗi của API vào ô nhập, lỗi lạ hiện chung', () => {
  const error = { message: 'Dữ liệu chưa hợp lệ.', details: [{ field: 'options.0.content', message: 'Thiếu nội dung.' }, { field: 'khac', message: 'Lỗi khác.' }] };
  expect(splitErrors(error, ['options'])).toEqual({ fields: { options: 'Thiếu nội dung.' }, form: 'Lỗi khác.' });
  expect(splitErrors({ message: 'Trùng mã.', details: [] }, ['code'])).toEqual({ fields: {}, form: 'Trùng mã.' });
  expect(splitErrors(null, [])).toEqual({ fields: {}, form: null });
});

test('kiểm tra loại và dung lượng tệp trước khi tải', () => {
  const file = (name, megabytes) => ({ name, size: megabytes * 1024 * 1024 });
  expect(checkFile(file('a.PNG', 5), ASSET_RULES)).toBeNull();
  expect(checkFile(file('a.png', 6), ASSET_RULES)).toContain('5 MB');
  expect(checkFile(file('a.mp4', 499), ASSET_RULES)).toBeNull();
  expect(checkFile(file('a.exe', 1), ASSET_RULES)).toContain('Không hỗ trợ');
});
