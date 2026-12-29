const TIMEOUT_MS = 5000;

export function createPublicApi(baseUrl) {
  async function request(path) {
    try {
      const response = await fetch(`${baseUrl}/api/v1/public${path}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.status === 404 || response.status === 400) return { status: 'not-found' };
      if (!response.ok) return { status: 'error' };
      return { status: 'ok', ...(await response.json()) };
    } catch {
      return { status: 'error' };
    }
  }

  return {
    getCourses({ page = 1, pageSize = 12, q = '' } = {}) {
      const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (q) query.set('q', q);
      return request(`/courses?${query}`);
    },
    getSiteContent: () => request('/site-content'),
    getCourse: (id) => request(`/courses/${encodeURIComponent(id)}`),
  };
}
