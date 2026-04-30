import { useState, useEffect } from 'react';
import { LuSearch, LuHouse, LuFilm, LuTv, LuBookmark, LuSparkles } from 'react-icons/lu';

const LINKS = [
  { id: 'home',      label: 'Home',      Icon: LuHouse     },
  { id: 'movies',    label: 'Movies',    Icon: LuFilm      },
  { id: 'tvshows',   label: 'TV Shows',  Icon: LuTv        },
  { id: 'anime',     label: 'Anime',     Icon: LuSparkles  },
  { id: 'watchlist', label: 'Watchlist', Icon: LuBookmark  },
];

export default function Navbar({ page, setPage, onSearch }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* ── Desktop top bar ─────────────────────────────────────────────── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 h-16 px-[4%] hidden md:flex items-center justify-between transition-all duration-300 ${
          scrolled ? 'bg-bg' : 'bg-gradient-to-b from-bg-deep/90 to-transparent'
        } border-b border-primary/10 backdrop-blur-sm`}
      >
        <button
          onClick={() => setPage('home')}
          className="font-display text-3xl text-primary tracking-[4px] hover:opacity-80 transition-opacity"
          style={{ textShadow: '0 0 20px rgba(26,111,255,0.4)' }}
        >
          NOTFLEX
        </button>

        <div className="flex gap-6 items-center">
          {LINKS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`text-sm font-medium transition-colors ${
                page === id ? 'text-white' : 'text-text-muted hover:text-white'
              }`}
            >
              {/* Anime gets a subtle orange accent when active */}
              {id === 'anime' && page === id
                ? <span className="text-orange-400">{label}</span>
                : label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onSearch}
            className="text-text-muted hover:text-primary transition-colors p-1"
            aria-label="Search"
          >
            <LuSearch size={20} strokeWidth={1.5} />
          </button>
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-white text-sm font-bold select-none">
            N
          </div>
        </div>
      </nav>

      {/* ── Mobile top bar ───────────────────────────────────────────────── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 h-14 px-4 md:hidden flex items-center justify-between transition-all duration-300 ${
          scrolled ? 'bg-bg' : 'bg-gradient-to-b from-bg-deep/90 to-transparent'
        } backdrop-blur-sm`}
      >
        <button
          onClick={() => setPage('home')}
          className="font-display text-2xl text-primary tracking-[4px]"
          style={{ textShadow: '0 0 20px rgba(26,111,255,0.4)' }}
        >
          NOTFLEX
        </button>
        <button
          onClick={onSearch}
          className="text-text-muted hover:text-primary transition-colors p-1"
          aria-label="Search"
        >
          <LuSearch size={22} strokeWidth={1.5} />
        </button>
      </nav>

      {/* ── Mobile bottom tab bar ────────────────────────────────────────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg-deep/95 backdrop-blur-md border-t border-primary/15 flex items-stretch h-16">
        {LINKS.map(({ id, label, Icon }) => {
          const active = page === id;
          const isAnimeTab = id === 'anime';
          const activeColor = isAnimeTab ? 'text-orange-400' : 'text-primary';
          const glowColor = isAnimeTab
            ? 'drop-shadow(0 0 6px rgba(251,146,60,0.8))'
            : 'drop-shadow(0 0 6px rgba(26,111,255,0.7))';

          return (
            <button
              key={id}
              onClick={() => setPage(id)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors relative ${
                active ? activeColor : 'text-text-muted'
              }`}
            >
              <Icon
                size={22}
                strokeWidth={active ? 2 : 1.5}
                style={active ? { filter: glowColor } : {}}
              />
              <span className="text-[10px] font-medium tracking-wide">{label}</span>
              {active && (
                <span
                  className={`absolute bottom-0 w-8 h-[2px] rounded-full ${isAnimeTab ? 'bg-orange-400' : 'bg-primary'}`}
                  style={{ left: '50%', transform: 'translateX(-50%)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
