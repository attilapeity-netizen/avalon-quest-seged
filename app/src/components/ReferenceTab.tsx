import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  BookMarked,
  BookOpen,
  Check,
  Copy,
  Crown,
  Flower2,
  QrCode,
  Search,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { GameConfig } from '../types/game';
import { ALL_ROLES, analyzeSetup, getRoleImagePath, PLOT_CARDS } from '../data/rulesData';
import { encodeShareUrl } from '../utils/shareState';
import { RulebookKey, RulebookViewer } from './RulebookViewer';

interface ReferenceTabProps {
  config: GameConfig;
}

export const ReferenceTab: React.FC<ReferenceTabProps> = ({ config }) => {
  const [scope, setScope] = useState<'active' | 'all'>('active');
  const [query, setQuery] = useState('');
  const [showQr, setShowQr] = useState(false);
  const [qrSvg, setQrSvg] = useState('');
  const [copied, setCopied] = useState(false);
  const [openBook, setOpenBook] = useState<RulebookKey | null>(null);

  const analysis = useMemo(() => analyzeSetup(config), [config]);
  const shareUrl = useMemo(() => encodeShareUrl(config), [config]);

  useEffect(() => {
    if (!showQr) return;
    void QRCode.toString(shareUrl, {
      type: 'svg',
      margin: 2,
      color: { dark: '#0E1220', light: '#FAF5E8' },
    }).then(setQrSvg);
  }, [showQr, shareUrl]);

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ROLES.filter((role) => {
      if (scope === 'active') {
        if (!analysis.activeRoleIds.includes(role.id)) return false;
      } else {
        if (!role.games.includes(config.mode)) return false;
      }
      if (!q) return true;
      return (
        role.nameHu.toLowerCase().includes(q) ||
        role.nameEn.toLowerCase().includes(q) ||
        role.summary.toLowerCase().includes(q) ||
        role.details.toLowerCase().includes(q)
      );
    });
  }, [scope, query, analysis.activeRoleIds, config.mode]);

  const showPlotCards =
    config.mode === 'avalon' && (scope === 'all' || config.avalon.plotCards);

  const filteredPlotCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLOT_CARDS.filter((c) => {
      if (scope === 'active' && config.playerCount < c.minPlayers) return false;
      if (!q) return true;
      return (
        c.nameHu.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.effect.toLowerCase().includes(q)
      );
    });
  }, [scope, query, config.playerCount]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Full Illustrated Hungarian Rulebooks (Offline Reader!) */}
      <section className="rounded-2xl border border-amber-400/35 bg-gradient-to-b from-[#1A213C] to-[#13182C] p-3.5 shadow-lg">
        <div className="mb-2.5 flex items-center gap-2 text-amber-300">
          <BookMarked className="h-4 w-4" />
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider">
            Teljes magyar szabálykönyvek (offline)
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setOpenBook('avalon')}
            className="flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-[#0E1220]/85 p-2 text-left transition hover:border-amber-400 active:scale-[0.98]"
          >
            <img
              src="./rulebooks/avalon/page_01.jpg"
              alt="Avalon szabálykönyv"
              className="h-14 w-10 shrink-0 rounded object-cover shadow"
            />
            <div className="min-w-0">
              <div className="font-display text-xs font-bold text-amber-100">
                Avalon Big Box
              </div>
              <div className="mt-0.5 text-[10.5px] text-slate-400">20 oldal • teljes PDF</div>
            </div>
          </button>

          <button
            onClick={() => setOpenBook('quest')}
            className="flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-[#0E1220]/85 p-2 text-left transition hover:border-amber-400 active:scale-[0.98]"
          >
            <img
              src="./rulebooks/quest/page_01.jpg"
              alt="Quest szabálykönyv"
              className="h-14 w-10 shrink-0 rounded object-cover shadow"
            />
            <div className="min-w-0">
              <div className="font-display text-xs font-bold text-amber-100">
                Quest + DC
              </div>
              <div className="mt-0.5 text-[10.5px] text-slate-400">14 oldal • teljes PDF</div>
            </div>
          </button>
        </div>
      </section>

      {/* Header + QR Share CTA */}
      <section className="rounded-2xl border border-amber-500/25 bg-[#151B30]/90 p-3.5 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
              Titkos súgó &amp; kártyaszótár
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Magyar + angol kártyanevek egy helyen, így senki nem buktatja le magát a szabálykönyv lapozgatásával.
            </p>
          </div>
          <button
            onClick={() => setShowQr(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-400/60 bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-200 active:scale-95"
          >
            <QrCode className="h-4 w-4" />
            QR
          </button>
        </div>

        {/* Scope Toggle */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#0E1220] p-1">
          <button
            onClick={() => setScope('active')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              scope === 'active'
                ? 'bg-amber-500/25 text-amber-200'
                : 'text-slate-400'
            }`}
          >
            Csak az aktuális parti ({analysis.activeRoleIds.length})
          </button>
          <button
            onClick={() => setScope('all')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition ${
              scope === 'all'
                ? 'bg-amber-500/25 text-amber-200'
                : 'text-slate-400'
            }`}
          >
            Összes {config.mode === 'avalon' ? 'Avalon' : 'Quest'} szerep
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Keresés magyar vagy angol névre (pl. Trickster, Ambush)..."
            className="w-full rounded-xl border border-slate-700 bg-[#0E1220] py-2 pl-9 pr-3 text-xs text-amber-50 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </section>

      {/* Role Cards */}
      <section className="space-y-2.5">
        {filteredRoles.map((role) => {
          const isGood = role.alignment === 'good';
          const roleImg = getRoleImagePath(role.id, config.mode);
          return (
            <div
              key={role.id}
              className={`rounded-2xl border p-3.5 ${
                isGood
                  ? 'border-sky-500/30 bg-gradient-to-br from-[#13203A] to-[#11172A]'
                  : 'border-rose-500/30 bg-gradient-to-br from-[#2B1424] to-[#151322]'
              }`}
            >
              <div className="flex items-start gap-3">
                {roleImg && (
                  <img
                    src={roleImg}
                    alt={role.nameHu}
                    loading="lazy"
                    className="h-16 w-12 shrink-0 rounded-lg object-contain drop-shadow-[0_3px_6px_rgba(0,0,0,0.7)]"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        {isGood ? (
                          <Shield className="h-4 w-4 shrink-0 text-sky-400" />
                        ) : (
                          <Swords className="h-4 w-4 shrink-0 text-rose-400" />
                        )}
                        <h3 className="font-display text-sm font-bold text-amber-50">
                          {role.nameHu}
                        </h3>
                      </div>
                      <div className="ml-5.5 text-[11px] italic text-slate-400">
                        {role.nameEn}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isGood
                          ? 'bg-sky-500/20 text-sky-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {isGood ? 'Jó' : 'Gonosz'}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs font-medium text-amber-100/95">
                    {role.summary}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {role.details}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {filteredRoles.length === 0 && (
          <div className="rounded-2xl border border-slate-800 bg-[#151B30]/60 p-6 text-center text-xs text-slate-400">
            Nincs találat erre a keresésre.
          </div>
        )}
      </section>

      {/* Avalon Plot Cards Dictionary */}
      {showPlotCards && filteredPlotCards.length > 0 && (
        <section className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 text-amber-300">
            <BookOpen className="h-4 w-4" />
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider">
              Cselszövéskártyák (Plot Cards)
            </h3>
          </div>

          {filteredPlotCards.map((card) => (
            <div
              key={card.id}
              className="rounded-2xl border border-amber-500/25 bg-[#151B30]/90 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-sm font-bold text-amber-100">
                    {card.nameHu}
                  </h4>
                  <div className="text-[11px] italic text-slate-400">{card.nameEn}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    {card.minPlayers}+
                  </span>
                  <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                    {card.timing === 'immediate' ? (
                      <Crown className="h-3 w-3" />
                    ) : card.timing === 'permanent' ? (
                      <Flower2 className="h-3 w-3" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    {card.timingLabel}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-200">{card.effect}</p>
            </div>
          ))}
        </section>
      )}

      {/* QR Code Share Modal */}
      {showQr && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-sm"
          onClick={() => setShowQr(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-amber-400/40 bg-[#151B30] p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-amber-200">
                Aktuális parti megosztása
              </h3>
              <button
                onClick={() => setShowQr(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-3 text-xs text-slate-300">
              A többiek telefonja ezzel a QR-kóddal vagy linkkel azonnal pontosan az aktív szerepeket és modulokat kapja meg!
            </p>
            <div
              className="mx-auto w-56 overflow-hidden rounded-2xl bg-[#FAF5E8] p-2 shadow-inner"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            <div className="mt-2 truncate text-[10.5px] text-slate-400">
              {shareUrl.split('#')[0]}
            </div>
            <button
              onClick={() => void copyLink()}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500/20 py-2.5 text-xs font-bold text-amber-200 ring-1 ring-amber-400/50"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Link kimásolva!' : 'Beállítás link másolása'}
            </button>
          </div>
        </div>
      )}
      {/* Fullscreen Offline Rulebook Viewer */}
      {openBook && (
        <RulebookViewer book={openBook} onClose={() => setOpenBook(null)} />
      )}
    </div>
  );
};
