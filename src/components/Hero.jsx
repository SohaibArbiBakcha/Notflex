import { IMG, isTV } from '../utils/api';
import { LuPlay, LuPlus, LuCheck, LuTv, LuFilm, LuStar } from 'react-icons/lu';

export default function Hero({ item, onPlay, onFav, isFav }) {
  if (!item)
    return <div className="h-[85vh] bg-bg" />;

  const bg = item.backdrop_path ? `${IMG}original${item.backdrop_path}` : null;
  const title = item.title || item.name || '';
  const year = (item.release_date || item.first_air_date || '').slice(0, 4);
  const rating = item.vote_average?.toFixed(1);
  const tv = isTV(item);

  return (
    <div className="relative h-[85vh] md:h-[85vh] flex items-end px-[4%] pb-[6%] md:pb-16">
      {/* Background */}
      {bg && (
        <div
          className="absolute inset-0 bg-cover bg-top brightness-[0.35]"
          style={{ backgroundImage: `url(${bg})` }}
        />
      )}
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-hero-gradient" />

      {/* Content */}
      <div className="relative z-10 w-full md:max-w-[45%]">
        {/* Badge */}
        <span className="inline-flex items-center gap-1.5 bg-primary text-white text-xs font-bold tracking-widest px-3 py-1 rounded-card mb-4 uppercase">
          {tv
            ? <><LuTv size={12} strokeWidth={1.5} /> TV Show</>
            : <><LuFilm size={12} strokeWidth={1.5} /> Featured Film</>
          }
        </span>

        {/* Title */}
        <h1
          className="font-display leading-none tracking-wide mb-4"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)' }}
        >
          {title}
        </h1>

        {/* Meta */}
        <div className="flex gap-4 items-center mb-4 text-text-muted text-sm">
          {year && <span>{year}</span>}
          {rating && (
            <span className="flex items-center gap-1 text-yellow-400 font-semibold">
              <LuStar size={13} strokeWidth={1.5} fill="currentColor" /> {rating}
            </span>
          )}
          {item.runtime && <span>{item.runtime} min</span>}
          {item.number_of_seasons && <span>{item.number_of_seasons} Seasons</span>}
        </div>

        {/* Description */}
        <p className="text-text-muted text-sm md:text-base leading-relaxed mb-8 line-clamp-3">
          {item.overview}
        </p>

        {/* Buttons */}
        <div className="flex gap-3 flex-wrap">
          <button className="btn-play" onClick={() => onPlay(item)}>
            <LuPlay size={18} strokeWidth={1.5} fill="currentColor" />
            <span>Play</span>
          </button>
          <button className="btn-info" onClick={() => onFav(item)}>
            {isFav
              ? <><LuCheck size={18} strokeWidth={1.5} /><span>In My List</span></>
              : <><LuPlus size={18} strokeWidth={1.5} /><span>More Info</span></>
            }
          </button>
        </div>
      </div>
    </div>
  );
}
