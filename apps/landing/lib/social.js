const NETWORKS = [
  ['facebook', 'Facebook', ['facebook.com', 'fb.com']],
  ['messenger', 'Messenger', ['messenger.com', 'm.me']],
  ['zalo', 'Zalo', ['zalo.me']],
  ['youtube', 'YouTube', ['youtube.com', 'youtu.be']],
  ['tiktok', 'TikTok', ['tiktok.com']],
  ['instagram', 'Instagram', ['instagram.com']],
];

export function networkOf(link) {
  if (!URL.canParse(link)) return null;
  const { hostname } = new URL(link);
  const found = NETWORKS.find(([, , hosts]) => hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`)));
  return found ? { id: found[0], name: found[1] } : null;
}

// Chân trang chỉ hiện biểu tượng, name là tên đọc cho trình đọc màn hình và chú thích khi rê chuột.
export function splitSocial({ facebook, extras }) {
  const social = facebook ? [{ id: 'facebook', name: 'Facebook', link: facebook }] : [];
  const others = [];
  for (const extra of extras) {
    const network = networkOf(extra.link);
    if (network) social.push({ id: network.id, name: extra.title || network.name, link: extra.link });
    else others.push(extra);
  }
  return { social, others };
}
