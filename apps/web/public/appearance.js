// Chạy trước khi vẽ trang để giao diện tối không chớp trắng. Cùng khóa lưu với src/features/account/appearance.js.
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('lms-appearance')) || {};
    var isDark = saved.theme === 'dark' || (saved.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    root.dataset.theme = isDark ? 'dark' : 'light';
    if (saved.textSize) root.dataset.textSize = saved.textSize;
    if (saved.reduceMotion) root.dataset.reduceMotion = 'true';
  } catch (error) {
    document.documentElement.dataset.theme = 'light';
  }
})();
