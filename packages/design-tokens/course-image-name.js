const RULES = [
  ['3d', /3d/i],
  ['app', /ứng dụng số|web app/i],
  ['coding', /lập trình|scratch|python|c\+\+/i],
  ['robotics', /robo|iot/i],
  ['ai', /(^|[^\p{L}])ai([^\p{L}]|$)|tech4changes/iu],
  ['design', /thiết kế|canva/i],
];

// Ảnh minh họa cho khóa chưa có ảnh riêng, chọn theo tên rồi đến danh mục.
export function courseImageName({ name = '', category }) {
  const match = (text) => RULES.find(([, pattern]) => pattern.test(text))?.[0];
  return match(name) ?? match(category ?? '') ?? 'digital';
}
