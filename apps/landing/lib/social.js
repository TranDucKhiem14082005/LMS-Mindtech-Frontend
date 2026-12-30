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

export function splitSocial({ facebook, facebookName, extras }) {
  const social = facebook ? [{ id: 'facebook', name: 'Facebook', detail: facebookName, link: facebook }] : [];
  const others = [];
  for (const extra of extras) {
    const network = networkOf(extra.link);
    if (!network) others.push(extra);
    else social.push({ ...network, detail: extra.text || (extra.title.toLowerCase() === network.name.toLowerCase() ? '' : extra.title), link: extra.link });
  }
  return { social, others };
}
