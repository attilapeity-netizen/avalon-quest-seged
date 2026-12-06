import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  Dice5,
  Minus,
  Plus,
  Scale,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  AvalonOptions,
  GameConfig,
  GameMode,
  LancelotVariant,
  QuestOptions,
  RogueOption,
} from '../types/game';
import { analyzeSetup, ChecklistVisual, createQuestPreset } from '../data/rulesData';

interface SetupTabProps {
  config: GameConfig;
  onChange: (next: GameConfig) => void;
  onStartNewGame: (randomLeaderIdx?: number) => void;
}

export const SetupTab: React.FC<SetupTabProps> = ({ config, onChange, onStartNewGame }) => {
  const [showNames, setShowNames] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [zoomVisual, setZoomVisual] = useState<ChecklistVisual | null>(null);
  const analysis = analyzeSetup(config);

  const setMode = (mode: GameMode) => {
    let playerCount = config.playerCount;
    if (mode === 'avalon' && playerCount < 5) playerCount = 5;
    const nextQuest =
      mode === 'quest_dc'
        ? createQuestPreset('dc', playerCount, config.quest.dcSixPlusChoice)
        : mode === 'quest'
          ? createQuestPreset(config.quest.preset === 'dc' ? 'recommended' : config.quest.preset === 'custom' ? 'recommended' : config.quest.preset, playerCount)
          : config.quest;
    setCheckedItems({});
    onChange({ ...config, mode, playerCount, quest: nextQuest });
  };

  const setPlayerCount = (count: number) => {
    const min = config.mode === 'avalon' ? 5 : 4;
    const clamped = Math.max(min, Math.min(10, count));
    let nextQuest = config.quest;
    if (config.mode === 'quest_dc') {
      nextQuest = createQuestPreset('dc', clamped, config.quest.dcSixPlusChoice);
    } else if (config.mode === 'quest' && config.quest.preset !== 'custom') {
      nextQuest = createQuestPreset(config.quest.preset === 'dc' ? 'recommended' : config.quest.preset, clamped);
    }
    setCheckedItems({});
    onChange({ ...config, playerCount: clamped, quest: nextQuest });
  };

  const updateAvalon = (patch: Partial<AvalonOptions>) => {
    onChange({ ...config, avalon: { ...config.avalon, ...patch } });
  };

  const updateQuest = (patch: Partial<QuestOptions>, markCustom = true) => {
    onChange({
      ...config,
      quest: {
        ...config.quest,
        ...patch,
        preset: markCustom ? 'custom' : (patch.preset ?? config.quest.preset),
      },
    });
  };

  const applyQuestPreset = (preset: 'standard' | 'recommended' | 'dc') => {
    const nextMode: GameMode = preset === 'dc' ? 'quest_dc' : 'quest';
    onChange({
      ...config,
      mode: nextMode,
      quest: createQuestPreset(preset, config.playerCount, config.quest.dcSixPlusChoice),
    });
  };

  // Balance meter position: -5 -> 0%, 0 -> 50%, +5 -> 100%
  const meterPercent = ((analysis.balanceScore + 5) / 10) * 100;

  return (
    <div className="space-y-4 pb-6">
      {/* 1. Game Mode Switcher */}
      <section className="rounded-2xl border border-amber-500/25 bg-[#151B30]/90 p-3.5 shadow-lg">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
            Játékmód
          </h2>
          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-200">
            {config.mode === 'avalon' ? '5–10 fő' : '4–10 fő'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'avalon' as GameMode, label: 'Avalon', sub: 'Big Box' },
            { id: 'quest' as GameMode, label: 'Quest', sub: 'Alap / Opc.' },
            { id: 'quest_dc' as GameMode, label: 'Quest', sub: "Director's Cut" },
          ].map((m) => {
            const active = config.mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`rounded-xl border px-2 py-2.5 text-center transition-all ${
                  active
                    ? 'border-amber-400 bg-amber-500/20 text-amber-100 shadow-md shadow-amber-900/30'
                    : 'border-slate-700/80 bg-[#0E1220]/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <div className="font-display text-sm font-bold">{m.label}</div>
                <div className="text-[11px] opacity-80">{m.sub}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Player Count & Names */}
      <section className="rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
              Játékosok száma
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlayerCount(config.playerCount - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600 bg-[#0E1220] text-slate-200 active:scale-95"
              aria-label="Kevesebb játékos"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-display text-xl font-bold text-amber-200">
              {config.playerCount}
            </span>
            <button
              onClick={() => setPlayerCount(config.playerCount + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600 bg-[#0E1220] text-slate-200 active:scale-95"
              aria-label="Több játékos"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Good / Evil Split Pill */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#0E1220]/80 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 text-sky-300">
            <Shield className="h-4 w-4" />
            <span>
              <strong>{analysis.goodTotal} Jó</strong>
              {config.mode === 'quest_dc' && config.playerCount <= 5 && (
                <span className="ml-1 text-amber-300">(+1 tábla alatt)</span>
              )}
            </span>
          </div>
          <div className="text-slate-500">vs.</div>
          <div className="flex items-center gap-1.5 text-rose-400">
            <Swords className="h-4 w-4" />
            <strong>{analysis.evilTotal} Gonosz</strong>
          </div>
        </div>

        {/* Toggle Player Names Editor */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setShowNames((v) => !v)}
            className="rounded-lg border border-slate-600 bg-[#0E1220] px-2.5 py-1.5 text-xs font-semibold text-amber-200 active:scale-95"
          >
            {showNames ? 'Nevek elrejtése ▲' : '✎ Játékosnevek megadása'}
          </button>
          <button
            onClick={() => {
              const rnd = Math.floor(Math.random() * config.playerCount);
              onStartNewGame(rnd);
            }}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 active:scale-95"
          >
            <Dice5 className="h-3.5 w-3.5" />
            Vezető sorsolás &amp; Új parti
          </button>
        </div>

        {showNames && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {Array.from({ length: config.playerCount }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-5 text-right text-xs text-slate-400">{idx + 1}.</span>
                <input
                  type="text"
                  value={config.players[idx] ?? `Játékos ${idx + 1}`}
                  onChange={(e) => {
                    const next = [...config.players];
                    next[idx] = e.target.value;
                    onChange({ ...config, players: next });
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#0E1220] px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Balance Gauge */}
      <section className="rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
              Egyensúly-mérő
            </h2>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              Math.abs(analysis.balanceScore) <= 1.2
                ? 'bg-emerald-500/20 text-emerald-300'
                : analysis.balanceScore > 0
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            {analysis.balanceLabel}
          </span>
        </div>

        <div className="relative h-3 w-full overflow-hidden rounded-full bg-gradient-to-r from-rose-600/80 via-emerald-600/60 to-sky-500/80">
          <div className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-white/50" />
          <div
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0E1220] bg-amber-300 shadow transition-all duration-300"
            style={{ left: `${meterPercent}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-slate-400">
          <span className="text-rose-400">Gonosz előny</span>
          <span>Kiegyensúlyozott</span>
          <span className="text-sky-300">Jó előny</span>
        </div>

        {analysis.warnings.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {analysis.warnings.map((w, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-xs text-amber-200"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Role & Module Selector */}
      {config.mode === 'avalon' ? (
        <section className="space-y-3 rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
            Avalon karakterek és modulok
          </h2>

          {/* Core & Classic Special Roles */}
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Alap &amp; Klasszikus szerepek
            </div>
            <div className="grid grid-cols-2 gap-2">
              <RoleToggle
                label="Merlin"
                sub="Jó (+2)"
                side="good"
                active={config.avalon.merlin}
                onClick={() => updateAvalon({ merlin: !config.avalon.merlin })}
              />
              <RoleToggle
                label="Orgyilkos"
                sub="Gonosz (-2)"
                side="evil"
                active={config.avalon.assassin}
                onClick={() => updateAvalon({ assassin: !config.avalon.assassin })}
              />
              <RoleToggle
                label="Percival"
                sub="Jó (+2)"
                side="good"
                active={config.avalon.percival}
                onClick={() => updateAvalon({ percival: !config.avalon.percival })}
              />
              <RoleToggle
                label="Morgana"
                sub="Gonosz (-2)"
                side="evil"
                active={config.avalon.morgana}
                onClick={() => updateAvalon({ morgana: !config.avalon.morgana })}
              />
              <RoleToggle
                label="Mordred"
                sub="Gonosz (-2)"
                side="evil"
                active={config.avalon.mordred}
                onClick={() => updateAvalon({ mordred: !config.avalon.mordred })}
              />
              <RoleToggle
                label="Oberon"
                sub="Gonosz (+2 Jó)"
                side="evil"
                active={config.avalon.oberon}
                onClick={() => updateAvalon({ oberon: !config.avalon.oberon })}
              />
            </div>
          </div>

          {/* Big Box Additional Characters */}
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Big Box további karakterek
            </div>
            <div className="grid grid-cols-2 gap-2">
              <RoleToggle
                label="Pap (Cleric)"
                sub="Jó • látja a Vezetőt"
                side="good"
                active={config.avalon.cleric}
                onClick={() => updateAvalon({ cleric: !config.avalon.cleric })}
              />
              <RoleToggle
                label="Bajkeverő"
                sub="Jó • hazudik"
                side="good"
                active={config.avalon.troublemaker}
                onClick={() => updateAvalon({ troublemaker: !config.avalon.troublemaker })}
              />
              <RoleToggle
                label="Szélhámos"
                sub="Gonosz • hazudhat"
                side="evil"
                active={config.avalon.trickster}
                onClick={() => updateAvalon({ trickster: !config.avalon.trickster })}
              />
              <RoleToggle
                label="Őrült (Lunatic)"
                sub="Gonosz • mindig buktat"
                side="evil"
                active={config.avalon.lunatic}
                onClick={() => updateAvalon({ lunatic: !config.avalon.lunatic })}
              />
              <RoleToggle
                label="Brutális (Brute)"
                sub="Gonosz • csak 1–3. kör"
                side="evil"
                active={config.avalon.brute}
                onClick={() => updateAvalon({ brute: !config.avalon.brute })}
              />
              <RoleToggle
                label="Felfedő (Revealer)"
                sub="Gonosz • 2. bukás után"
                side="evil"
                active={config.avalon.revealer}
                onClick={() => updateAvalon({ revealer: !config.avalon.revealer })}
              />
              <RoleToggle
                label="Megbízhatatlan Szolga"
                sub="Jó • átállhat!"
                side="good"
                active={config.avalon.untrustworthyServant}
                onClick={() =>
                  updateAvalon({ untrustworthyServant: !config.avalon.untrustworthyServant })
                }
              />
            </div>
          </div>

          {/* Modules */}
          <div className="space-y-2.5 border-t border-slate-700/60 pt-2.5">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Modulok és opcionális szabályok
            </div>

            {/* Lancelot selector */}
            <div className="rounded-xl bg-[#0E1220]/70 p-2.5">
              <div className="mb-1.5 text-xs font-semibold text-amber-200">Lancelot modul (1 Jó + 1 Gonosz)</div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'none' as LancelotVariant, label: 'Ki' },
                  { id: 'base' as LancelotVariant, label: 'Alap' },
                  { id: 'v1' as LancelotVariant, label: '1. vált.' },
                  { id: 'v2' as LancelotVariant, label: '2. vált.' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updateAvalon({ lancelot: opt.id })}
                    className={`rounded-lg py-1.5 text-xs font-medium ${
                      config.avalon.lancelot === opt.id
                        ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                        : 'bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rogue selector */}
            <div className="rounded-xl bg-[#0E1220]/70 p-2.5">
              <div className="mb-1.5 text-xs font-semibold text-amber-200">Zsivány modul (Rogue + Őrszem)</div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'none' as RogueOption, label: 'Ki' },
                  { id: 'good' as RogueOption, label: 'Csak Jó' },
                  { id: 'evil' as RogueOption, label: 'Csak G.' },
                  { id: 'both' as RogueOption, label: 'Mindkettő' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updateAvalon({ rogue: opt.id })}
                    className={`rounded-lg py-1.5 text-xs font-medium ${
                      config.avalon.rogue === opt.id
                        ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                        : 'bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <RoleToggle
                label="Varázsló modul"
                sub="2 Varázsló + Magic"
                side="neutral"
                active={config.avalon.sorcerer}
                onClick={() => updateAvalon({ sorcerer: !config.avalon.sorcerer })}
              />
              <RoleToggle
                label="Hírnökök modul"
                sub="2 Jó + 1 Gonosz"
                side="neutral"
                active={config.avalon.messengers}
                onClick={() => updateAvalon({ messengers: !config.avalon.messengers })}
              />
              <RoleToggle
                label="A Tó Hölgye"
                sub="7+ fő • hűségvizsgálat"
                side="neutral"
                active={config.avalon.ladyOfTheLake}
                onClick={() => updateAvalon({ ladyOfTheLake: !config.avalon.ladyOfTheLake })}
              />
              <RoleToggle
                label="Excalibur"
                sub="kártyacsere"
                side="neutral"
                active={config.avalon.excalibur}
                onClick={() => updateAvalon({ excalibur: !config.avalon.excalibur })}
              />
              <RoleToggle
                label="Cselszövéskártyák"
                sub="Plot Cards (7 / 15)"
                side="neutral"
                active={config.avalon.plotCards}
                onClick={() => updateAvalon({ plotCards: !config.avalon.plotCards })}
              />
              <RoleToggle
                label="Csapdaállító"
                sub="8+ fő • +1 fő/csapat"
                side="neutral"
                active={config.avalon.trapper}
                onClick={() => updateAvalon({ trapper: !config.avalon.trapper })}
              />
            </div>

            {config.avalon.sorcerer && (
              <label className="flex items-center gap-2 rounded-lg bg-[#0E1220]/70 px-3 py-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={config.avalon.sorcererHiddenEvil}
                  onChange={(e) => updateAvalon({ sorcererHiddenEvil: e.target.checked })}
                  className="h-4 w-4 accent-amber-400"
                />
                <span>Opcionális szabály: a Gonosz Varázsló nem fedi fel magát a Felfedési fázisban.</span>
              </label>
            )}
            {config.avalon.messengers && (
              <label className="flex items-center gap-2 rounded-lg bg-[#0E1220]/70 px-3 py-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={config.avalon.messengersSeniorKnowsJunior}
                  onChange={(e) => updateAvalon({ messengersSeniorKnowsJunior: e.target.checked })}
                  className="h-4 w-4 accent-amber-400"
                />
                <span>Opcionális szabály: az Idősebb Hírnök megismeri a Fiatalabb Hírnököt.</span>
              </label>
            )}
          </div>
        </section>
      ) : (
        <section className="space-y-3 rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
              Quest szerepek és változatok
            </h2>
            <span className="text-[11px] text-rose-300">Morgan le Fay kötelező (1)</span>
          </div>

          {/* Quick Presets */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'standard' as const, label: 'Alapjáték' },
              { id: 'recommended' as const, label: 'Ajánlott opc.' },
              { id: 'dc' as const, label: "Director's Cut" },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => applyQuestPreset(p.id)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                  config.quest.preset === p.id
                    ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                    : 'bg-[#0E1220] text-slate-300 ring-1 ring-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Special 4-player side / DC 6+ choice */}
          {config.playerCount === 4 && config.mode === 'quest' && (
            <div className="rounded-xl bg-[#0E1220]/70 p-2.5">
              <div className="mb-1.5 text-xs font-semibold text-amber-200">4 fős tábla oldal választása</div>
              <div className="grid grid-cols-2 gap-2">
                {(['A', 'B'] as const).map((side) => (
                  <button
                    key={side}
                    onClick={() => updateQuest({ fourPlayerSide: side }, false)}
                    className={`rounded-lg py-1.5 text-xs font-medium ${
                      config.quest.fourPlayerSide === side
                        ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {side === 'A' ? '2 – 3 – 3 – 2' : '2 – 3 – 2 – 3'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {config.mode === 'quest_dc' && config.playerCount >= 6 && (
            <div className="rounded-xl bg-[#0E1220]/70 p-2.5">
              <div className="mb-1.5 text-xs font-semibold text-amber-200">
                Director’s Cut (6–10 fő): „1 az egyikből”
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    onChange({
                      ...config,
                      quest: createQuestPreset('dc', config.playerCount, 'youth'),
                    })
                  }
                  className={`rounded-lg py-1.5 text-xs font-medium ${
                    config.quest.youth > 0
                      ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Ifjú (Youth)
                </button>
                <button
                  onClick={() =>
                    onChange({
                      ...config,
                      quest: createQuestPreset('dc', config.playerCount, 'troublemaker'),
                    })
                  }
                  className={`rounded-lg py-1.5 text-xs font-medium ${
                    config.quest.troublemaker > 0
                      ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  Bajkeverő (Troublemaker)
                </button>
              </div>
            </div>
          )}

          {/* Quest Good Roles */}
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-sky-300/90">
              Jó különleges szerepek
            </div>
            <div className="grid grid-cols-2 gap-2">
              <CountRoleButton label="Pap (Cleric)" count={config.quest.cleric} max={2} side="good" onChange={(v) => updateQuest({ cleric: v })} />
              <CountRoleButton label="Herceg (Duke)" count={config.quest.duke} max={2} side="good" onChange={(v) => updateQuest({ duke: v })} />
              <CountRoleButton label="Főherceg" count={config.quest.archduke} max={2} side="good" onChange={(v) => updateQuest({ archduke: v })} />
              <CountRoleButton label="Ifjú (Youth)" count={config.quest.youth} max={1} side="good" onChange={(v) => updateQuest({ youth: v })} />
              <CountRoleButton label="Bajkeverő" count={config.quest.troublemaker} max={1} side="good" onChange={(v) => updateQuest({ troublemaker: v })} />
              <CountRoleButton label="Tanítvány" count={config.quest.apprentice} max={2} side="good" onChange={(v) => updateQuest({ apprentice: v })} />
              <CountRoleButton label="Artúr (Arthur)" count={config.quest.arthur} max={1} side="good" onChange={(v) => updateQuest({ arthur: v })} />
            </div>
          </div>

          {/* Quest Evil Roles */}
          <div>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-rose-400/90">
              Gonosz különleges szerepek (Morgan le Fay mellett)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <CountRoleButton label="Vak Vadász" count={config.quest.blindHunter} max={1} side="evil" onChange={(v) => updateQuest({ blindHunter: v })} />
              <CountRoleButton label="Sarj (Scion)" count={config.quest.scion} max={1} side="evil" onChange={(v) => updateQuest({ scion: v })} />
              <CountRoleButton label="Alakváltó" count={config.quest.changeling} max={1} side="evil" onChange={(v) => updateQuest({ changeling: v })} />
              <CountRoleButton label="Lázadó" count={config.quest.mutineer} max={1} side="evil" onChange={(v) => updateQuest({ mutineer: v })} />
              <CountRoleButton label="Szélhámos" count={config.quest.trickster} max={1} side="evil" onChange={(v) => updateQuest({ trickster: v })} />
              <CountRoleButton label="Brutális" count={config.quest.brute} max={1} side="evil" onChange={(v) => updateQuest({ brute: v })} />
              <CountRoleButton label="Őrült" count={config.quest.lunatic} max={1} side="evil" onChange={(v) => updateQuest({ lunatic: v })} />
              <CountRoleButton label="Felfedő" count={config.quest.revealer} max={1} side="evil" onChange={(v) => updateQuest({ revealer: v })} />
            </div>
          </div>

          {/* Quest Variants */}
          <div className="grid grid-cols-2 gap-2 border-t border-slate-700/60 pt-2.5">
            <RoleToggle
              label="Vadász változat"
              sub="2+ Kudarc szavazás"
              side="neutral"
              active={config.quest.hunterVariant}
              onClick={() => updateQuest({ hunterVariant: !config.quest.hunterVariant }, false)}
            />
            <RoleToggle
              label="Ismeretlen szerepek"
              sub="véletlen félretett lapok"
              side="neutral"
              active={config.quest.unknownRoles}
              onClick={() => updateQuest({ unknownRoles: !config.quest.unknownRoles }, false)}
            />
          </div>
        </section>
      )}

      {/* 5. Physical Box Setup Checklist with Official Component Visuals */}
      <section className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-[#181F36] to-[#121729] p-3.5 shadow-lg">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
              Doboz-előkészítő lista
            </h2>
          </div>
          <span className="text-[10.5px] text-slate-400">Koppints a képekre a nagyításhoz</span>
        </div>

        <div className="space-y-3">
          {analysis.checklist.map((item, idx) => {
            const done = !!checkedItems[idx];
            return (
              <div
                key={idx}
                className={`rounded-xl border p-3 transition ${
                  done
                    ? 'border-emerald-500/40 bg-emerald-500/10 opacity-70'
                    : 'border-slate-700/80 bg-[#0E1220]/75'
                }`}
              >
                <button
                  onClick={() => setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="flex w-full items-start gap-2.5 text-left"
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${
                      done ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  />
                  <div className="flex-1">
                    <div
                      className={`text-xs font-bold ${
                        done ? 'text-emerald-300 line-through' : 'text-amber-100'
                      }`}
                    >
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </button>

                {item.visuals.length > 0 && (
                  <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-5">
                    {item.visuals.map((v, vIdx) => {
                      const ring =
                        v.side === 'good'
                          ? 'border-sky-400/45 bg-sky-950/30'
                          : v.side === 'evil'
                            ? 'border-rose-500/45 bg-rose-950/30'
                            : 'border-slate-700/80 bg-[#151B30]/80';
                      return (
                        <button
                          key={vIdx}
                          type="button"
                          onClick={() => setZoomVisual(v)}
                          className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition active:scale-95 ${ring}`}
                        >
                          {v.count && (
                            <span className="mb-1 rounded-md bg-[#0E1220]/95 px-2 py-0.5 text-[10px] font-extrabold leading-none text-amber-300 shadow ring-1 ring-amber-400/50">
                              {v.count}
                            </span>
                          )}
                          <img
                            src={v.img}
                            alt={v.label}
                            loading="lazy"
                            className="h-12 w-full object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
                          />
                          <span className="mt-1 line-clamp-2 text-[9.5px] font-medium leading-tight text-slate-200">
                            {v.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={() => onStartNewGame()}
          className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-3 font-display text-sm font-bold uppercase tracking-wider text-[#0E1220] shadow-lg shadow-amber-900/40 active:scale-[0.99]"
        >
          <Crown className="h-4 w-4" />
          Parti indítása / Napló nullázása
        </button>
      </section>

      {/* Lightbox Zoom Modal for Component Thumbnails */}
      {zoomVisual && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
          onClick={() => setZoomVisual(null)}
        >
          <div
            className="relative w-full max-w-xs rounded-2xl border border-amber-400/40 bg-[#151B30] p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setZoomVisual(null)}
              className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:text-white"
              aria-label="Bezárás"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={zoomVisual.img}
              alt={zoomVisual.label}
              className="mx-auto max-h-52 w-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.75)]"
            />
            <div className="mt-3 font-display text-base font-bold text-amber-200">
              {zoomVisual.count ? `${zoomVisual.count} ` : ''}
              {zoomVisual.label}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const RoleToggle: React.FC<{
  label: string;
  sub: string;
  side: 'good' | 'evil' | 'neutral';
  active: boolean;
  onClick: () => void;
}> = ({ label, sub, side, active, onClick }) => {
  const activeStyle =
    side === 'good'
      ? 'border-sky-400/80 bg-sky-500/20 text-sky-100'
      : side === 'evil'
        ? 'border-rose-500/80 bg-rose-500/20 text-rose-100'
        : 'border-amber-400/80 bg-amber-500/20 text-amber-100';

  return (
    <button
      onClick={onClick}
      className={`rounded-xl border px-2.5 py-2 text-left transition active:scale-[0.98] ${
        active
          ? activeStyle
          : 'border-slate-700/80 bg-[#0E1220]/70 text-slate-300 hover:border-slate-500'
      }`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-xs font-semibold leading-tight">{label}</span>
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            active
              ? side === 'good'
                ? 'bg-sky-400'
                : side === 'evil'
                  ? 'bg-rose-400'
                  : 'bg-amber-400'
              : 'bg-slate-700'
          }`}
        />
      </div>
      <div className="mt-0.5 text-[10.5px] opacity-75">{sub}</div>
    </button>
  );
};

const CountRoleButton: React.FC<{
  label: string;
  count: number;
  max: number;
  side: 'good' | 'evil';
  onChange: (next: number) => void;
}> = ({ label, count, max, side, onChange }) => {
  const active = count > 0;
  const activeStyle =
    side === 'good'
      ? 'border-sky-400/80 bg-sky-500/20 text-sky-100'
      : 'border-rose-500/80 bg-rose-500/20 text-rose-100';

  const cycle = () => {
    onChange(count >= max ? 0 : count + 1);
  };

  return (
    <button
      onClick={cycle}
      className={`flex items-center justify-between rounded-xl border px-2.5 py-2 text-left transition active:scale-[0.98] ${
        active
          ? activeStyle
          : 'border-slate-700/80 bg-[#0E1220]/70 text-slate-300 hover:border-slate-500'
      }`}
    >
      <span className="text-xs font-semibold leading-tight">{label}</span>
      <span
        className={`ml-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold ${
          active
            ? side === 'good'
              ? 'bg-sky-400 text-[#0E1220]'
              : 'bg-rose-400 text-[#0E1220]'
            : 'bg-slate-800 text-slate-500'
        }`}
      >
        {count}
      </span>
    </button>
  );
};
