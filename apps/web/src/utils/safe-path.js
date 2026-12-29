export function safeInternalPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) return null;
  if (value.startsWith('//') || /[\\\u0000-\u001f]/.test(value)) return null;
  const url = new URL(value, 'http://internal.invalid');
  if (url.origin !== 'http://internal.invalid') return null;
  return url.pathname + url.search + url.hash;
}
