export function messageOf(error, formMessage) {
  if (error?.code === 'RATE_LIMITED' && error.retryAfter) {
    return `${error.message} Thử lại sau khoảng ${Math.ceil(error.retryAfter / 60)} phút.`;
  }
  return formMessage;
}
