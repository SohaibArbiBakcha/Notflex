import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function TVControls({ item, season, setSeason, episode, setEpisode }) {
  const [seasons, setSeasons] = useState([]);
  const [episodes, setEpisodes] = useState([]);

  useEffect(() => {
    if (!item) return;
    api(`/tv/${item.id}`).then((d) => {
      const s = d.seasons?.filter((s) => s.season_number > 0) || [];
      setSeasons(s);
    });
  }, [item?.id]);

  useEffect(() => {
    if (!item || !season) return;
    api(`/tv/${item.id}/season/${season}`).then((d) => {
      setEpisodes(d.episodes || []);
      setEpisode(1);
    });
  }, [item?.id, season]);

  if (!seasons.length)
    return (
      <div className="px-6 py-3 border-t border-primary/10 text-text-muted text-sm">
        Loading seasons…
      </div>
    );

  const selectCls =
    'bg-bg-3 border border-primary/30 text-white px-3 py-1.5 rounded-lg text-sm cursor-pointer outline-none focus:border-primary transition-colors';

  return (
    <div className="flex gap-3 items-center flex-wrap px-6 py-3 border-t border-primary/10">
      <span className="text-text-muted text-sm font-medium">Season</span>
      <select className={selectCls} value={season} onChange={(e) => setSeason(Number(e.target.value))}>
        {seasons.map((s) => (
          <option key={s.season_number} value={s.season_number}>
            S{s.season_number} — {s.name}
          </option>
        ))}
      </select>
      <span className="text-text-muted text-sm font-medium">Episode</span>
      <select className={selectCls} value={episode} onChange={(e) => setEpisode(Number(e.target.value))}>
        {episodes.length
          ? episodes.map((e) => (
              <option key={e.episode_number} value={e.episode_number}>
                E{e.episode_number} — {e.name}
              </option>
            ))
          : [...Array(20)].map((_, i) => (
              <option key={i + 1} value={i + 1}>
                Episode {i + 1}
              </option>
            ))}
      </select>
    </div>
  );
}
