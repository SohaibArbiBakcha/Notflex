import { useState, useEffect, useRef } from 'react';
import { LuSearch, LuX } from 'react-icons/lu';
import { api } from '../utils/api';
import Card from './Card';

const TABS = [
  { val: 'multi', label: 'All'    },
  { val: 'movie', label: 'Movies' },
  { val: 'tv',    label: 'TV'     },
  { val: 'anime', label: 'Anime'  },
];

const BLOCKED_IDS = new Set([
  84855, 213237, 219372, 94695, 84958, 94014, 107744, 114928,
  129462, 156866, 219635, 220005, 220006, 220007, 235057, 235058,
  235059, 240411, 240412, 240413, 240414, 205586, 205587, 205588,
  63926, 65798, 67915, 72636, 78026, 79008, 80491, 82684,
  84104, 86471, 88171, 90693, 91586, 92573, 93562, 96559,
]);

const BAD_WORDS = [
  'hentai','ecchi','erotica','erotic','adult anime','18+','xxx',
  'uncensored','nudity','sexual content','lewd','fanservice','oppai',
  'nude','naked','lingerie','bdsm','fetish','yuri','yaoi',
  'overflow','interspecies reviewers','ishuzoku','peter grill',
];

function isAnimeItem(item) {
  if (!item || item.adult === true) return false;
  if (BLOCKED_IDS.has(item.id)) return false;
  if (!Array.isArray(item.genre_ids) || !item.genre_ids.includes(16)) return false;
  if (item.genre_ids.includes(10749)) return false;
  const haystack = `${item.name || ''} ${item.original_name || ''} ${item.overview || ''}`.toLowerCase();
  if (BAD_WORDS.some((w) => haystack.includes(w))) return false;
  return true;
}

export default function SearchOverlay({ open, onClose, onPlay, onFav, favs }) {
  const [q, setQ]           = useState('');
  const [tab, setTab]       = useState('multi');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
    if (!open) { setQ(''); setResults([]); }
  }, [open]);

  useEffect(() => {
    if (!q || q.length < 2) { setResults([]); return; }
    setLoading(true);

    const t = setTimeout(async () => {
      let r = [];

      if (tab === 'anime') {
        const d = await api('/search/tv', { query: q, page: 1, include_adult: 'false' });
        r = (d.results || []).filter(
          (x) => (x.poster_path || x.name) && isAnimeItem(x)
        );
      } else {
        const endpoint =
          tab === 'multi' ? '/search/multi'
          : tab === 'movie' ? '/search/movie'
          : '/search/tv';
        const d = await api(endpoint, { query: q, page: 1 });
        r = (d.results || []).filter(
          (x) => x.media_type !== 'person' && (x.poster_path || x.name || x.title)
        );
      }

      setResults(r);
      setLoading(false);
    }, 400);

    return () => clearTimeout(t);
  }, [q, tab]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] bg-bg-deep/97 flex flex-col items-center pt-24 px-4 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Search input */}
      <div className="relative w-full max-w-2xl">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary">
          <LuSearch size={20} strokeWidth={1.5} />
        </span>
        <input
          ref={inputRef}
          className="w-full bg-bg-3 border-2 border-primary rounded-xl py-4 pl-12 pr-12 text-white text-lg font-sans placeholder-text-muted outline-none"
          placeholder="Search movies, TV shows & anime…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
          onClick={onClose}
        >
          <LuX size={20} strokeWidth={1.5} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mt-5 mb-2">
        {TABS.map(({ val, label }) => {
          const isAnimeTab = val === 'anime';
          const active = tab === val;
          return (
            <button
              key={val}
              onClick={() => setTab(val)}
              className={`px-5 py-1.5 rounded-full text-sm border transition-all ${
                active
                  ? isAnimeTab
                    ? 'bg-orange-500 border-orange-500 text-white'
                    : 'bg-primary border-primary text-white'
                  : isAnimeTab
                    ? 'border-orange-500/40 text-text-muted hover:text-white hover:border-orange-500/70'
                    : 'border-primary/30 text-text-muted hover:text-white hover:border-primary/60'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Status */}
      {loading && <div className="text-text-muted mt-4">Searching…</div>}
      {!loading && q.length > 1 && !results.length && (
        <div className="text-text-muted mt-4">No results for &ldquo;{q}&rdquo;</div>
      )}

      {/* Results grid */}
      <div className="w-full max-w-5xl grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mt-4 pb-8">
        {results.map((item) => (
          <Card
            key={item.id}
            item={item}
            onPlay={(x) => { onClose(); onPlay(x); }}
            onFav={onFav}
            isFav={favs.some((f) => f.id === item.id)}
            progress={0}
            isAnime={tab === 'anime' || isAnimeItem(item)}
          />
        ))}
      </div>
    </div>
  );
}
