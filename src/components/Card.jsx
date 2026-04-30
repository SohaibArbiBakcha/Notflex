import { IMG, isTV } from '../utils/api';
import { LuPlay, LuPlus, LuCheck, LuTv, LuFilm, LuStar } from 'react-icons/lu';

export default function Card({ item, onPlay, onFav, isFav, progress = 0, isAnime = false }) {
  const poster = item.poster_path ? `${IMG}w342${item.poster_path}` : null;
  const title = item.title || item.name || '?';
  const rating = item.vote_average ? item.vote_average.toFixed(1) : null;
  const tv = isTV(item);

  // Badge: anime = orange, TV = purple, Movie = blue
  const badgeCls = isAnime
    ? 'bg-orange-500/90 text-white'
    : tv
    ? 'bg-purple-600/90 text-white'
    : 'bg-primary/90 text-white';

  const badgeLabel = isAnime ? 'Anime' : tv ? 'TV' : 'Movie';
  const BadgeIcon = tv ? LuTv : LuFilm;

  return (
    <div
      className="group relative flex-shrink-0 w-[160px] md:w-[200px] cursor-pointer rounded-card overflow-hidden transition-transform duration-250 hover:scale-[1.06] hover:z-10"
      onClick={() => onPlay(item)}
    >
      {/* Poster */}
      {poster ? (
        <img
          src={poster}
          alt={title}
          loading="lazy"
          className="w-full aspect-[2/3] object-cover block bg-bg-3 group-hover:ring-2 group-hover:ring-primary rounded-card transition-all"
        />
      ) : (
        <div className="w-full aspect-[2/3] bg-bg-3 flex items-center justify-center rounded-card text-text-muted">
          {tv ? <LuTv size={40} strokeWidth={1} /> : <LuFilm size={40} strokeWidth={1} />}
        </div>
      )}

      {/* Type badge */}
      <span className={`absolute top-2 left-2 flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-card tracking-wider uppercase ${badgeCls}`}>
        <BadgeIcon size={9} strokeWidth={2} /> {badgeLabel}
      </span>

      {/* Progress bar */}
      {progress > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/10">
          <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
        </div>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-bg-deep/95 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250 flex flex-col justify-end p-2.5">
        <div className="text-white text-xs font-semibold leading-snug mb-1">{title}</div>
        {rating && (
          <div className="flex items-center gap-0.5 text-yellow-400 text-[11px]">
            <LuStar size={10} strokeWidth={1.5} fill="currentColor" /> {rating}
          </div>
        )}
        <div className="flex gap-1.5 mt-1.5">
          <button
            className="bg-white text-black w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/80 transition-colors flex-shrink-0"
            onClick={(e) => { e.stopPropagation(); onPlay(item); }}
            aria-label="Play"
          >
            <LuPlay size={12} strokeWidth={2} fill="currentColor" />
          </button>
          <button
            className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors flex-shrink-0 ${
              isFav ? 'bg-accent border-accent text-white' : 'bg-white/15 border-white/30 text-white hover:bg-white/25'
            }`}
            onClick={(e) => { e.stopPropagation(); onFav(item); }}
            aria-label={isFav ? 'Remove from list' : 'Add to list'}
          >
            {isFav ? <LuCheck size={13} strokeWidth={2} /> : <LuPlus size={13} strokeWidth={2} />}
          </button>
        </div>
      </div>
    </div>
  );
}
