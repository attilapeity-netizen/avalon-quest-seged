import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Crown,
  Eye,
  Flame,
  Gem,
  Hand,
  History,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { GameConfig, TrackerState, VoteProposal } from '../types/game';
import {
  getQuestAmuletAfterQuests,
  getQuestTeamSizes,
  getTwoFailQuestIndices,
} from '../data/rulesData';
import { audioEngine, playNarrationClips } from '../engine/ambientAudio';

interface TrackerTabProps {
  config: GameConfig;
  tracker: TrackerState;
  onChange: (next: TrackerState) => void;
  onUpdatePlayers: (players: string[]) => void;
  onReset: () => void;
  onGoEndgame: () => void;
}

export const TrackerTab: React.FC<TrackerTabProps> = ({
  config,
  tracker,
  onChange,
  onUpdatePlayers,
  onReset,
  onGoEndgame,
}) => {
  const players = config.players.slice(0, config.playerCount);
  const [editingNames, setEditingNames] = useState(false);
  const teamSizes = getQuestTeamSizes(config);
  const twoFailIndices = getTwoFailQuestIndices(config);
  const amuletAfterQuests = config.mode !== 'avalon' ? getQuestAmuletAfterQuests(config.playerCount) : [];

  const qIdx = Math.min(tracker.currentQuest, tracker.quests.length - 1);
  const activeQuest = tracker.quests[qIdx];
  const requiredTeamSize = teamSizes[qIdx] ?? 2;

  // Avalon current proposal votes
  const [draftVotes, setDraftVotes] = useState<Record<number, 'approve' | 'reject'>>({});
  const [showHistory, setShowHistory] = useState(false);

  // Quest 5:00 Discussion Timer
  const [timerSec, setTimerSec] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  // 3-2-1 Pointing Countdown Overlay
  const [countdownStep, setCountdownStep] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    timerRef.current = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          audioEngine.playGong();
          void playNarrationClips(['timer_end'], 'Lejárt az öt perc! Minden beszélgetésnek vége!');
          return 0;
        }
        if (prev === 61) {
          audioEngine.playTone(440, 0.3);
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const startPointingCountdown = async () => {
    const steps = ['3', '2', '1', 'MUTATÁS!'];
    for (let i = 0; i < steps.length; i++) {
      setCountdownStep(steps[i]);
      if (i < 3) {
        audioEngine.playTone(440 + i * 70, 0.22);
        await new Promise((r) => setTimeout(r, 950));
      } else {
        audioEngine.playGong();
        void playNarrationClips(['pointing_go'], 'Mutatás! Mordred csatlósai, engedjétek le a kezeteket!');
        await new Promise((r) => setTimeout(r, 2400));
      }
    }
    setCountdownStep(null);
  };

  const successCount = tracker.quests.filter((q) => q.status === 'success').length;
  const failCount = tracker.quests.filter((q) => q.status === 'fail').length;
  const failLimit = config.mode !== 'avalon' && config.playerCount === 4 ? 2 : 3;
  const isFinalTriggered = successCount >= 3 || failCount >= failLimit || tracker.voteRejectCount >= 5;

  const toggleTeamMember = (pIdx: number) => {
    const quests = [...tracker.quests];
    const cur = quests[qIdx];
    const exists = cur.teamIndices.includes(pIdx);
    const nextTeam = exists
      ? cur.teamIndices.filter((i) => i !== pIdx)
      : cur.teamIndices.length < requiredTeamSize
        ? [...cur.teamIndices, pIdx]
        : cur.teamIndices;
    quests[qIdx] = { ...cur, teamIndices: nextTeam };
    onChange({ ...tracker, quests });
  };

  const setMagicTarget = (pIdx: number) => {
    const quests = [...tracker.quests];
    const cur = quests[qIdx];
    quests[qIdx] = {
      ...cur,
      magicTargetIndex: cur.magicTargetIndex === pIdx ? null : pIdx,
    };
    onChange({ ...tracker, quests });
  };

  const setExcaliburTarget = (pIdx: number) => {
    if (pIdx === tracker.leaderIndex) return; // Leader cannot assign Excalibur to themselves
    const quests = [...tracker.quests];
    const cur = quests[qIdx];
    quests[qIdx] = {
      ...cur,
      excaliburTargetIndex: cur.excaliburTargetIndex === pIdx ? null : pIdx,
    };
    onChange({ ...tracker, quests });
  };

  const recordQuestResult = (status: 'success' | 'fail') => {
    const quests = [...tracker.quests];
    quests[qIdx] = {
      ...quests[qIdx],
      status,
      leaderIndex: tracker.leaderIndex,
    };
    const nextQuest = Math.min(tracker.quests.length - 1, qIdx + 1);
    const nextLeader =
      config.mode === 'avalon'
        ? (tracker.leaderIndex + 1) % config.playerCount
        : tracker.leaderIndex; // In Quest, current Leader picks next Leader in Transition phase!
    onChange({
      ...tracker,
      quests,
      currentQuest: nextQuest,
      leaderIndex: nextLeader,
      voteRejectCount: 0,
    });
    setDraftVotes({});
  };

  const recordAvalonVote = (approved: boolean) => {
    const proposal: VoteProposal = {
      id: `v-${Date.now()}`,
      questIndex: qIdx,
      attemptNumber: tracker.voteRejectCount + 1,
      leaderIndex: tracker.leaderIndex,
      teamIndices: [...activeQuest.teamIndices],
      votes: { ...draftVotes },
      approved,
    };
    onChange({
      ...tracker,
      voteHistory: [proposal, ...tracker.voteHistory],
      voteRejectCount: approved ? 0 : Math.min(5, tracker.voteRejectCount + 1),
      leaderIndex: approved
        ? tracker.leaderIndex
        : (tracker.leaderIndex + 1) % config.playerCount,
    });
    setDraftVotes({});
  };

  // Quest Transition: Pick Next Leader (must not be Veteran or current Amulet holder)
  const selectQuestLeader = (pIdx: number) => {
    const nextVeterans = tracker.veterans.includes(pIdx)
      ? tracker.veterans
      : [...tracker.veterans, pIdx];
    onChange({
      ...tracker,
      leaderIndex: pIdx,
      veterans: nextVeterans,
    });
  };

  const togglePlayerBadge = (field: 'veterans' | 'amuletHolders' | 'fadedAmulets', pIdx: number) => {
    const arr = tracker[field];
    const next = arr.includes(pIdx) ? arr.filter((x) => x !== pIdx) : [...arr, pIdx];
    onChange({ ...tracker, [field]: next });
  };

  const passLadyOfTheLake = (targetIdx: number) => {
    if (tracker.ladyUsedBy.includes(targetIdx) || targetIdx === tracker.ladyHolderIndex) return;
    const nextUsed =
      tracker.ladyHolderIndex !== null && !tracker.ladyUsedBy.includes(tracker.ladyHolderIndex)
        ? [...tracker.ladyUsedBy, tracker.ladyHolderIndex]
        : tracker.ladyUsedBy;
    onChange({
      ...tracker,
      ladyHolderIndex: targetIdx,
      ladyUsedBy: nextUsed,
    });
  };

  const formatClock = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  };

  const needAmuletNow =
    config.mode !== 'avalon' &&
    qIdx > 0 &&
    amuletAfterQuests.includes(qIdx - 1) &&
    tracker.amuletHolders.length < amuletAfterQuests.filter((a) => a <= qIdx - 1).length;

  return (
    <div className="space-y-4 pb-6">
      {/* 3-2-1 Fullscreen Overlay */}
      {countdownStep && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080B14]/95 px-6 text-center backdrop-blur-sm">
          <div className="font-display text-6xl font-bold tracking-widest text-amber-300 drop-shadow-[0_0_24px_rgba(245,190,80,0.65)]">
            {countdownStep}
          </div>
          {countdownStep === 'MUTATÁS!' && (
            <p className="mt-4 max-w-xs font-display text-lg text-amber-100">
              Mindenki mutasson 2 játékosra! „Mordred csatlósai, engedjétek le a kezeteket!”
            </p>
          )}
        </div>
      )}

      {/* Score & Game End Banner */}
      {isFinalTriggered && (
        <div className="rounded-2xl border border-amber-400 bg-gradient-to-r from-amber-500/25 via-rose-500/20 to-amber-500/25 p-3.5 text-center shadow-lg">
          <div className="font-display text-base font-bold text-amber-200">
            {tracker.voteRejectCount >= 5
              ? '5 elutasított csapat – A Gonoszok nyertek!'
              : successCount >= 3
                ? config.mode === 'avalon'
                  ? '3 sikeres Küldetés – Irány a Merénylet fázis!'
                  : '3 sikeres Küldetés – A Jók azonnal nyertek!'
                : config.mode === 'avalon'
                  ? '3 elbukott Küldetés – A Gonoszok nyertek!'
                  : `${failLimit} elbukott Küldetés – Irány a Végső Küldetés!`}
          </div>
          <button
            onClick={onGoEndgame}
            className="mt-2 rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-bold text-[#0E1220]"
          >
            Végjáték-varázsló megnyitása →
          </button>
        </div>
      )}

      {/* 1. Interactive 5-Quest Track */}
      <section className="rounded-2xl border border-amber-500/25 bg-[#151B30]/90 p-3.5 shadow-lg">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-sky-400" />
            <span className="text-sm font-bold text-sky-300">{successCount}</span>
            <span className="text-xs text-slate-500">/</span>
            <Swords className="h-4 w-4 text-rose-400" />
            <span className="text-sm font-bold text-rose-400">{failCount}</span>
          </div>
          <button
            onClick={onReset}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0E1220] px-2.5 py-1 text-[11px] text-slate-300"
          >
            <RotateCcw className="h-3 w-3" />
            Új parti
          </button>
        </div>

        <div className="flex items-center justify-between gap-1.5">
          {tracker.quests.map((q, idx) => {
            const isActive = idx === qIdx;
            const needs2Fails = twoFailIndices.includes(idx);
            const hasAmuletAfter = amuletAfterQuests.includes(idx);
            return (
              <React.Fragment key={idx}>
                <button
                  onClick={() => onChange({ ...tracker, currentQuest: idx })}
                  className={`relative flex flex-1 flex-col items-center rounded-xl border py-2.5 transition ${
                    q.status === 'success'
                      ? 'border-sky-400 bg-sky-500/25 text-sky-100'
                      : q.status === 'fail'
                        ? 'border-rose-500 bg-rose-600/25 text-rose-100'
                        : isActive
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/50'
                          : 'border-slate-700 bg-[#0E1220]/70 text-slate-400'
                  }`}
                >
                  <span className="text-[10px] uppercase opacity-75">{idx + 1}. kör</span>
                  <span className="font-display text-lg font-bold leading-tight">
                    {teamSizes[idx]}
                  </span>
                  {needs2Fails && (
                    <span className="mt-0.5 rounded bg-rose-500/30 px-1 text-[9px] font-bold text-rose-200">
                      2 kudarc!
                    </span>
                  )}
                  {q.status !== 'pending' && (
                    <span className="mt-0.5 text-[10px] font-bold">
                      {q.status === 'success' ? 'SIKER' : 'KUDARC'}
                    </span>
                  )}
                </button>
                {hasAmuletAfter && (
                  <div
                    className="flex flex-col items-center text-fuchsia-400"
                    title="Amulettjelző a két Küldetés között"
                  >
                    <Gem className="h-3.5 w-3.5" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Record current Quest outcome */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={() => recordQuestResult('success')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/60 bg-sky-500/20 py-2.5 text-xs font-bold text-sky-100 active:scale-95"
          >
            <Check className="h-4 w-4" />
            {qIdx + 1}. Küldetés SIKERES
          </button>
          <button
            onClick={() => recordQuestResult('fail')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/60 bg-rose-600/20 py-2.5 text-xs font-bold text-rose-100 active:scale-95"
          >
            <X className="h-4 w-4" />
            {qIdx + 1}. Küldetés ELBUKOTT
          </button>
        </div>
      </section>

      {/* 2. Team Assignment & Player Token Board */}
      <section className="rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-300">
              {qIdx + 1}. Küldetés – Csapat ({activeQuest.teamIndices.length}/{requiredTeamSize})
            </h3>
            <p className="text-[11px] text-slate-400">
              Vezető: <strong className="text-amber-200">{players[tracker.leaderIndex]}</strong>
              {config.mode === 'avalon' && ' • Koppints a csapattagokra'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setEditingNames((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                editingNames
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-slate-600 bg-[#0E1220] text-amber-200'
              }`}
            >
              <Pencil className="h-3 w-3" />
              {editingNames ? 'Kész' : 'Nevek'}
            </button>
            {config.mode === 'avalon' && (
              <button
                onClick={() =>
                  onChange({
                    ...tracker,
                    leaderIndex: (tracker.leaderIndex + 1) % config.playerCount,
                  })
                }
                className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200"
              >
                Következő Vezető →
              </button>
            )}
          </div>
        </div>

        {editingNames && (
          <div className="mb-3 rounded-xl border border-amber-500/35 bg-[#0E1220]/90 p-2.5">
            <div className="mb-2 text-[11px] font-semibold text-amber-300">
              Játékosnevek szerkesztése (ülésrend szerint, óramutató járása szerint):
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: config.playerCount }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span className="w-4 text-right text-[11px] text-slate-400">{idx + 1}.</span>
                  <input
                    type="text"
                    value={config.players[idx] ?? `Játékos ${idx + 1}`}
                    onChange={(e) => {
                      const next = [...config.players];
                      next[idx] = e.target.value;
                      onUpdatePlayers(next);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-[#151B30] px-2 py-1 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {needAmuletNow && (
          <div className="mb-2.5 flex items-center gap-2 rounded-xl border border-fuchsia-400/50 bg-fuchsia-500/15 px-3 py-2 text-xs text-fuchsia-200">
            <Gem className="h-4 w-4 shrink-0" />
            <span>
              <strong>Amulett fázis!</strong> A Vezetőnek ki kell osztania egy Amulettet (nem Veteránnak, nem Amulettesnek és nem a következő Vezetőnek!).
            </span>
          </div>
        )}

        <div className="space-y-1.5">
          {players.map((name, idx) => {
            const onTeam = activeQuest.teamIndices.includes(idx);
            const isLeader = tracker.leaderIndex === idx;
            const isVeteran = tracker.veterans.includes(idx);
            const hasAmulet = tracker.amuletHolders.includes(idx);
            const hasFaded = tracker.fadedAmulets.includes(idx);
            const hasMagic = activeQuest.magicTargetIndex === idx;
            const hasExcalibur = activeQuest.excaliburTargetIndex === idx;
            const hasLady = tracker.ladyHolderIndex === idx;
            const usedLady = tracker.ladyUsedBy.includes(idx);

            return (
              <div
                key={idx}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition ${
                  onTeam
                    ? 'border-amber-400/80 bg-amber-500/15'
                    : 'border-slate-800 bg-[#0E1220]/75'
                }`}
              >
                <button
                  onClick={() => toggleTeamMember(idx)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      onTeam
                        ? 'bg-amber-400 text-[#0E1220]'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {onTeam ? '✓' : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-50">
                      <span className="truncate">{name}</span>
                      {isLeader && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
                    </div>
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      {isVeteran && (
                        <span className="rounded bg-slate-700/90 px-1.5 py-0.5 text-slate-200">
                          Veterán
                        </span>
                      )}
                      {hasAmulet && (
                        <span className="rounded bg-fuchsia-500/30 px-1.5 py-0.5 text-fuchsia-200">
                          Amulett
                        </span>
                      )}
                      {hasFaded && (
                        <span className="rounded bg-purple-900/70 px-1.5 py-0.5 text-purple-200">
                          Vizsgálva
                        </span>
                      )}
                      {hasMagic && (
                        <span className="rounded bg-orange-500/30 px-1.5 py-0.5 text-orange-200">
                          Varázsjelző
                        </span>
                      )}
                      {hasExcalibur && (
                        <span className="rounded bg-cyan-500/30 px-1.5 py-0.5 text-cyan-200">
                          Excalibur
                        </span>
                      )}
                      {hasLady && (
                        <span className="rounded bg-emerald-500/30 px-1.5 py-0.5 text-emerald-200">
                          Tó Hölgye
                        </span>
                      )}
                      {usedLady && (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-400">
                          Volt Tó Hölgye
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                {/* Quick Action Chips per player */}
                <div className="flex items-center gap-1">
                  {config.mode !== 'avalon' ? (
                    <>
                      {onTeam && (
                        <button
                          onClick={() => setMagicTarget(idx)}
                          title="Varázsjelző"
                          className={`rounded-lg p-1.5 text-xs ${
                            hasMagic
                              ? 'bg-orange-500 text-[#0E1220]'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <Flame className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => selectQuestLeader(idx)}
                        disabled={isVeteran && !isLeader}
                        title={isVeteran ? 'Veterán (már volt Vezető)' : 'Kijelölés Vezetőnek'}
                        className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold ${
                          isLeader
                            ? 'bg-amber-400 text-[#0E1220]'
                            : isVeteran
                              ? 'bg-slate-900 text-slate-600 line-through'
                              : 'bg-slate-800 text-amber-200'
                        }`}
                      >
                        Vezető
                      </button>
                      {config.playerCount >= 6 && (
                        <>
                          <button
                            onClick={() => togglePlayerBadge('amuletHolders', idx)}
                            title="Amulettjelző kapott"
                            className={`rounded-lg p-1.5 ${
                              hasAmulet
                                ? 'bg-fuchsia-500 text-white'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            <Gem className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => togglePlayerBadge('fadedAmulets', idx)}
                            title="Elhalványult amulett (megvizsgálva)"
                            className={`rounded-lg p-1.5 ${
                              hasFaded
                                ? 'bg-purple-600 text-white'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      {config.avalon.excalibur && onTeam && !isLeader && (
                        <button
                          onClick={() => setExcaliburTarget(idx)}
                          title="Excalibur átadása"
                          className={`rounded-lg px-2 py-1 text-[10.5px] font-semibold ${
                            hasExcalibur
                              ? 'bg-cyan-400 text-[#0E1220]'
                              : 'bg-slate-800 text-cyan-200'
                          }`}
                        >
                          Excal.
                        </button>
                      )}
                      {config.avalon.ladyOfTheLake && !hasLady && !usedLady && (
                        <button
                          onClick={() => passLadyOfTheLake(idx)}
                          title="A Tó Hölgye átadása vizsgálattal"
                          className="rounded-lg bg-slate-800 px-2 py-1 text-[10.5px] text-emerald-300"
                        >
                          Tó H.
                        </button>
                      )}
                      {/* Avalon per-player approve/reject quick vote */}
                      <button
                        onClick={() =>
                          setDraftVotes((v) => ({
                            ...v,
                            [idx]: v[idx] === 'approve' ? 'reject' : 'approve',
                          }))
                        }
                        className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
                          draftVotes[idx] === 'approve'
                            ? 'bg-sky-500 text-white'
                            : draftVotes[idx] === 'reject'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {draftVotes[idx] === 'approve' ? (
                          <ThumbsUp className="h-3.5 w-3.5" />
                        ) : draftVotes[idx] === 'reject' ? (
                          <ThumbsDown className="h-3.5 w-3.5" />
                        ) : (
                          'Szav.'
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Avalon Vote Track & Proposal Logger */}
        {config.mode === 'avalon' && (
          <div className="mt-3.5 space-y-2.5 border-t border-slate-700/60 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                Sikertelen szavazások a körben (5 = Gonosz nyer!)
              </span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() =>
                      onChange({
                        ...tracker,
                        voteRejectCount: tracker.voteRejectCount === n ? n - 1 : n,
                      })
                    }
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      n <= tracker.voteRejectCount
                        ? n === 5
                          ? 'bg-rose-600 text-white ring-2 ring-rose-300'
                          : 'bg-amber-500 text-[#0E1220]'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => recordAvalonVote(true)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/50 bg-sky-500/15 py-2 text-xs font-semibold text-sky-200"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                Csapat elfogadva (naplóz)
              </button>
              <button
                onClick={() => recordAvalonVote(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/15 py-2 text-xs font-semibold text-rose-200"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
                Elutasítva (+1, új Vezető)
              </button>
            </div>

            {tracker.voteHistory.length > 0 && (
              <div>
                <button
                  onClick={() => setShowHistory((v) => !v)}
                  className="flex items-center gap-1.5 text-xs font-medium text-amber-300"
                >
                  <History className="h-3.5 w-3.5" />
                  {showHistory
                    ? 'Szavazási előzmények elrejtése'
                    : `Szavazási napló megtekintése (${tracker.voteHistory.length} javaslat)`}
                </button>
                {showHistory && (
                  <div className="mt-2 space-y-1.5">
                    {tracker.voteHistory.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-slate-800 bg-[#0E1220]/90 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-amber-200">
                            {p.questIndex + 1}. kör / {p.attemptNumber}. javaslat • Vezető:{' '}
                            {players[p.leaderIndex]}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              p.approved
                                ? 'bg-sky-500/25 text-sky-300'
                                : 'bg-rose-500/25 text-rose-300'
                            }`}
                          >
                            {p.approved ? 'ELFOGADVA' : 'ELUTASÍTVA'}
                          </span>
                        </div>
                        <div className="mt-1 text-slate-300">
                          Csapat:{' '}
                          {p.teamIndices.length > 0
                            ? p.teamIndices.map((i) => players[i]).join(', ')
                            : 'nincs kijelölve'}
                        </div>
                        {Object.keys(p.votes).length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {Object.entries(p.votes).map(([idxStr, v]) => (
                              <span
                                key={idxStr}
                                className={`rounded px-1.5 py-0.5 text-[10px] ${
                                  v === 'approve'
                                    ? 'bg-sky-900/70 text-sky-200'
                                    : 'bg-rose-900/70 text-rose-200'
                                }`}
                              >
                                {players[Number(idxStr)]}: {v === 'approve' ? 'Igen' : 'Nem'}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Final Quest 5:00 Discussion Timer & 3-2-1 Pointing Countdown */}
      <section className="rounded-2xl border border-amber-500/30 bg-[#151B30]/90 p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-300">
            <Clock className="h-4 w-4" />
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider">
              {config.mode === 'avalon' ? 'Vita-időzítő (opcionális)' : 'Végső Küldetés vita-időzítő (5:00)'}
            </h3>
          </div>
          <span
            className={`font-mono text-2xl font-bold ${
              timerSec <= 30 ? 'text-rose-400' : 'text-amber-200'
            }`}
          >
            {formatClock(timerSec)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTimerRunning((r) => !r)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500/20 py-2 text-xs font-bold text-amber-200 ring-1 ring-amber-400/50"
          >
            {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {timerRunning ? 'Szünet' : 'Időzítő indítása'}
          </button>
          <button
            onClick={() => setTimerSec((s) => s + 60)}
            className="rounded-xl border border-slate-700 bg-[#0E1220] px-3 py-2 text-xs font-semibold text-slate-300"
          >
            +1 perc
          </button>
          <button
            onClick={() => {
              setTimerRunning(false);
              setTimerSec(300);
            }}
            className="rounded-xl border border-slate-700 bg-[#0E1220] px-3 py-2 text-xs text-slate-300"
            aria-label="Időzítő alaphelyzet"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {config.mode !== 'avalon' && (
          <button
            onClick={() => void startPointingCountdown()}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-fuchsia-400/50 bg-fuchsia-500/15 py-2.5 text-xs font-bold text-fuchsia-200 active:scale-[0.99]"
          >
            <Hand className="h-4 w-4" />
            „3… 2… 1… MUTATÁS!” indítása (A Jók utolsó esélye)
          </button>
        )}

        {config.mode === 'avalon' && (config.avalon.messengers || config.avalon.rogue !== 'none') && (
          <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-[#0E1220]/80 px-3 py-2 text-xs text-slate-300">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Tipp: a Hírnökök 5. körös erősítéséhez és a Varázsló-fordításhoz használd a{' '}
              <button onClick={onGoEndgame} className="font-bold text-amber-300 underline">
                Végjáték
              </button>{' '}
              fül kalkulátorait!
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
