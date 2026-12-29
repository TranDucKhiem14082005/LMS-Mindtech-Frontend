const first = (value) => (Array.isArray(value) ? value[0] : value);

export function readListParams(searchParams) {
  const page = Number.parseInt(first(searchParams.page), 10);
  return {
    page: Number.isInteger(page) && page > 0 && page < 10000 ? page : 1,
    q: (first(searchParams.q) ?? '').trim().slice(0, 100),
    group: first(searchParams.nhom) ?? '',
  };
}

export function listHref({ page = 1, q, group }) {
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (group) query.set('nhom', group);
  if (page > 1) query.set('page', String(page));
  const text = query.toString();
  return text ? `/khoa-hoc?${text}` : '/khoa-hoc';
}
