import { useRef, useState } from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import Card from './Card';

function SkeletonCard() {
  return (
    <div className="flex-shrink-0 w-[160px] md:w-[200px] aspect-[2/3] rounded-card bg-bg-3 animate-pulse" />
  );
}

export default function Row({ title, items, loading, onPlay, onFav, favs, progress, isAnime = false }) {
  const rowRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft]   = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Drag-to-scroll state
  const drag = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  function updateArrows() {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }

  function scrollBy(dir) {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 600, behavior: 'smooth' });
  }

  // Pointer drag handlers
  function onPointerDown(e) {
    if (e.button !== 0) return;
    drag.current = { active: true, startX: e.pageX, scrollLeft: rowRef.current.scrollLeft, moved: false };
    rowRef.current.style.cursor = 'grabbing';
  }
  function onPointerMove(e) {
    if (!drag.current.active) return;
    const delta = e.pageX - drag.current.startX;
    if (Math.abs(delta) > 4) {
      drag.current.moved = true;
      rowRef.current.scrollLeft = drag.current.scrollLeft - delta;
    }
  }
  function onPointerUp() {
    drag.current.active = false;
    if (rowRef.current) rowRef.current.style.cursor = 'grab';
    updateArrows();
  }

  function onClickCapture(e) {
    // Suppress click if the pointer was dragged
    if (drag.current.moved) {
      e.stopPropagation();
      drag.current.moved = false;
    }
  }

  const arrowCls = 'absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/70 border border-white/10 flex items-center justify-center text-white hover:bg-primary hover:border-primary transition-all backdrop-blur-sm';

  return (
    <div className="px-[4%] py-4">
      <h2 className="font-display text-2xl tracking-widest mb-3 text-white flex items-center gap-2">
        {title}
      </h2>

      <div className="relative">
        {/* Left arrow */}
        {canScrollLeft && (
          <button className={`${arrowCls} -left-3`} onClick={() => scrollBy(-1)} aria-label="Scroll left">
            <LuChevronLeft size={18} strokeWidth={2} />
          </button>
        )}

        {/* Scrollable row */}
        <div
          ref={rowRef}
          className="flex gap-3 overflow-x-auto pb-3 hide-scrollbar"
          style={{ cursor: 'grab' }}
          onScroll={updateArrows}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onClickCapture={onClickCapture}
        >
          {loading
            ? [...Array(8)].map((_, i) => <SkeletonCard key={i} />)
            : items.map((item) => (
                <Card
                  key={item.id}
                  item={item}
                  onPlay={onPlay}
                  onFav={onFav}
                  isFav={favs.some((f) => f.id === item.id)}
                  progress={progress[item.id] || 0}
                  isAnime={isAnime}
                />
              ))}
        </div>

        {/* Right arrow */}
        {canScrollRight && items.length > 0 && !loading && (
          <button className={`${arrowCls} -right-3`} onClick={() => scrollBy(1)} aria-label="Scroll right">
            <LuChevronRight size={18} strokeWidth={2} />
          </button>
        )}
      </div>
    </div>
  );
}
