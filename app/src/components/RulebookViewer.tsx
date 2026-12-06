import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

export type RulebookKey = 'avalon' | 'quest';

interface ChapterLink {
  label: string;
  page: number; // 1-based
}

const BOOK_META: Record<
  RulebookKey,
  { title: string; totalPages: number; chapters: ChapterLink[] }
> = {
  avalon: {
    title: 'Avalon Big Box – Szabálykönyv',
    totalPages: 20,
    chapters: [
      { label: 'Borító', page: 1 },
      { label: 'Tartalom', page: 2 },
      { label: 'Alapjáték', page: 4 },
      { label: 'Felfedés', page: 5 },
      { label: 'Játékmenet', page: 6 },
      { label: 'Küldetés', page: 8 },
      { label: 'Végjáték', page: 9 },
      { label: 'Karakterek', page: 10 },
      { label: 'Szövegkönyv', page: 11 },
      { label: 'Lancelot', page: 12 },
      { label: 'Zsivány', page: 13 },
      { label: 'Varázsló', page: 14 },
      { label: 'Hírnökök', page: 15 },
      { label: 'Szolga / Trapper', page: 16 },
      { label: 'Tó Hölgye', page: 17 },
      { label: 'Excalibur', page: 18 },
      { label: 'Cselszövés', page: 19 },
    ],
  },
  quest: {
    title: "Quest & Director's Cut – Szabálykönyv",
    totalPages: 14,
    chapters: [
      { label: 'Borító', page: 1 },
      { label: 'Tartalom', page: 2 },
      { label: 'Előkészítés', page: 4 },
      { label: 'Csapatépítés', page: 5 },
      { label: 'Küldetés', page: 6 },
      { label: 'Átmenet', page: 7 },
      { label: 'Vadászat', page: 8 },
      { label: 'Mutató', page: 9 },
      { label: 'Opcionális', page: 10 },
      { label: 'Változatok', page: 12 },
      { label: "Director's Cut", page: 13 },
      { label: 'DC Táblázat', page: 14 },
    ],
  },
};

interface RulebookViewerProps {
  book: RulebookKey;
  initialPage?: number;
  onClose: () => void;
}

export const RulebookViewer: React.FC<RulebookViewerProps> = ({
  book,
  initialPage = 1,
  onClose,
}) => {
  const meta = BOOK_META[book];
  const [page, setPage] = useState(Math.max(1, Math.min(meta.totalPages, initialPage)));
  const [zoom, setZoom] = useState<1 | 1.5 | 2>(1);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const pageStr = String(page).padStart(2, '0');
  const imgSrc = `./rulebooks/${book}/page_${pageStr}.jpg`;

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(meta.totalPages, p + 1));

  const cycleZoom = () => {
    setZoom((z) => (z === 1 ? 1.5 : z === 1.5 ? 2 : 1));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoom > 1 || e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (zoom > 1 || !touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#080B14] text-[#F2EBDC]">
      {/* Top Toolbar */}
      <div className="pt-safe flex items-center justify-between gap-2 border-b border-amber-500/25 bg-[#0E1220] px-3 pb-2">
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-sm font-bold text-amber-200">
            {meta.title}
          </div>
          <div className="text-[11px] text-slate-400">
            {page}. oldal / {meta.totalPages} • Húzd oldalra a lapozáshoz
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={cycleZoom}
            className="flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-200"
            title="Nagyítás váltása"
          >
            {zoom > 1 ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            <span>{zoom}×</span>
          </button>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-[#151B30] text-slate-200"
            aria-label="Bezárás"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Quick Chapter Jump Strip */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800 bg-[#0B0F1C] px-3 py-2">
        {meta.chapters.map((ch) => {
          const active = page === ch.page;
          return (
            <button
              key={ch.label}
              onClick={() => {
                setPage(ch.page);
                setZoom(1);
              }}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'bg-amber-400 text-[#0E1220]'
                  : 'bg-[#151B30] text-slate-300 ring-1 ring-slate-700'
              }`}
            >
              {ch.label} ({ch.page})
            </button>
          );
        })}
      </div>

      {/* Page Viewport */}
      <div
        className="flex-1 overflow-auto bg-[#090C16] p-2"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="mx-auto flex min-h-full items-center justify-center"
          style={{ width: zoom === 1 ? '100%' : `${zoom * 100}%` }}
        >
          <img
            src={imgSrc}
            alt={`${meta.title} – ${page}. oldal`}
            className="max-h-full w-full max-w-[680px] rounded-lg shadow-2xl ring-1 ring-amber-500/25"
            style={zoom > 1 ? { maxWidth: 'none' } : undefined}
            draggable={false}
          />
        </div>
      </div>

      {/* Bottom Pagination Controls */}
      <div className="pb-safe flex items-center gap-3 border-t border-amber-500/25 bg-[#0E1220] px-3 pt-2.5">
        <button
          onClick={goPrev}
          disabled={page <= 1}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#151B30] text-amber-200 disabled:opacity-35 active:scale-95"
          aria-label="Előző oldal"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex flex-1 flex-col items-center">
          <input
            type="range"
            min={1}
            max={meta.totalPages}
            value={page}
            onChange={(e) => setPage(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
          <div className="mt-0.5 text-[11px] font-semibold text-amber-200">
            {page} / {meta.totalPages}. oldal
          </div>
        </div>

        <button
          onClick={goNext}
          disabled={page >= meta.totalPages}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#151B30] text-amber-200 disabled:opacity-35 active:scale-95"
          aria-label="Következő oldal"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
