const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']);
const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

function parseHttps(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

export const isHttpsUrl = (value) => parseHttps(value) !== null;

export function toEmbedUrl(value) {
  const url = parseHttps(value);
  if (!url) return null;

  let youtubeId = null;
  if (url.hostname === 'youtu.be') youtubeId = url.pathname.slice(1).split('/')[0];
  if (YOUTUBE_HOSTS.has(url.hostname)) {
    youtubeId = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
  }
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) return `https://www.youtube-nocookie.com/embed/${youtubeId}`;

  if (VIMEO_HOSTS.has(url.hostname)) {
    const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([0-9a-f]+))?\/?$/);
    if (match) {
      const hash = match[2] ?? url.searchParams.get('h');
      const suffix = hash && /^[0-9a-f]+$/.test(hash) ? `?h=${hash}` : '';
      return `https://player.vimeo.com/video/${match[1]}${suffix}`;
    }
  }
  return null;
}
