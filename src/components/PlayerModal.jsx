import { useState, useEffect, useRef } from 'react';
import { isTV, buildEmbedUrl, SOURCES, SUB_LANGS, supportsSubtitles, LS } from '../utils/api';
import TVControls from './TVControls';
import { LuX, LuPlus, LuCheck, LuStar, LuCaptions, LuMonitorPlay } from 'react-icons/lu';

export default function PlayerModal({ item, onClose, onFav, isFav, onProgress }) {
  const [loaded, setLoaded]   = useState(false);
  const [season, setSeason]   = useState(1);
  const [episode, setEpisode] = useState(1);
  const [source, setSource]   = useState(() => LS.get('nf_source', 'vidsrcto'));
  const [subLang, setSubLang] = useState(() => LS.get('nf_sub_lang', 'en'));
  const [iframeSrc, setIframeSrc] = useState('');
  const [subTooltip, setSubTooltip] = useState(false);
  const startTime = useRef(Date.now());
  const tv = item ? isTV(item) : false;

  // Reset + start timer on new item
  useEffect(() => {
    if (!item) return;
    setLoaded(false);
    setSeason(1);
    setEpisode(1);
    startTime.current = Date.now();
    return () => {
      const elapsed = (Date.now() - startTime.current) / 1000;
      const runtime = (item.runtime || 45) * 60;
      const pct = Math.min(Math.round((elapsed / runtime) * 100), 99);
      if (pct > 2) onProgress(item.id, pct);
    };
  }, [item?.id]);

  // Rebuild iframe URL whenever any of these change
  useEffect(() => {
    if (!item) return;
    setLoaded(false);
    setIframeSrc(buildEmbedUrl(item, source, subLang, season, episode));
  }, [item?.id, source, subLang, season, episode]);

  // Escape key
  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  function handleSource(id) {
    setSource(id);
    LS.set('nf_source', id);
    setSubTooltip(false);
  }

  function handleSubLang(id) {
    if (!supportsSubtitles(source)) { setSubTooltip(true); return; }
    setSubLang(id);
    LS.set('nf_sub_lang', id);
    setSubTooltip(false);
  }

  if (!item) return null;

  const title  = item.title || item.name || '';
  const year   = (item.release_date || item.first_air_date || '').slice(0, 4);
  const rating = item.vote_average?.toFixed(1);
  const currentSource = SOURCES.find((s) => s.id === source);
  const hasBuiltinSubs = currentSource?.builtinSubs;
  const hasParamSubs   = supportsSubtitles(source);

  const btnBase = 'px-3 py-1.5 rounded text-xs font-semibold border transition-all';
  const btnOn   = `${btnBase} bg-primary border-primary text-white`;
  const btnOff  = `${btnBase} border-white/15 text-text-muted hover:border-primary/60 hover:text-white`;
  const subOn   = `${btnBase} bg-white/10 border-white/30 text-white`;
  const subOff  = `${btnBase} border-white/10 text-text-muted hover:border-white/30 hover:text-white`;
  const subDim  = `${btnBase} border-white/10 text-white/20 cursor-not-allowed`;

  return (
    <div
      className="fixed inset-0 z-[300] bg-bg-deep/97 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-[76rem] bg-bg-2 rounded-2xl overflow-hidden border border-primary/20 shadow-[0_0_60px_rgba(26,111,255,0.15)]">

        {/* ── Source switcher ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-2 px-5 pt-4 pb-3 border-b border-white/5 flex-wrap">
          <span className="flex items-center gap-1.5 text-text-muted text-xs font-medium mr-1">
            <LuMonitorPlay size={14} strokeWidth={1.5} /> Source
          </span>
          {SOURCES.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => handleSource(id)}
              className={source === id ? btnOn : btnOff}
            >
              {label}
            </button>
          ))}

          {/* ── Subtitle indicator ────────────────────────────────────────── */}
          <span className="flex items-center gap-1.5 text-text-muted text-xs font-medium ml-3 mr-1">
            <LuCaptions size={14} strokeWidth={1.5} /> Subs
          </span>

          {hasBuiltinSubs && (
            <span className="flex items-center gap-1 text-xs text-emerald-400 border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 rounded">
              ✓ Built-in — use the CC button inside the player
            </span>
          )}

          {hasParamSubs && (
            <div className="relative flex items-center gap-1.5">
              {SUB_LANGS.map(({ id, flag, label }) => (
                <button
                  key={id}
                  onClick={() => handleSubLang(id)}
                  className={subLang === id ? subOn : subOff}
                >
                  {flag} {label}
                </button>
              ))}
            </div>
          )}

          {!hasBuiltinSubs && !hasParamSubs && (
            <span className="text-xs text-white/30 italic">Not supported for 2Embed</span>
          )}
        </div>

        {/* ── Video player ────────────────────────────────────────────────── */}
        <div className="relative w-full bg-black" style={{ paddingBottom: '57.6%' }}>
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center text-text-muted text-sm bg-black">
              Loading player…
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

        {/* ── TV season / episode ─────────────────────────────────────────── */}
        {tv && (
          <TVControls
            item={item}
            season={season}
            setSeason={setSeason}
            episode={episode}
            setEpisode={setEpisode}
          />
        )}

        {/* ── Info ────────────────────────────────────────────────────────── */}
        <div className="p-7">
          <div className="flex justify-between items-start mb-3">
            <h2 className="font-display text-3xl tracking-widest leading-none">{title}</h2>
            <button
              className="bg-white/10 text-white w-9 h-9 rounded-full flex items-center justify-center hover:bg-primary transition-colors flex-shrink-0 ml-4"
              onClick={onClose}
            >
              <LuX size={16} strokeWidth={2} />
            </button>
          </div>

          <div className="flex gap-4 text-text-muted text-sm mb-3 flex-wrap items-center">
            {year && <span>{year}</span>}
            {rating && (
              <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                <LuStar size={13} strokeWidth={1.5} fill="currentColor" /> {rating}
              </span>
            )}
            <span className="bg-primary/20 text-primary-light px-3 py-0.5 rounded-full text-xs font-semibold">
              {tv ? 'TV Show' : 'Movie'}
            </span>
          </div>

          <p className="text-text-muted text-sm leading-relaxed mb-5">{item.overview}</p>

          <button
            className={isFav ? 'btn-info' : 'btn-play'}
            onClick={() => onFav(item)}
          >
            {isFav
              ? <><LuCheck size={16} strokeWidth={2} /><span>In My List</span></>
              : <><LuPlus size={16} strokeWidth={2} /><span>My List</span></>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
