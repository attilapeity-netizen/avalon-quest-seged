import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  Crown,
  Flame,
  Hand,
  Mail,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { GameConfig } from '../types/game';

interface EndgameTabProps {
  config: GameConfig;
}

export const EndgameTab: React.FC<EndgameTabProps> = ({ config }) => {
  if (config.mode === 'avalon') {
    return <AvalonEndgame config={config} />;
  }
  return <QuestEndgame config={config} />;
};

/* ==================== AVALON ENDGAME & EDGE-CASE RESOLVER ==================== */
const AvalonEndgame: React.FC<{ config: GameConfig }> = ({ config }) => {
  const a = config.avalon;

  // Sorcerer Magic calculator
  const [calcFails, setCalcFails] = useState(1);
  const [calcMagics, setCalcMagics] = useState(1);
  const [calcIsFourth7Plus, setCalcIsFourth7Plus] = useState(false);

  const baseFailed = calcIsFourth7Plus ? calcFails >= 2 : calcFails >= 1;
  const flipped = calcMagics % 2 === 1;
  const sorcererFinalSuccess = flipped ? baseFailed : !baseFailed;

  // Messengers 5th Quest backup calculator
  const [goodMsgs, setGoodMsgs] = useState(3);
  const [evilMsgs, setEvilMsgs] = useState(1);
  const [q5Fails, setQ5Fails] = useState(1);
  const goodBackup = goodMsgs >= 3;
  const evilBackup = evilMsgs >= 2;
  const netDelta = (evilBackup ? 1 : 0) - (goodBackup ? 1 : 0);
  const finalQ5Fails = Math.max(0, q5Fails + netDelta);

  // Guided Endgame Wizard state
  const [rogueWon, setRogueWon] = useState<boolean | null>(null);
  const [recruited, setRecruited] = useState<boolean | null>(null);
  const [assassinHit, setAssassinHit] = useState<boolean | null>(null);

  const resetWizard = () => {
    setRogueWon(null);
    setRecruited(null);
    setAssassinHit(null);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Guided Avalon Endgame Wizard */}
      <section className="rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#1A213A] to-[#12172A] p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-300">
            <Crosshair className="h-4 w-4" />
            <h2 className="font-display text-sm font-bold uppercase tracking-wider">
              Avalon végjáték-varázsló
            </h2>
          </div>
          <button
            onClick={resetWizard}
            className="flex items-center gap-1 rounded-lg bg-[#0E1220] px-2.5 py-1 text-[11px] text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
            Újra
          </button>
        </div>

        <div className="space-y-3">
          {/* Step 1: Rogue individual win check */}
          {a.rogue !== 'none' && (
            <div className="rounded-xl border border-slate-700 bg-[#0E1220]/80 p-3">
              <div className="text-xs font-bold text-amber-200">
                1. Zsivány egyéni győzelem ellenőrzése
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Kijátszotta-e a Jó Zsivány a <em>Zsivány Sikert</em> a 3. sikeres és egy korábbi körben (vagy a Gonosz Zsivány a <em>Zsivány Kudarcot</em> a 3. elbukott és egy korábbi körben)?
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setRogueWon(true)}
                  className={`rounded-lg py-2 text-xs font-bold ${
                    rogueWon === true
                      ? 'bg-amber-400 text-[#0E1220]'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Igen – A Zsivány nyert!
                </button>
                <button
                  onClick={() => setRogueWon(false)}
                  className={`rounded-lg py-2 text-xs font-bold ${
                    rogueWon === false
                      ? 'bg-sky-500/30 text-sky-200 ring-1 ring-sky-400'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Nem – Tovább
                </button>
              </div>
            </div>
          )}

          {rogueWon === true ? (
            <WinnerBanner
              title="A Zsivány egyéni győzelmet aratott!"
              subtitle="A szabálykönyv szerint a Merénylet fázis elmarad."
              color="amber"
            />
          ) : (
            <>
              {/* Step 2: Untrustworthy Servant Recruitment Stage */}
              {a.untrustworthyServant && (
                <div className="rounded-xl border border-amber-500/30 bg-[#0E1220]/80 p-3">
                  <div className="text-xs font-bold text-amber-200">
                    Toborzási fázis (Megbízhatatlan Szolga)
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    A Merénylet fázis ELŐTT az Orgyilkosnak 1 tippje van: ki a Megbízhatatlan Szolga?
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setRecruited(true)}
                      className={`rounded-lg py-2 text-xs font-bold ${
                        recruited === true
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Eltalálta! (Átáll Gonosznak)
                    </button>
                    <button
                      onClick={() => setRecruited(false)}
                      className={`rounded-lg py-2 text-xs font-bold ${
                        recruited === false
                          ? 'bg-sky-500/30 text-sky-200 ring-1 ring-sky-400'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Tévedett (Jó marad)
                    </button>
                  </div>
                  {recruited === true && (
                    <p className="mt-2 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-xs text-rose-200">
                      A Megbízhatatlan Szolga megerősíti, <strong>Gonosz lesz</strong>, és az Orgyilkos helyett <strong>ő nevezi meg Merlint!</strong>
                    </p>
                  )}
                </div>
              )}

              {/* Step 3: Assassination Stage */}
              {a.merlin && (
                <div className="rounded-xl border border-rose-500/35 bg-[#0E1220]/80 p-3">
                  <div className="text-xs font-bold text-rose-300">
                    Merénylet fázis (3 sikeres Küldetés után)
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    {recruited === true
                      ? 'Az átállt Megbízhatatlan Szolga megnevez egy Jó játékost Merlinként.'
                      : a.messengers
                        ? 'Az Orgyilkos bejelenti a célpontját: Merlint VAGY mindkét Jó Hírnököt próbálja eltalálni (utóbbinál mindkettőt pontosan meg kell neveznie!).'
                        : 'A Gonoszok kártyafelfedés nélkül megbeszélik, majd az Orgyilkos megnevez egy Jó játékost Merlinként.'}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setAssassinHit(true)}
                      className={`rounded-lg py-2 text-xs font-bold ${
                        assassinHit === true
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Eltalálta!
                    </button>
                    <button
                      onClick={() => setAssassinHit(false)}
                      className={`rounded-lg py-2 text-xs font-bold ${
                        assassinHit === false
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Mellé lőtt!
                    </button>
                  </div>
                </div>
              )}

              {assassinHit === true && (
                <WinnerBanner
                  title="A GONOSZOK NYERTEK!"
                  subtitle={
                    recruited
                      ? 'Az átállt Megbízhatatlan Szolga sikeresen leleplezte Merlint!'
                      : 'Az Orgyilkos elorozta a győzelmet a Jók elől!'
                  }
                  color="evil"
                />
              )}
              {assassinHit === false && (
                <WinnerBanner
                  title="A JÓK GYŐZEDELMESKEDTEK!"
                  subtitle="A merénylet kudarcot vallott – Artúr és a jóság győzött!"
                  color="good"
                />
              )}
            </>
          )}
        </div>
      </section>

      {/* Sorcerer Magic Flip Calculator */}
      {a.sorcerer && (
        <section className="rounded-2xl border border-purple-500/35 bg-[#151B30]/90 p-3.5">
          <div className="mb-2 flex items-center gap-2 text-purple-300">
            <Flame className="h-4 w-4" />
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">
              Varázsló modul – Eredmény-kalkulátor
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="mb-1 text-slate-300">Kudarc kártyák száma</div>
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((n) => (
                  <button
                    key={n}
                    onClick={() => setCalcFails(n)}
                    className={`h-8 flex-1 rounded-lg font-bold ${
                      calcFails === n ? 'bg-rose-600 text-white' : 'bg-[#0E1220] text-slate-400'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1 text-slate-300">Varázslat (Magic) lapok</div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((n) => (
                  <button
                    key={n}
                    onClick={() => setCalcMagics(n)}
                    className={`h-8 flex-1 rounded-lg font-bold ${
                      calcMagics === n ? 'bg-purple-500 text-white' : 'bg-[#0E1220] text-slate-400'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <label className="mt-2.5 flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={calcIsFourth7Plus}
              onChange={(e) => setCalcIsFourth7Plus(e.target.checked)}
              className="h-4 w-4 accent-purple-400"
            />
            <span>4. Küldetés 7+ játékosnál (alapból 2 Kudarc kell)</span>
          </label>
          <div
            className={`mt-3 rounded-xl px-3 py-2 text-center text-xs font-bold ${
              sorcererFinalSuccess
                ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/50'
                : 'bg-rose-600/20 text-rose-200 ring-1 ring-rose-500/50'
            }`}
          >
            Végeredmény: A KÜLDETÉS {sorcererFinalSuccess ? 'SIKERES!' : 'ELBUKOTT!'} (
            {flipped ? '1× megfordítva' : calcMagics === 2 ? '2× megfordítva = eredeti' : 'nincs fordítás'})
          </div>
        </section>
      )}

      {/* Messengers 5th Quest Backup Calculator */}
      {a.messengers && (
        <section className="rounded-2xl border border-emerald-500/35 bg-[#151B30]/90 p-3.5">
          <div className="mb-2 flex items-center gap-2 text-emerald-300">
            <Mail className="h-4 w-4" />
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">
              Hírnökök – 5. Küldetés erősítés-kalkulátor
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <MiniCounter label="Jó Üzenet" value={goodMsgs} max={4} onChange={setGoodMsgs} color="sky" />
            <MiniCounter label="Gonosz Üz." value={evilMsgs} max={2} onChange={setEvilMsgs} color="rose" />
            <MiniCounter label="5. kör Kudarc" value={q5Fails} max={5} onChange={setQ5Fails} color="amber" />
          </div>
          <div className="mt-2.5 rounded-xl bg-[#0E1220] px-3 py-2 text-xs text-slate-200">
            {goodBackup && evilBackup
              ? 'Mindkét oldal erősítése aktiválódott → kioltják egymást (nincs változás)!'
              : goodBackup
                ? 'Jó erősítés (3+): 1 Kudarc eltávolítva az 5. Küldetésből!'
                : evilBackup
                  ? 'Gonosz erősítés (2+): +1 Kudarc hozzáadva az 5. Küldetéshez!'
                  : 'Egyik oldal sem ért el elég Üzenetjelzőt.'}
            <div className="mt-1 font-bold text-amber-300">
              Végleges Kudarc kártyák az 5. Küldetésben: {finalQ5Fails} db →{' '}
              {finalQ5Fails === 0 ? 'KÜLDETÉS SIKERES!' : 'KÜLDETÉS ELBUKOTT!'}
            </div>
          </div>
        </section>
      )}

      {/* Excalibur & Plot Cards Precedence Guide */}
      {(a.excalibur || a.plotCards) && (
        <section className="rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5 text-xs">
          <div className="mb-1.5 flex items-center gap-2 text-amber-300">
            <Sparkles className="h-4 w-4" />
            <h3 className="font-display text-xs font-bold uppercase tracking-wider">
              Kártya-sorrendi szabályok (Excalibur &amp; Plot Cards)
            </h3>
          </div>
          <ul className="space-y-1.5 text-slate-300">
            <li>• <strong>„Megtaláltunk!” (We Found You!):</strong> még a küldetéskártyák kiválasztása előtt kell bejelenteni; az így felfordított lapokat az Excalibur <strong>nem cserélheti ki</strong>.</li>
            <li>• <strong>Excalibur → „Lesből támadás” (Ambush):</strong> az Excalibur cseréje mindig megelőzi a Lesből támadás megtekintését.</li>
            <li>• <strong>Több Cselszövéskártya egyszerre:</strong> a sorrend a Vezetőtől indulva, az óramutató járása szerint halad. Aki passzol egy alkalommal, később ugyanarra az eseményre már nem játszhat ki lapot.</li>
          </ul>
        </section>
      )}
    </div>
  );
};

/* ==================== QUEST ENDGAME WIZARD ==================== */
const QuestEndgame: React.FC<{ config: GameConfig }> = ({ config }) => {
  const q = config.quest;
  const isDC = config.mode === 'quest_dc';
  const hasHunt = q.blindHunter > 0 && (config.playerCount >= 6 || isDC);

  const [hunterVotePassed, setHunterVotePassed] = useState<boolean | null>(
    q.hunterVariant ? null : true
  );
  const [hunterChoseHunt, setHunterChoseHunt] = useState<boolean | null>(hasHunt ? null : false);
  const [huntSuccess, setHuntSuccess] = useState<boolean | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [lastChanceOutcome, setLastChanceOutcome] = useState<'good' | 'evil' | 'all_evil_leaders' | null>(null);

  const reset = () => {
    setHunterVotePassed(q.hunterVariant ? null : true);
    setHunterChoseHunt(hasHunt ? null : false);
    setHuntSuccess(null);
    setCheckedSteps({});
    setLastChanceOutcome(null);
  };

  const lastChanceSteps = [
    {
      title: '1. „3… 2… 1… Mutatás!”',
      desc:
        q.apprentice > 0
          ? 'Mindenki 2 játékosra mutat – KIVÉVE a Tanítványt (Apprentice), aki először csak 1 kezét emeli fel!'
          : 'Háromra minden játékos egyszerre két másik játékosra mutat.',
    },
    {
      title: '2. „Mordred csatlósai, engedjétek le a kezeteket!”',
      desc: [
        'Ettől kezdve csak a Jó játékosok mutatnak.',
        q.mutineer > 0
          ? 'LÁZADÓ (Mutineer): fent hagyhatja a kezét! Ha a végén 2 Jóra mutat, átáll a Jókhoz – de a Jóknak a Lázadóra IS mutatniuk kell a győzelemhez!'
          : '',
        q.revealer > 0
          ? 'FELFÖDŐ (Revealer): már felfedte magát; rá nem kell és nem szabad mutatni!'
          : '',
      ]
        .filter(Boolean)
        .join(' '),
    },
    ...(q.apprentice > 0
      ? [
          {
            title: '3. Tanítvány (Apprentice) 2. keze',
            desc: 'Miután a csatlósok leengedték a kezüket, a Tanítvány felemelheti a második kezét is.',
          },
        ]
      : []),
    ...(q.duke > 0
      ? [
          {
            title: 'Herceg (Duke) akciója',
            desc: 'A Herceg a szerepek felfedése után leengedtetheti bármelyik játékos egyik mutató kezét.',
          },
        ]
      : []),
    ...(q.archduke > 0
      ? [
          {
            title: 'Főherceg (Archduke) akciója',
            desc: 'Miután a csatlósok leengedték a kezüket, a Főherceg átirányíthatja bármelyik játékos egyik kezét másvalakire.',
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4 pb-6">
      <section className="rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#1A213A] to-[#12172A] p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-300">
            <Crown className="h-4 w-4" />
            <h2 className="font-display text-sm font-bold uppercase tracking-wider">
              Quest Végső Küldetés varázsló
            </h2>
          </div>
          <button
            onClick={reset}
            className="flex items-center gap-1 rounded-lg bg-[#0E1220] px-2.5 py-1 text-[11px] text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
            Újra
          </button>
        </div>

        <div className="space-y-3">
          {/* Optional Hunter Variant Vote */}
          {hasHunt && q.hunterVariant && (
            <div className="rounded-xl border border-purple-400/40 bg-[#0E1220]/80 p-3">
              <div className="text-xs font-bold text-purple-300">
                Vadász változat – Titkos szavazás
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Minden játékos kijátszik egy küldetéskártyát (Jók csak Sikert, Gonoszok Sikert vagy Kudarcot). Összekeverés után hány Kudarc lett?
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setHunterVotePassed(true);
                    setHunterChoseHunt(true);
                  }}
                  className={`rounded-lg py-2 text-xs font-bold ${
                    hunterVotePassed === true ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  2+ Kudarc → Vadászat!
                </button>
                <button
                  onClick={() => {
                    setHunterVotePassed(false);
                    setHunterChoseHunt(false);
                  }}
                  className={`rounded-lg py-2 text-xs font-bold ${
                    hunterVotePassed === false ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  0–1 Kudarc → Utolsó esély
                </button>
              </div>
            </div>
          )}

          {/* Blind Hunter Decision */}
          {hasHunt && hunterVotePassed !== false && (
            <div className="rounded-xl border border-rose-500/35 bg-[#0E1220]/80 p-3">
              <div className="text-xs font-bold text-rose-300">
                A Vak Vadász döntése (5 perces vita után)
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Az utolsó Vezető megkérdezi: <em>„Vak Vadász, ha ki szeretnéd hagyni a Jók utolsó esélyét és megkezdenéd a Vadászatot, tedd meg most!”</em>
              </p>

              {!q.hunterVariant && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setHunterChoseHunt(true)}
                    className={`rounded-lg py-2 text-xs font-bold ${
                      hunterChoseHunt === true ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Vadászik!
                  </button>
                  <button
                    onClick={() => {
                      setHunterChoseHunt(false);
                      setHuntSuccess(null);
                    }}
                    className={`rounded-lg py-2 text-xs font-bold ${
                      hunterChoseHunt === false
                        ? 'bg-sky-500/30 text-sky-200 ring-1 ring-sky-400'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Csendben marad
                  </button>
                </div>
              )}

              {hunterChoseHunt === true && (
                <div className="mt-3 space-y-2 border-t border-slate-800 pt-2.5">
                  <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-2 text-[11.5px] text-amber-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div className="space-y-1">
                      <div><strong>Szabályok a Vadászat alatt (csak a Vak Vadász beszélhet!):</strong></div>
                      {q.cleric > 0 && <div>• A <strong>Papot (Cleric)</strong> kötelező az egyik szerepként azonosítani!</div>}
                      {q.arthur > 0 && <div>• Ha elsőként <strong>Artúrt</strong> találja el, a Gonoszok azonnal nyernek (2. tipp nem kell)!</div>}
                      {isDC && config.playerCount <= 5 && (
                        <div>• <strong>Director’s Cut (4–5 fő):</strong> a tábla alá tett 3. Jó kártya is megnevezhető!</div>
                      )}
                      <div>• A Herceg, Főherceg és Tanítvány <em>Artúr hűséges szolgájaként</em> is megnevezhető.</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setHuntSuccess(true)}
                      className={`rounded-lg py-2 text-xs font-bold ${
                        huntSuccess === true ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Mindkét tipp helyes!
                    </button>
                    <button
                      onClick={() => setHuntSuccess(false)}
                      className={`rounded-lg py-2 text-xs font-bold ${
                        huntSuccess === false ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      Legalább 1 téves!
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {hunterChoseHunt === true && huntSuccess === true && (
            <WinnerBanner
              title="A GONOSZOK NYERTEK!"
              subtitle="A Vak Vadász sikeresen levadászta a Jó szerepeket – nincs utolsó esély!"
              color="evil"
            />
          )}
          {hunterChoseHunt === true && huntSuccess === false && (
            <WinnerBanner
              title="A JÓK NYERTEK!"
              subtitle="A Vak Vadász elhibázta a Vadászatot!"
              color="good"
            />
          )}

          {/* Good's Last Chance Sequence */}
          {hunterChoseHunt === false && (
            <div className="space-y-2.5 rounded-xl border border-sky-400/35 bg-[#0E1220]/85 p-3">
              <div className="flex items-center gap-2 text-sky-300">
                <Hand className="h-4 w-4" />
                <h3 className="text-xs font-bold uppercase tracking-wide">
                  A Jók utolsó esélye – Pontos sorrend
                </h3>
              </div>

              <div className="space-y-1.5">
                {lastChanceSteps.map((s, idx) => {
                  const done = !!checkedSteps[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => setCheckedSteps((p) => ({ ...p, [idx]: !p[idx] }))}
                      className={`flex w-full items-start gap-2 rounded-xl border p-2.5 text-left text-xs transition ${
                        done
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-slate-400'
                          : 'border-slate-700 bg-[#151B30]/70 text-slate-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          done ? 'text-emerald-400' : 'text-slate-600'
                        }`}
                      />
                      <div>
                        <div className="font-bold text-amber-100">{s.title}</div>
                        <div className="mt-0.5 leading-relaxed opacity-90">{s.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-slate-800 pt-2.5">
                <div className="mb-2 text-xs font-semibold text-slate-200">
                  Minden Gonoszra – és KIZÁRÓLAG Gonoszokra – mutatnak a Jók?
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    onClick={() => setLastChanceOutcome('good')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ${
                      lastChanceOutcome === 'good'
                        ? 'bg-sky-500 text-white'
                        : 'bg-slate-800 text-sky-200'
                    }`}
                  >
                    <Shield className="h-4 w-4" />
                    Igen – Pontosan minden Gonoszt eltaláltak!
                  </button>
                  <button
                    onClick={() => setLastChanceOutcome('evil')}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ${
                      lastChanceOutcome === 'evil'
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-800 text-rose-200'
                    }`}
                  >
                    <Swords className="h-4 w-4" />
                    Nem – Maradt ki Gonosz, vagy Jóra is mutattak
                  </button>
                  <button
                    onClick={() => setLastChanceOutcome('all_evil_leaders')}
                    className={`rounded-xl py-2 text-[11.5px] font-semibold ${
                      lastChanceOutcome === 'all_evil_leaders'
                        ? 'bg-amber-400 text-[#0E1220]'
                        : 'bg-slate-900 text-amber-300 ring-1 ring-amber-500/30'
                    }`}
                  >
                    Ritka kivétel: Minden egyes Küldetés Vezetője Gonosz volt!
                  </button>
                </div>
              </div>
            </div>
          )}

          {lastChanceOutcome === 'good' && (
            <WinnerBanner
              title="A JÓK FORDÍTOTTAK ÉS NYERTEK!"
              subtitle="A Jók utolsó esélye hibátlanul sikerült!"
              color="good"
            />
          )}
          {lastChanceOutcome === 'evil' && (
            <WinnerBanner
              title="A GONOSZOK NYERTEK!"
              subtitle="Mordred csatlósai megúszták a leleplezést!"
              color="evil"
            />
          )}
          {lastChanceOutcome === 'all_evil_leaders' && (
            <WinnerBanner
              title="A JÓK NYERTEK (RITKA KIVÉTEL)!"
              subtitle="Mivel minden egyes Küldetés Vezetője Gonosz volt, a szabálykönyv szerint a Jók nyernek!"
              color="good"
            />
          )}
        </div>
      </section>
    </div>
  );
};

const WinnerBanner: React.FC<{
  title: string;
  subtitle: string;
  color: 'good' | 'evil' | 'amber';
}> = ({ title, subtitle, color }) => {
  const styles =
    color === 'good'
      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
      : color === 'evil'
        ? 'border-rose-500 bg-rose-600/25 text-rose-100'
        : 'border-amber-400 bg-amber-500/25 text-amber-100';

  return (
    <div className={`rounded-2xl border p-4 text-center shadow-lg ${styles}`}>
      <Trophy className="mx-auto mb-1.5 h-7 w-7 text-amber-300" />
      <div className="font-display text-lg font-bold tracking-wide">{title}</div>
      <div className="mt-1 text-xs opacity-90">{subtitle}</div>
    </div>
  );
};

const MiniCounter: React.FC<{
  label: string;
  value: number;
  max: number;
  onChange: (v: number) => void;
  color: 'sky' | 'rose' | 'amber';
}> = ({ label, value, max, onChange, color }) => {
  const badge =
    color === 'sky'
      ? 'text-sky-300'
      : color === 'rose'
        ? 'text-rose-400'
        : 'text-amber-300';
  return (
    <div className="rounded-xl bg-[#0E1220] p-2 text-center">
      <div className="text-[10.5px] text-slate-400">{label}</div>
      <div className={`my-1 font-display text-lg font-bold ${badge}`}>{value}</div>
      <div className="flex justify-center gap-1">
        <button
          onClick={() => onChange(Math.max(0, value - 1))}
          className="h-6 w-7 rounded bg-slate-800 text-slate-200"
        >
          -
        </button>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          className="h-6 w-7 rounded bg-slate-800 text-slate-200"
        >
          +
        </button>
      </div>
    </div>
  );
};
