import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import '../src/pages/account/index.js';
import '../src/pages/admin/index.js';
import '../src/pages/student/index.js';
import '../src/pages/teacher/index.js';
import { App } from '../src/app.jsx';
import { routes } from '../src/routes/routes.jsx';

export const USERS = {
  admin: { id: 'u-admin', fullName: 'Quản Trị', email: 'admin@example.com', username: 'admin', role: 'admin', status: 'active', phone: null, hasAvatar: false },
  teacher: { id: 'u-teacher', fullName: 'Cô Hoa', email: null, username: 'cohoa', role: 'teacher', status: 'active', phone: null, hasAvatar: false },
  student: { id: 'u-student', fullName: 'Bé An', email: null, username: 'bean', role: 'student', status: 'active', phone: null, hasAvatar: false },
};

export const apiError = (status, code, message, details, headers) => ({ status, headers, body: { error: { code, message, details } } });
export const list = (data) => ({ body: { data, meta: { page: 1, pageSize: 20, total: data.length } } });
export const data = (value, status = 200) => ({ status, body: { data: value } });

const BACKGROUND = { 'GET /notifications/unread-count': data({ count: 0 }) };

export function mockApi(handlers) {
  const calls = [];
  const fetchMock = vi.fn(async (url, options = {}) => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    const method = options.method ?? 'GET';
    const path = pathname.replace('/api/v1', '');
    const body = options.body ? JSON.parse(options.body) : undefined;
    const key = `${method} ${path}`;
    if (!BACKGROUND[key]) calls.push({ method, path, query: Object.fromEntries(searchParams), body });
    const handler = handlers[key] ?? BACKGROUND[key];
    if (!handler) throw new Error(`Chưa giả lập ${method} ${path}`);
    const result = typeof handler === 'function' ? await handler({ body, query: searchParams }) : handler;
    const { status = 200, headers } = result;
    return new Response(status === 204 ? null : (result.file ?? JSON.stringify(result.body)), { status, headers });
  });
  vi.stubGlobal('fetch', fetchMock);
  return calls;
}

export function mockUpload(respond) {
  const uploads = [];
  vi.stubGlobal(
    'XMLHttpRequest',
    class {
      upload = {};
      open(method, url) {
        Object.assign(this, { method, path: url.replace('/api/v1', '') });
      }
      getResponseHeader() {
        return null;
      }
      send(form) {
        uploads.push({ method: this.method, path: this.path, file: form.get('file') });
        const { status = 200, body } = respond();
        Object.assign(this, { status, responseText: JSON.stringify(body) });
        queueMicrotask(() => this.onload());
      }
    },
  );
  return uploads;
}

export function renderApp(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return { user: userEvent.setup(), router, ...render(<App router={router} />) };
}
