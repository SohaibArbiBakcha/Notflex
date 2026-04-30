import { useState, useEffect, useCallback } from 'react';
import {
  LuTrendingUp, LuFilm, LuTv, LuTrophy, LuStar,
  LuZap, LuBookmark, LuPlus, LuSparkles, LuCalendarDays,
} from 'react-icons/lu';
import { api, isTV, LS } from './utils/api';
import { useToast } from './hooks/useToast';

import Navbar          from './components/Navbar';
import Hero            from './components/Hero';
import Row             from './components/Row';
import ContinueWatching from './components/ContinueWatching';
import SearchOverlay   from './components/SearchOverlay';
import DetailPage      from './components/DetailPage';
import WatchPage       from './components/WatchPage';
import Toast           from './components/Toast';
import Card            from './components/Card';
import LoadingScreen   from './components/LoadingScreen';

export default function App() {
  const [booting, setBooting]     = useState(true);
  const [page, setPage]           = useState('home');
  const [searchOpen, setSearchOpen] = useState(false);
  // view: null | { type: 'detail', item } | { type: 'watch', item, season, episode }
  const [view, setView]           = useState(null);

  // Main content
  const [hero, setHero]                 = useState(null);
  const [trendingAll, setTrendingAll]   = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [trendingTV, setTrendingTV]     = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [topMovies, setTopMovies]       = useState([]);
  const [popularTV, setPopularTV]       = useState([]);
  const [topTV, setTopTV]               = useState([]);
  const [actionMovies, setActionMovies] = useState([]);
  const [loading, setLoading]           = useState(true);

  // Anime content
  const [animeTrending, setAnimeTrending]   = useState([]);
  const [animePopular, setAnimePopular]     = useState([]);
  const [animeTopRated, setAnimeTopRated]   = useState([]);
  const [animeNewSeason, setAnimeNewSeason] = useState([]);
  const [animeLoading, setAnimeLoading]     = useState(false);

  // Persisted
  const [favs, setFavs]           = useState(() => LS.get('nf_favs', []));
  const [progress, setProgress]   = useState(() => LS.get('nf_progress', {}));
  const [progressItems, setProgressItems] = useState([]);
  const { msg, show, toast } = useToast();

  // ── Load main data ──────────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      setLoading(true);
      const [trAll, trMov, trTV, popMov, topMov, popTV, topTVr, action] = await Promise.all([
        api('/trending/all/week'),
        api('/trending/movie/week'),
        api('/trending/tv/week'),
        api('/movie/popular'),
        api('/movie/top_rated'),
        api('/tv/popular'),
        api('/tv/top_rated'),
        api('/discover/movie', { with_genres: '28', sort_by: 'popularity.desc' }),
      ]);

      const trAllR = trAll.results || [];
      setTrendingAll(trAllR);
      setTrendingMovies(trMov.results || []);
      setTrendingTV(trTV.results || []);
      setPopularMovies(popMov.results || []);
      setTopMovies(topMov.results || []);
      setPopularTV(popTV.results || []);
      setTopTV(topTVr.results || []);
      setActionMovies(action.results || []);

      const pool = trAllR.filter((x) => x.backdrop_path && x.overview);
      const h = pool[Math.floor(Math.random() * Math.min(6, pool.length))];
      if (h) {
        const detail = await api(isTV(h) ? `/tv/${h.id}` : `/movie/${h.id}`);
        setHero({ ...h, ...detail });
      }
      setLoading(false);
    }
    load();
  }, []);

  // ── Load anime data (lazy — only when anime tab first visited) ──────────
  useEffect(() => {
    if (page !== 'anime' || animePopular.length) return;

    // TMDB IDs of known adult/hentai titles that slip through API filters
    const BLOCKED_IDS = new Set([
      // Overflow and its seasons
      84855, 213237, 219372,
      // Other known offenders
      94695, 84958, 94014, 107744, 114928, 129462, 156866,
      219635, 220005, 220006, 220007, 235057, 235058, 235059,
      240411, 240412, 240413, 240414, 205586, 205587, 205588,
      // More commonly reported
      63926, 65798, 67915, 72636, 78026, 79008, 80491, 82684,
      84104, 86471, 88171, 90693, 91586, 92573, 93562, 96559,
      98002, 99064, 101205, 104157, 106379, 108197, 110318,
      112136, 115013, 117230, 119087, 121267, 124820, 127529,
      132490, 135308, 138191, 142154, 146180, 148612, 152073,
      158065, 163814, 168114, 172695, 176847, 181178, 185783,
      191393, 197284, 201540, 208271, 214957, 222543, 227896,
    ]);

    // TMDB keyword IDs for adult content — blocked at API level via without_keywords
    // 155477=hentai, 10683=ecchi, 158718=adult anime, 256432=nudity, 4613=erotic
    const BLOCKED_KEYWORD_IDS = '155477,10683,158718,256432,4613,210024,9642';

    // Title/overview terms that reliably flag adult content
    const BAD_WORDS = [
      'hentai','ecchi','erotica','erotic','adult anime','18+','xxx',
      'uncensored','nudity','sexual content','lewd','fanservice','oppai',
      'nude','naked','lingerie','bdsm','fetish','yuri','yaoi',
      'overflow','interspecies reviewers','ishuzoku','peter grill',
      'dress-up darling','bikini','swimsuit idol',
    ];

    function cleanAnime(items) {
      return items.filter((x) => {
        if (!x) return false;
        if (x.adult === true) return false;
        if (BLOCKED_IDS.has(x.id)) return false;
        if (!Array.isArray(x.genre_ids) || !x.genre_ids.includes(16)) return false;
        if (x.genre_ids.includes(10749)) return false;
        const haystack = `${x.name || ''} ${x.original_name || ''} ${x.overview || ''}`.toLowerCase();
        if (BAD_WORDS.some((w) => haystack.includes(w))) return false;
        return true;
      });
    }

    async function loadAnime() {
      setAnimeLoading(true);
      const ANIME_PARAMS = {
        with_genres: '16',
        with_origin_country: 'JP',
        without_genres: '10749',
        without_keywords: BLOCKED_KEYWORD_IDS,
        include_adult: 'false',
        'vote_count.gte': '100',
      };
      const [trending, popular, topRated, newSeason] = await Promise.all([
        api('/trending/tv/week'),
        api('/discover/tv', { ...ANIME_PARAMS, sort_by: 'popularity.desc' }),
        api('/discover/tv', { ...ANIME_PARAMS, sort_by: 'vote_average.desc', 'vote_count.gte': '200' }),
        api('/discover/tv', { ...ANIME_PARAMS, sort_by: 'first_air_date.desc', 'vote_count.gte': '50' }),
      ]);
      setAnimeTrending(cleanAnime(trending.results || []));
      setAnimePopular(cleanAnime(popular.results || []));
      setAnimeTopRated(cleanAnime(topRated.results || []));
      setAnimeNewSeason(cleanAnime(newSeason.results || []));
      setAnimeLoading(false);
    }
    loadAnime();
  }, [page]);

  // ── Continue watching ───────────────────────────────────────────────────
  useEffect(() => {
    const ids = Object.keys(progress);
    if (!ids.length) { setProgressItems([]); return; }
    const all = [...trendingAll, ...popularMovies, ...topMovies, ...popularTV, ...topTV, ...favs];
    const seen = new Set();
    const items = [];
    ids.forEach((id) => {
      const found = all.find((m) => String(m.id) === String(id));
      if (found && !seen.has(found.id)) { seen.add(found.id); items.push(found); }
    });
    setProgressItems(items);
  }, [progress, trendingAll, popularMovies, topMovies, popularTV, topTV, favs]);

  // ── Global Escape ───────────────────────────────────────────────────────
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') { setSearchOpen(false); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  function handleFav(item) {
    setFavs((prev) => {
      const exists = prev.some((f) => f.id === item.id);
      const next = exists ? prev.filter((f) => f.id !== item.id) : [...prev, item];
      LS.set('nf_favs', next);
      toast(exists ? 'Removed from My List' : 'Added to My List ♥');
      return next;
    });
  }

  function handleProgress(id, pct) {
    setProgress((prev) => {
      const next = { ...prev, [id]: pct };
      LS.set('nf_progress', next);
      return next;
    });
  }

  const isFav = (item) => item && favs.some((f) => f.id === item.id);
  const handleBootDone = useCallback(() => setBooting(false), []);

  function openDetail(item) { setView({ type: 'detail', item }); }
  function openWatch(item, season, episode) { setView({ type: 'watch', item, season: season || 1, episode: episode || 1 }); }
  function closeView() { setView(null); }

  const rowProps      = { loading, onPlay: openDetail, onFav: handleFav, favs, progress };
  const animeRowProps = { loading: animeLoading, onPlay: openDetail, onFav: handleFav, favs, progress, isAnime: true };

  // Helper — icon row title
  const T = (Icon, text) => (
    <span className="flex items-center gap-2">
      <Icon size={20} strokeWidth={1.5} /> {text}
    </span>
  );

  // ── Full-page views (Detail / Watch) override the normal layout ─────────
  if (view?.type === 'detail') {
    return (
      <div className="min-h-screen bg-bg text-white font-sans pb-16 md:pb-0">
        <DetailPage
          item={view.item}
          onWatch={(item, s, e) => openWatch(item, s, e)}
          onFav={handleFav}
          isFav={isFav(view.item)}
          onBack={closeView}
        />
        <Toast msg={msg} show={show} />
      </div>
    );
  }

  if (view?.type === 'watch') {
    return (
      <div className="min-h-screen bg-bg-deep text-white font-sans">
        <WatchPage
          item={view.item}
          season={view.season}
          episode={view.episode}
          onBack={() => openDetail(view.item)}
          onDetail={() => openDetail(view.item)}
          onFav={handleFav}
          isFav={isFav(view.item)}
          onProgress={handleProgress}
        />
        <Toast msg={msg} show={show} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-white font-sans pb-16 md:pb-0">
      {booting && <LoadingScreen onDone={handleBootDone} />}

      <Navbar page={page} setPage={setPage} onSearch={() => setSearchOpen(true)} />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onPlay={openDetail}
        onFav={handleFav}
        favs={favs}
      />

      {/* ── HOME ─────────────────────────────────────────────────────────── */}
      {page === 'home' && (
        <div className="pt-0">
          <Hero item={hero} onPlay={openDetail} onFav={handleFav} isFav={isFav(hero)} />
          <ContinueWatching items={progressItems} progress={progress} onPlay={openDetail} />
          <Row title={T(LuTrendingUp, 'Trending This Week')} items={trendingAll}    {...rowProps} />
          <Row title={T(LuFilm,       'Popular Movies')}     items={popularMovies}  {...rowProps} />
          <Row title={T(LuTv,         'Popular TV Shows')}   items={popularTV}      {...rowProps} />
          <Row title={T(LuZap,        'Action Movies')}      items={actionMovies}   {...rowProps} />
          <Row title={T(LuTrophy,     'Top Rated Movies')}   items={topMovies}      {...rowProps} />
          <Row title={T(LuStar,       'Top Rated TV Shows')} items={topTV}          {...rowProps} />
        </div>
      )}

      {/* ── MOVIES ───────────────────────────────────────────────────────── */}
      {page === 'movies' && (
        <div className="pt-20">
          <div className="px-[4%] py-6 flex items-center gap-3">
            <LuFilm size={32} strokeWidth={1.5} className="text-primary" />
            <h1 className="font-display text-4xl tracking-widest"><span className="text-primary">Movies</span></h1>
          </div>
          <Row title={T(LuTrendingUp, 'Trending Movies')} items={trendingMovies} {...rowProps} />
          <Row title={T(LuStar,       'Popular')}          items={popularMovies}  {...rowProps} />
          <Row title={T(LuZap,        'Action')}           items={actionMovies}   {...rowProps} />
          <Row title={T(LuTrophy,     'Top Rated')}        items={topMovies}      {...rowProps} />
        </div>
      )}

      {/* ── TV SHOWS ─────────────────────────────────────────────────────── */}
      {page === 'tvshows' && (
        <div className="pt-20">
          <div className="px-[4%] py-6 flex items-center gap-3">
            <LuTv size={32} strokeWidth={1.5} className="text-primary" />
            <h1 className="font-display text-4xl tracking-widest"><span className="text-primary">TV Shows</span></h1>
          </div>
          <Row title={T(LuTrendingUp, 'Trending TV')} items={trendingTV}  {...rowProps} />
          <Row title={T(LuStar,       'Popular')}      items={popularTV}   {...rowProps} />
          <Row title={T(LuTrophy,     'Top Rated')}    items={topTV}       {...rowProps} />
        </div>
      )}

      {/* ── ANIME ────────────────────────────────────────────────────────── */}
      {page === 'anime' && (
        <div className="pt-20">
          <div className="px-[4%] py-6 flex items-center gap-3">
            <LuSparkles size={32} strokeWidth={1.5} className="text-orange-400" />
            <h1 className="font-display text-4xl tracking-widest"><span className="text-orange-400">Anime</span></h1>
          </div>
          <Row title={T(LuTrendingUp,   'Trending Anime')} items={animeTrending}  {...animeRowProps} />
          <Row title={T(LuStar,         'Most Popular')}   items={animePopular}   {...animeRowProps} />
          <Row title={T(LuTrophy,       'Top Rated')}      items={animeTopRated}  {...animeRowProps} />
          <Row title={T(LuCalendarDays, 'New Season')}     items={animeNewSeason} {...animeRowProps} />
        </div>
      )}

      {/* ── WATCHLIST ────────────────────────────────────────────────────── */}
      {page === 'watchlist' && (
        <div className="pt-20">
          <div className="px-[4%] py-6 flex items-center gap-3">
            <LuBookmark size={32} strokeWidth={1.5} className="text-primary" />
            <h1 className="font-display text-4xl tracking-widest">
              My <span className="text-primary">List</span>
            </h1>
          </div>
          {favs.length === 0 ? (
            <div className="text-center py-16 text-text-muted flex flex-col items-center gap-3">
              <LuFilm size={56} strokeWidth={1} className="opacity-40" />
              <div className="text-lg">Your list is empty</div>
              <div className="text-sm flex items-center gap-1">
                Click <LuPlus size={12} strokeWidth={2} /> on any title to save it here
              </div>
            </div>
          ) : (
            <div className="px-[4%] grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 pb-8">
              {favs.map((item) => (
                <Card
                  key={item.id}
                  item={item}
                  onPlay={openDetail}
                  onFav={handleFav}
                  isFav
                  progress={progress[item.id] || 0}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <Toast msg={msg} show={show} />
    </div>
  );
}
