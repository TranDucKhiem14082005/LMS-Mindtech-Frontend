// Chạy trước khi vẽ trang để giao diện tối không chớp trắng. Cùng khóa lưu với src/features/account/appearance.js.
(function () {
  var root = document.documentElement;
  try {
    var saved = JSON.parse(localStorage.getItem('lms-appearance')) || {};
    var cookie = /(?:^|; )lms_theme=(\w+)/.exec(document.cookie);
    var theme = cookie ? cookie[1] : saved.theme;
    var isDark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    root.dataset.theme = isDark ? 'dark' : 'light';
    if (/(?:^|; )lms_language=en/.test(document.cookie)) root.lang = 'en';
    if (saved.textSize) root.dataset.textSize = saved.textSize;
    if (saved.reduceMotion) root.dataset.reduceMotion = 'true';
  } catch (error) {
    root.dataset.theme = 'light';
  }
})();
