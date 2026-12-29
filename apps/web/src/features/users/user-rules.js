export function passwordProblem(password) {
  if (!password) return 'Nhập mật khẩu.';
  const bytes = new TextEncoder().encode(password).length;
  if (bytes < 8) return 'Mật khẩu cần ít nhất 8 ký tự.';
  if (bytes > 72) return 'Mật khẩu quá dài.';
  return null;
}

export function userProblems(values) {
  const email = values.email.trim();
  const username = values.username.trim();
  return {
    fullName: !values.fullName.trim() && 'Nhập họ và tên.',
    email: !email && !username ? 'Nhập email hoặc tên tài khoản.' : email && !/^\S+@\S+\.\S+$/.test(email) && 'Email không đúng định dạng.',
    username: username && !/^[a-z0-9._-]{3,50}$/i.test(username) && 'Dùng 3-50 ký tự: chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang.',
  };
}
