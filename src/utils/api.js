const TMDB_KEY = '9fb76abe999b9cef9314ea81e5de2bcc';
const TMDB_BASE = 'https://api.themoviedb.org/3';

export const IMG = 'https://image.tmdb.org/t/p/';

export function isTV(item) {
  if (!item) return false;
  if (item.media_type === 'tv') return true;
  if (item.media_type === 'movie') return false;
  return item.first_air_date !== undefined && item.release_date === undefined;
}

// ── Sources ───────────────────────────────────────────────────────────────────
// builtinSubs: player has its own subtitle selector inside — no param needed from us
export const SOURCES = [
  { id: 'vidsrcto',   label: 'VidSrc.to',   builtinSubs: true  },
  { id: 'autoembed',  label: 'AutoEmbed',    builtinSubs: true  },
  { id: 'multiembed', label: 'MultiEmbed',   builtinSubs: true  },
  { id: 'vidking',    label: 'Vidking',      builtinSubs: true  },
  { id: 'vidsrc',     label: 'VidSrc.me',   builtinSubs: false },
  { id: 'embedsu',    label: 'EmbedSu',      builtinSubs: false },
  { id: '2embed',     label: '2Embed',       builtinSubs: false },
];

export const SUB_LANGS = [
  { id: 'en', flag: '🇬🇧', label: 'English' },
  { id: 'fr', flag: '🇫🇷', label: 'French'  },
  { id: 'ar', flag: '🇸🇦', label: 'Arabic'  },
];

// Sources that support our subtitle query params
const SUB_SUPPORT = {
  vidsrc:  (lang) => `sub=${lang}`,
  embedsu: (lang) => `subtitle=${lang}`,
};

export function supportsSubtitles(sourceId) {
  return sourceId in SUB_SUPPORT;
}

export function buildEmbedUrl(item, sourceId = 'vidsrcto', subLang = 'en', season = 1, episode = 1) {
  const id = item.id;
  const tv = isTV(item);
  let base = '';

  switch (sourceId) {
    case 'vidsrcto':
      base = tv
        ? `https://vidsrc.to/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.to/embed/movie/${id}`;
      break;
    case 'autoembed':
      base = tv
        ? `https://autoembed.cc/tv/tmdb/${id}-${season}-${episode}`
        : `https://autoembed.cc/movie/tmdb/${id}`;
      break;
    case 'multiembed':
      base = tv
        ? `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${season}&e=${episode}`
        : `https://multiembed.mov/?video_id=${id}&tmdb=1`;
      break;
    case 'vidking':
      base = tv
        ? `https://www.vidking.net/embed/tv/${id}/${season}/${episode}?color=1a6fff&autoPlay=true&nextEpisode=true&episodeSelector=true`
        : `https://www.vidking.net/embed/movie/${id}?color=1a6fff&autoPlay=true`;
      break;
    case 'vidsrc':
      base = tv
        ? `https://vidsrc.me/embed/tv/${id}/${season}/${episode}`
        : `https://vidsrc.me/embed/movie/${id}`;
      break;
    case 'embedsu':
      base = tv
        ? `https://embed.su/embed/tv/${id}/${season}/${episode}`
        : `https://embed.su/embed/movie/${id}`;
      break;
    case '2embed':
      base = tv
        ? `https://www.2embed.cc/embedtv/${id}&s=${season}&e=${episode}`
        : `https://www.2embed.cc/embed/${id}`;
      break;
    default:
      base = `https://vidsrc.to/embed/movie/${id}`;
  }

  // Append subtitle param only for sources that need it from us
  if (SUB_SUPPORT[sourceId]) {
    const sep = base.includes('?') ? '&' : '?';
    base += sep + SUB_SUPPORT[sourceId](subLang);
  }

  return base;
}

// Legacy shim
export function embedUrl(item, season = 1, episode = 1) {
  return buildEmbedUrl(item, 'vidsrcto', 'en', season, episode);
}

export async function api(path, params = {}) {
  const url = new URL(TMDB_BASE + path);
  url.searchParams.set('api_key', TMDB_KEY);
  url.searchParams.set('language', 'en-US');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const r = await fetch(url);
  return r.json();
}

export const LS = {
  get: (k, d) => {
    try {
      const v = localStorage.getItem(k);
      return v !== null ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
