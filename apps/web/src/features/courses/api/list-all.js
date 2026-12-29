const PAGE_SIZE = 100;

export async function listAll(fetchPage, params, signal) {
  const load = (page) => fetchPage({ ...params, page, pageSize: PAGE_SIZE }, signal);
  const first = await load(1);
  const pageCount = Math.ceil(first.meta.total / PAGE_SIZE);
  const others = await Promise.all(Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) => load(index + 2)));
  return [first, ...others].flatMap(({ data }) => data);
}
