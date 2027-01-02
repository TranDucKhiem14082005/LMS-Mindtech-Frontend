import { t } from '../i18n/i18n.js';

const BASE = '/api/v1';
const GENERIC_MESSAGE = t('Có lỗi xảy ra. Vui lòng thử lại.');
const NETWORK_MESSAGE = t('Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.');

export class ApiError extends Error {
  constructor({ status = 0, code = 'UNKNOWN', message = GENERIC_MESSAGE, details = [], retryAfter = null }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

const unauthenticatedListeners = new Set();

export function onUnauthenticated(listener) {
  unauthenticatedListeners.add(listener);
  return () => unauthenticatedListeners.delete(listener);
}

export function toQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

function parseJson(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function toResult(status, text, retryAfter) {
  const body = parseJson(text);
  if (status >= 200 && status < 300) return body;

  const payload = body?.error ?? {};
  const error = new ApiError({
    status,
    code: payload.code ?? (status === 413 ? 'FILE_TOO_LARGE' : 'UNKNOWN'),
    message: payload.message ?? (status === 413 ? t('Tệp quá lớn.') : GENERIC_MESSAGE),
    details: Array.isArray(payload.details) ? payload.details : [],
    retryAfter: retryAfter ? Number(retryAfter) || null : null,
  });
  if (status === 401 && error.code !== 'INVALID_CREDENTIALS') {
    unauthenticatedListeners.forEach((listener) => listener());
  }
  throw error;
}

async function send(method, path, { body, signal, keepalive, read = (response) => response.text() } = {}) {
  try {
    const response = await fetch(`${BASE}${path}`, {
      method,
      signal,
      keepalive,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { response, content: await read(response) };
  } catch (cause) {
    if (cause?.name === 'AbortError') throw cause;
    throw new ApiError({ code: 'NETWORK_ERROR', message: NETWORK_MESSAGE });
  }
}

async function request(method, path, options) {
  const { response, content } = await send(method, path, options);
  return toResult(response.status, content, response.headers.get('Retry-After'));
}

function fileNameOf(response) {
  const header = response.headers.get('Content-Disposition') ?? '';
  const encoded = header.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  try {
    if (encoded) return decodeURIComponent(encoded);
  } catch {
    // Tên mã hóa sai thì dùng tên thường bên dưới.
  }
  return header.match(/filename="?([^";]+)"?/i)?.[1] ?? null;
}

async function download(path, options) {
  const read = (response) => (response.ok ? response.blob() : response.text());
  const { response, content } = await send('GET', path, { ...options, read });
  if (!response.ok) toResult(response.status, content, response.headers.get('Retry-After'));
  return { blob: content, fileName: fileNameOf(response) };
}

function upload(method, path, formData, { onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, `${BASE}${path}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      try {
        resolve(toResult(xhr.status, xhr.responseText, xhr.getResponseHeader('Retry-After')));
      } catch (error) {
        reject(error);
      }
    };
    xhr.onerror = () => reject(new ApiError({ code: 'NETWORK_ERROR', message: NETWORK_MESSAGE }));
    xhr.onabort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal?.addEventListener('abort', () => xhr.abort());
    xhr.send(formData);
  });
}

export const api = {
  get: (path, options) => request('GET', path, options),
  post: (path, body, options) => request('POST', path, { ...options, body }),
  put: (path, body, options) => request('PUT', path, { ...options, body }),
  patch: (path, body, options) => request('PATCH', path, { ...options, body }),
  delete: (path, options) => request('DELETE', path, options),
  upload,
  download,
};

export const unwrap = (body) => body.data;
