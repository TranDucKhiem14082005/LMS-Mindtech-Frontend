// Chỉ nạp khi chọn giao diện theo thiết bị, chạy trước khi vẽ trang để không chớp trắng.
if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
