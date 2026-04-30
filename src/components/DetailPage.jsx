import { useState, useEffect } from 'react';
import { api, IMG, isTV } from '../utils/api';
import {
  LuPlay, LuPlus, LuCheck, LuStar, LuArrowLeft,
  LuTv, LuFilm, LuCalendarDays, LuClock,
} from 'react-icons/lu';

export default function DetailPage({ item, onWatch, onFav, isFav, onBack }) {
  const [detail, setDetail]     = useState(null);
  const [trailer, setTrailer]   = useState(null);
  const [seasons, setSeasons]   = useState([]);
  const [episodes, setEpisodes] = useState({});   // { [seasonNum]: [...] }
  const [openSeason, setOpenSeason] = useState(1);

  const tv = item ? isTV(item) : false;

  useEffect(() => {
    if (!item) return;
    setDetail(null);
    setTrailer(null);
    setSeasons([]);
    setEpisodes({});

    const type = tv ? 'tv' : 'movie';
    Promise.all([
      api(`/${type}/${item.id}`),
      api(`/${type}/${item.id}/videos`),
    ]).then(([d, v]) => {
      setDetail(d);
      const ytTrailer = (v.results || []).find(
        (r) => r.site === 'YouTube' && (r.type === 'Trailer' || r.type === 'Teaser')
      );
      if (ytTrailer) setTrailer(ytTrailer.key);

      if (tv) {
        const s = (d.seasons || []).filter((s) => s.season_number > 0);
        setSeasons(s);
        if (s.length) loadEpisodes(item.id, s[0].season_number);
      }
    });
  }, [item?.id]);

  async function loadEpisodes(showId, seasonNum) {
    if (episodes[seasonNum]) return;
    const d = await api(`/tv/${showId}/season/${seasonNum}`);
    setEpisodes((prev) => ({ ...prev, [seasonNum]: d.episodes || [] }));
  }

  function handleSeasonClick(seasonNum) {
    setOpenSeason(seasonNum);
    loadEpisodes(item.id, seasonNum);
  }

  if (!item) return null;

  const d = detail || item;
  const bg = d.backdrop_path ? `${IMG}original${d.backdrop_path}` : null;
  const poster = d.poster_path ? `${IMG}w342${d.poster_path}` : null;
  const title = d.title || d.name || '';
  const year = (d.release_date || d.first_air_date || '').slice(0, 4);
  const rating = d.vote_average?.toFixed(1);
  const genres = (d.genres || []).map((g) => g.name).join(' · ');
  const runtime = d.runtime ? `${d.runtime} min` : d.number_of_seasons ? `${d.number_of_seasons} Season${d.number_of_seasons > 1 ? 's' : ''}` : null;
  const overview = d.overview || item.overview || '';

  return (
    <div className="min-h-screen bg-bg text-white">
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div className="relative w-full" style={{ paddingBottom: '40%' }}>
        {trailer ? (
          <iframe
            key={trailer}
            src={`https://www.youtube.com/embed/${trailer}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&modestbranding=1&loop=1&playlist=${trailer}`}
            className="absolute inset-0 w-full h-full border-0"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        ) : bg ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${bg})` }}
          />
        ) : (
          <div className="absolute inset-0 bg-bg-deep flex items-center justify-center">
            <LuFilm size={64} strokeWidth={0.8} className="text-white/10" />
          </div>
        )}
        {/* Gradient overlay — fades to black on all sides */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />

        {/* Back button */}
        <button
          onClick={onBack}
          className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-bg-deep/70 hover:bg-primary text-white px-3 py-2 rounded-full text-sm font-medium transition-colors backdrop-blur-sm"
        >
          <LuArrowLeft size={16} strokeWidth={2} /> Back
        </button>
      </div>

      {/* ── Info section ──────────────────────────────────────────────────── */}
      <div className="px-[4%] pb-16 -mt-2">
        <div className="flex gap-6 flex-col md:flex-row">
          {/* Poster */}
          {poster && (
            <div className="flex-shrink-0 w-28 md:w-40 -mt-16 md:-mt-24 relative z-10 rounded-xl overflow-hidden shadow-2xl border border-white/10 self-start">
              <img src={poster} alt={title} className="w-full object-cover" />
            </div>
          )}

          <div className="flex-1 pt-2">
            {/* Title */}
            <h1 className="font-display text-4xl md:text-5xl tracking-widest leading-none mb-3">{title}</h1>

            {/* Meta row */}
            <div className="flex flex-wrap gap-3 items-center text-sm text-text-muted mb-3">
              {year && (
                <span className="flex items-center gap-1">
                  <LuCalendarDays size={13} strokeWidth={1.5} /> {year}
                </span>
              )}
              {rating && (
                <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                  <LuStar size={13} strokeWidth={1.5} fill="currentColor" /> {rating}
                </span>
              )}
              {runtime && (
                <span className="flex items-center gap-1">
                  <LuClock size={13} strokeWidth={1.5} /> {runtime}
                </span>
              )}
              {tv
                ? <span className="bg-purple-600/20 text-purple-300 px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><LuTv size={11} strokeWidth={1.5} /> TV Show</span>
                : <span className="bg-primary/20 text-primary-light px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1"><LuFilm size={11} strokeWidth={1.5} /> Movie</span>
              }
            </div>

            {genres && <p className="text-text-muted text-xs mb-4">{genres}</p>}
            <p className="text-text-muted text-sm leading-relaxed mb-6 max-w-2xl">{overview}</p>

            {/* Action buttons */}
            <div className="flex gap-3 flex-wrap">
              <button
                className="btn-play"
                onClick={() => onWatch(item, tv ? 1 : undefined, tv ? 1 : undefined)}
              >
                <LuPlay size={18} strokeWidth={1.5} fill="currentColor" />
                <span>{tv ? 'Play S1 E1' : 'Play'}</span>
              </button>
              <button className="btn-info" onClick={() => onFav(item)}>
                {isFav
                  ? <><LuCheck size={18} strokeWidth={1.5} /><span>In My List</span></>
                  : <><LuPlus size={18} strokeWidth={1.5} /><span>My List</span></>
                }
              </button>
            </div>
          </div>
        </div>

        {/* ── Season / Episode list (TV only) ─────────────────────────────── */}
        {tv && seasons.length > 0 && (
          <div className="mt-10">
            <h2 className="font-display text-2xl tracking-widest mb-4 flex items-center gap-2">
              <LuTv size={20} strokeWidth={1.5} /> Episodes
            </h2>

            {/* Season tabs */}
            <div className="flex gap-2 flex-wrap mb-5">
              {seasons.map((s) => (
                <button
                  key={s.season_number}
                  onClick={() => handleSeasonClick(s.season_number)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all ${
                    openSeason === s.season_number
                      ? 'bg-primary border-primary text-white'
                      : 'border-white/15 text-text-muted hover:border-primary/60 hover:text-white'
                  }`}
                >
                  Season {s.season_number}
                </button>
              ))}
            </div>

            {/* Episode grid */}
            {episodes[openSeason] ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {episodes[openSeason].map((ep) => {
                  const still = ep.still_path ? `${IMG}w300${ep.still_path}` : null;
                  return (
                    <button
                      key={ep.episode_number}
                      onClick={() => onWatch(item, openSeason, ep.episode_number)}
                      className="flex gap-3 bg-bg-2 hover:bg-primary/10 border border-white/5 hover:border-primary/30 rounded-xl p-3 text-left transition-all group"
                    >
                      {/* Thumbnail */}
                      <div className="flex-shrink-0 w-24 h-14 rounded-lg overflow-hidden bg-bg-3 relative">
                        {still
                          ? <img src={still} alt="" className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-white/20"><LuTv size={20} strokeWidth={1} /></div>
                        }
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-bg-deep/50 transition-opacity">
                          <LuPlay size={20} strokeWidth={1.5} fill="white" className="text-white" />
                        </div>
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-text-muted mb-0.5">E{ep.episode_number}</div>
                        <div className="text-sm font-semibold text-white leading-snug truncate">{ep.name}</div>
                        {ep.runtime && <div className="text-xs text-text-muted mt-0.5">{ep.runtime} min</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-text-muted text-sm py-4">Loading episodes…</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
