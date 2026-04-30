import { IMG, isTV } from '../utils/api';
import { LuTv, LuFilm } from 'react-icons/lu';

export default function ContinueWatching({ items, progress, onPlay }) {
  if (!items.length) return null;

  return (
    <div className="px-[4%] py-4">
      <h2 className="font-display text-2xl tracking-widest mb-3 text-white">
        <span className="text-primary">Continue</span> Watching
      </h2>
      <div className="flex gap-3 overflow-x-auto pb-3 hide-scrollbar">
        {items.map((item) => {
          const pct = progress[item.id] || 0;
          const thumb = item.backdrop_path
            ? `${IMG}w300${item.backdrop_path}`
            : item.poster_path
            ? `${IMG}w300${item.poster_path}`
            : null;
          const tv = isTV(item);

          return (
            <div
              key={item.id}
              className="flex-shrink-0 w-[240px] bg-bg-card rounded-card overflow-hidden cursor-pointer border border-primary/10 hover:-translate-y-1 hover:border-primary transition-all duration-250"
              onClick={() => onPlay(item)}
            >
              {thumb ? (
                <img src={thumb} alt={item.title || item.name} className="w-full aspect-video object-cover block bg-bg-3" />
              ) : (
                <div className="w-full aspect-video bg-bg-3 flex items-center justify-center text-text-muted">
                  {tv ? <LuTv size={36} strokeWidth={1} /> : <LuFilm size={36} strokeWidth={1} />}
                </div>
              )}
              <div className="px-3 py-2.5">
                <div className="text-sm font-semibold text-white mb-1 truncate">{item.title || item.name}</div>
                <div className="text-xs text-text-muted mb-2">{tv ? 'TV Show · ' : 'Movie · '}{pct}% watched</div>
                <div className="h-[3px] bg-white/10 rounded-full">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
