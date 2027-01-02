import { expect, test } from 'vitest';
import { networkOf, splitSocial } from '../lib/social.js';

test('nhận ra mạng xã hội theo tên miền thật', () => {
  expect(networkOf('https://zalo.me/0384172272')).toEqual({ id: 'zalo', name: 'Zalo' });
  expect(networkOf('https://www.youtube.com/@mindtech')?.id).toBe('youtube');
  for (const link of ['', 'khong-phai-link', 'https://facebook.com.evil.test/a', 'https://notfacebook.com']) expect(networkOf(link)).toBeNull();
});

test('gộp mạng xã hội một nhóm, thông tin khác giữ ở phần liên hệ', () => {
  const tax = { icon: 'link', title: 'Mã số thuế', text: '123', link: '' };
  const { social, others } = splitSocial({
    facebook: 'https://www.facebook.com/a',
    facebookName: 'Trang của trung tâm',
    extras: [tax, { icon: 'chat', title: 'zalo', text: '', link: 'https://zalo.me/1' }, { icon: 'play', title: 'Kênh học thử', text: '', link: 'https://youtu.be/x' }],
  });
  expect(social.map(({ name, detail }) => [name, detail])).toEqual([['Facebook', 'Trang của trung tâm'], ['Zalo', ''], ['YouTube', 'Kênh học thử']]);
  expect(others).toEqual([tax]);
});

test('Facebook trống thì không có mục Facebook', () => {
  const zalo = { icon: 'chat', title: 'Zalo', text: '', link: 'https://zalo.me/1' };
  expect(splitSocial({ facebook: '', facebookName: 'A', extras: [] }).social).toEqual([]);
  expect(splitSocial({ facebook: '', facebookName: 'A', extras: [zalo] }).social.map(({ id }) => id)).toEqual(['zalo']);
});
