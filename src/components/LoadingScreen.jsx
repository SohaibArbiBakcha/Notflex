import { useEffect, useState, useRef } from 'react';

const TAGS = [
  'khdemon lmongol',
  'Driiks lmngole',
  'ADNlitch lmngole',
  'Hbadger lmngole',
  'SpyECho lmongole',
  'Kaybe lmongol',
  'Ulki lmongol',
  'Brand lmongol',
  'Nesky lmongol',
];

const TAG = TAGS[Math.floor(Math.random() * TAGS.length)];

export default function LoadingScreen({ onDone }) {
  // phase: 'logo' → 'bar' → 'out'
  const [phase, setPhase] = useState('logo');
  const [barPct, setBarPct] = useState(0);
  const [logoVisible, setLogoVisible] = useState(false);
  const rafRef = useRef(null);
  const startRef = useRef(null);
  const BAR_DURATION = 2200; // ms for bar to fill

  // fade logo in immediately
  useEffect(() => {
    const t = setTimeout(() => setLogoVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  // after logo settles, start bar
  useEffect(() => {
    const t = setTimeout(() => {
      setPhase('bar');
    }, 900);
    return () => clearTimeout(t);
  }, []);

  // animate bar with rAF
  useEffect(() => {
    if (phase !== 'bar') return;
    startRef.current = null;

    function tick(ts) {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const pct = Math.min((elapsed / BAR_DURATION) * 100, 100);
      setBarPct(pct);
      if (pct < 100) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // bar done → fade out
        setTimeout(() => {
          setPhase('out');
          setTimeout(onDone, 500);
        }, 200);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, onDone]);

  return (
    <div
      className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-black select-none"
      style={{
        opacity: phase === 'out' ? 0 : 1,
        transition: phase === 'out' ? 'opacity 0.5s ease' : 'none',
      }}
    >
      {/* LOGO */}
      <div
        style={{
          opacity: logoVisible ? 1 : 0,
          transform: logoVisible ? 'scale(1)' : 'scale(0.88)',
          transition: 'opacity 0.55s ease, transform 0.55s ease',
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 'clamp(4rem, 14vw, 9rem)',
          letterSpacing: '0.12em',
          color: '#1a6fff',
          textShadow: '0 0 40px rgba(26,111,255,0.7), 0 0 80px rgba(26,111,255,0.35)',
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        NOTFLEX
      </div>

      {/* Loading bar — Netflix style, slim, below logo */}
      <div
        style={{
          marginTop: '2.5rem',
          width: 'clamp(180px, 28vw, 320px)',
          height: '3px',
          background: 'rgba(255,255,255,0.12)',
          borderRadius: '2px',
          overflow: 'hidden',
          opacity: phase === 'logo' ? 0 : 1,
          transition: 'opacity 0.3s ease',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${barPct}%`,
            background: 'linear-gradient(90deg, #0d4fd4, #1a6fff, #4d8fff)',
            borderRadius: '2px',
            boxShadow: '0 0 8px rgba(26,111,255,0.8)',
            transition: 'width 0.05s linear',
          }}
        />
      </div>

      {/* Bottom-left tag */}
      <div
        style={{
          position: 'fixed',
          bottom: '18px',
          left: '20px',
          fontFamily: 'Consolas, "Courier New", monospace',
          fontSize: '32px',
          letterSpacing: '0.08em',
          color: '#1a6fff',
          textShadow: '0 0 6px rgba(26,111,255,0.9), 0 0 14px rgba(26,111,255,0.5)',
          opacity: logoVisible ? 0.85 : 0,
          transition: 'opacity 0.6s ease 0.4s',
          userSelect: 'none',
          pointerEvents: 'none',
          textTransform: 'lowercase',
        }}
      >
        {TAG}
      </div>
    </div>
  );
}
