import { useState, useEffect, useRef } from 'react';
import { buildEmbedUrl, SOURCES, SUB_LANGS, supportsSubtitles, LS, isTV } from '../utils/api';
import { LuArrowLeft, LuMonitorPlay, LuCaptions, LuStar, LuPlus, LuCheck } from 'react-icons/lu';

export default function WatchPage({ item, season: initSeason = 1, episode: initEpisode = 1, onBack, onDetail, onFav, isFav, onProgress }) {
  const [source, setSource]   = useState(() => LS.get('nf_source', 'vidsrcto'));
  const [subLang, setSubLang] = useState(() => LS.get('nf_sub_lang', 'en'));
  const [season, setSeason]   = useState(initSeason);
  const [episode, setEpisode] = useState(initEpisode);
  const [loaded, setLoaded]   = useState(false);
  const [iframeSrc, setIframeSrc] = useState('');
  const startTime = useRef(Date.now());

  const tv = item ? isTV(item) : false;
  const title = item ? (item.title || item.name || '') : '';
  const rating = item?.vote_average?.toFixed(1);

  // Update season/episode when props change (from episode list clicks)
  useEffect(() => {
    setSeason(initSeason);
    setEpisode(initEpisode);
  }, [initSeason, initEpisode]);

  // Build iframe URL
  useEffect(() => {
    if (!item) return;
    setLoaded(false);
    setIframeSrc(buildEmbedUrl(item, source, subLang, season, episode));
  }, [item?.id, source, subLang, season, episode]);

  // Track watch time
  useEffect(() => {
    if (!item) return;
    startTime.current = Date.now();
    return () => {
      const elapsed = (Date.now() - startTime.current) / 1000;
      const runtime = (item.runtime || 45) * 60;
      const pct = Math.min(Math.round((elapsed / runtime) * 100), 99);
      if (pct > 2) onProgress(item.id, pct);
    };
  }, [item?.id, season, episode]);

  function handleSource(id) {
    setSource(id);
    LS.set('nf_source', id);
  }

  function handleSubLang(id) {
    if (!supportsSubtitles(source)) return;
    setSubLang(id);
    LS.set('nf_sub_lang', id);
  }

  if (!item) return null;

  const currentSource = SOURCES.find((s) => s.id === source);
  const hasBuiltinSubs = currentSource?.builtinSubs;
  const hasParamSubs   = supportsSubtitles(source);

  const btnBase = 'px-3 py-1.5 rounded text-xs font-semibold border transition-all';
  const btnOn   = `${btnBase} bg-primary border-primary text-white`;
  const btnOff  = `${btnBase} border-white/15 text-text-muted hover:border-primary/60 hover:text-white`;
  const subOn   = `${btnBase} bg-white/10 border-white/30 text-white`;
  const subOff  = `${btnBase} border-white/10 text-text-muted hover:border-white/30 hover:text-white`;

  return (
    <div className="min-h-screen bg-bg-deep text-white flex flex-col">
      {/* ── Top bar ───────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-bg-deep flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-text-muted hover:text-white transition-colors flex-shrink-0"
          >
            <LuArrowLeft size={18} strokeWidth={2} />
          </button>
          <div className="min-w-0">
            <div className="font-display text-lg tracking-wider truncate">{title}</div>
            {tv && <div className="text-xs text-text-muted">Season {season} · Episode {episode}</div>}
          </div>
          {rating && (
            <span className="flex items-center gap-1 text-yellow-400 text-xs font-semibold flex-shrink-0 ml-2">
              <LuStar size={11} strokeWidth={1.5} fill="currentColor" /> {rating}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 ml-4">
          <button
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
              isFav ? 'bg-accent/20 border-accent text-accent' : 'border-white/15 text-text-muted hover:border-primary/60 hover:text-white'
            }`}
            onClick={() => onFav(item)}
          >
            {isFav ? <LuCheck size={13} strokeWidth={2} /> : <LuPlus size={13} strokeWidth={2} />}
            <span className="hidden sm:inline">{isFav ? 'In My List' : 'My List'}</span>
          </button>
          {onDetail && (
            <button
              onClick={onDetail}
              className="text-xs text-text-muted hover:text-white border border-white/15 hover:border-white/30 px-3 py-1.5 rounded-full transition-colors hidden sm:block"
            >
              Details
            </button>
          )}
        </div>
      </div>

      {/* ── Player ────────────────────────────────────────────────────────── */}
      <div className="relative w-full flex-1 bg-black" style={{ minHeight: '0' }}>
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center text-text-muted text-sm bg-black z-10">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                Loading player…
              </div>
            </div>
          )}
          <iframe
            key={iframeSrc}
            src={iframeSrc}
            className="absolute inset-0 w-full h-full border-0"
            allowFullScreen
            allow="autoplay; fullscreen"
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>

      {/* ── Controls bar ──────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 border-t border-white/5 bg-bg px-4 pt-3 pb-4 overflow-x-auto">
        <div className="flex items-center gap-2 flex-nowrap min-w-max">
          {/* Source */}
          <span className="flex items-center gap-1.5 text-text-muted text-xs font-medium mr-1 flex-shrink-0">
            <LuMonitorPlay size={13} strokeWidth={1.5} /> Source
          </span>
          {SOURCES.map(({ id, label }) => (
            <button key={id} onClick={() => handleSource(id)} className={source === id ? btnOn : btnOff}>
              {label}
            </button>
          ))}

          {/* Subs */}
          <span className="flex items-center gap-1.5 text-text-muted text-xs font-medium ml-4 mr-1 flex-shrink-0">
            <LuCaptions size={13} strokeWidth={1.5} /> Subs
          </span>

          {hasBuiltinSubs && (
            <span className="flex items-center gap-1 text-xs text-emerald-400 border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 rounded flex-shrink-0">
              ✓ Built-in CC
            </span>
          )}

          {hasParamSubs && SUB_LANGS.map(({ id, flag, label }) => (
            <button
              key={id}
              onClick={() => handleSubLang(id)}
              className={subLang === id ? subOn : subOff}
            >
              {flag} {label}
            </button>
          ))}

          {!hasBuiltinSubs && !hasParamSubs && (
            <span className="text-xs text-white/30 italic flex-shrink-0">No subtitle support</span>
          )}
        </div>
      </div>
    </div>
  );
}
