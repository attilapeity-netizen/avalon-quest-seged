import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CloudRain,
  Flame,
  Music2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AmbientSound, GameConfig, NarratorVoice } from '../types/game';
import { buildRevealScript } from '../engine/narratorScript';
import {
  audioEngine,
  getSavedNarratorVoice,
  playNarrationClips,
  saveNarratorVoice,
  stopSpeaking,
} from '../engine/ambientAudio';

interface NarratorTabProps {
  config: GameConfig;
}

export const NarratorTab: React.FC<NarratorTabProps> = ({ config }) => {
  const script = useMemo(() => buildRevealScript(config), [config]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pauseSec, setPauseSec] = useState(3.5);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [voice, setVoice] = useState<NarratorVoice>(() => getSavedNarratorVoice());
  const [ambient, setAmbient] = useState<AmbientSound>('off');
  const [ambientVol, setAmbientVol] = useState(0.5);

  const runTokenRef = useRef(0);
  const sleepTimerRef = useRef<number | null>(null);

  // Reset when script changes
  useEffect(() => {
    stopAllPlayback();
    setCurrentIdx(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      runTokenRef.current++;
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
      void stopSpeaking();
      audioEngine.stopAmbient();
    };
  }, []);

  const stopAllPlayback = () => {
    runTokenRef.current++;
    if (sleepTimerRef.current) {
      window.clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    setIsPlaying(false);
    void stopSpeaking();
  };

  const handleAmbientChange = (mode: AmbientSound) => {
    setAmbient(mode);
    if (mode === 'off') {
      audioEngine.stopAmbient();
    } else {
      audioEngine.startAmbient(mode, ambientVol);
    }
  };

  const playFromIndex = async (startIndex: number) => {
    const token = ++runTokenRef.current;
    setIsPlaying(true);

    for (let i = startIndex; i < script.length; i++) {
      if (runTokenRef.current !== token) return;
      setCurrentIdx(i);
      const line = script[i];
      await playNarrationClips(line.clips, line.text, { voice, rate: speechRate });
      if (runTokenRef.current !== token) return;

      if (i < script.length - 1) {
        const waitMs = Math.round(pauseSec * 1000 * (line.pauseMultiplier ?? 1));
        await new Promise<void>((resolve) => {
          sleepTimerRef.current = window.setTimeout(() => {
            sleepTimerRef.current = null;
            resolve();
          }, waitMs);
        });
      }
    }

    if (runTokenRef.current === token) {
      audioEngine.playGong();
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopAllPlayback();
    } else {
      const startFrom = currentIdx >= script.length - 1 ? 0 : currentIdx;
      void playFromIndex(startFrom);
    }
  };

  const stepTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(script.length - 1, idx));
    stopAllPlayback();
    setCurrentIdx(clamped);
    const line = script[clamped];
    void playNarrationClips(line.clips, line.text, { voice, rate: speechRate });
  };

  const selectVoice = (next: NarratorVoice) => {
    setVoice(next);
    saveNarratorVoice(next);
    if (!isPlaying) {
      const line = script[currentIdx];
      if (line) {
        void playNarrationClips(line.clips, line.text, { voice: next, rate: speechRate });
      }
    }
  };

  const activeLine = script[currentIdx];

  return (
    <div className="space-y-4 pb-6">
      {/* Teleprompter Hero Card */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-b from-[#1D2440] to-[#111629] p-4 shadow-xl">
        <div className="mb-2 flex items-center justify-between text-xs text-amber-300/90">
          <span className="font-display font-semibold uppercase tracking-wider">
            Felfedési fázis narrátor
          </span>
          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[11px]">
            {currentIdx + 1} / {script.length}
          </span>
        </div>

        <div className="min-h-[124px] flex flex-col justify-center rounded-xl border border-amber-500/20 bg-[#0B0F1C]/80 px-4 py-4 text-center">
          {activeLine?.note && (
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              {activeLine.note}
            </div>
          )}
          <p className="font-display text-lg font-medium leading-snug text-amber-50">
            „{activeLine?.text}”
          </p>
        </div>

        {/* Transport Controls */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => {
              stopAllPlayback();
              setCurrentIdx(0);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-600 bg-[#0E1220] text-slate-300 active:scale-95"
            aria-label="Újrakezdés"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            onClick={() => stepTo(currentIdx - 1)}
            disabled={currentIdx === 0}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-600 bg-[#0E1220] text-slate-200 disabled:opacity-35 active:scale-95"
            aria-label="Előző sor"
          >
            <SkipBack className="h-5 w-5" />
          </button>

          <button
            onClick={togglePlay}
            className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-[#0E1220] shadow-lg shadow-amber-900/50 active:scale-95 ${
              isPlaying ? 'animate-pulse-glow' : ''
            }`}
            aria-label={isPlaying ? 'Szünet' : 'Felolvasás indítása'}
          >
            {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="ml-0.5 h-6 w-6 fill-current" />}
          </button>

          <button
            onClick={() => stepTo(currentIdx + 1)}
            disabled={currentIdx >= script.length - 1}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-600 bg-[#0E1220] text-slate-200 disabled:opacity-35 active:scale-95"
            aria-label="Következő sor"
          >
            <SkipForward className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* Voice Picker, Speed & Pause Controls */}
      <section className="space-y-3 rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-300">
            <Volume2 className="h-4 w-4" />
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider">
              Magyar narrátorhang (offline stúdió)
            </h3>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
            Beépített MP3
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => selectVoice('tamas')}
            className={`rounded-xl border px-3 py-2 text-left transition ${
              voice === 'tamas'
                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                : 'border-slate-700 bg-[#0E1220] text-slate-300'
            }`}
          >
            <div className="text-xs font-bold">Tamás</div>
            <div className="text-[10.5px] opacity-75">Mély, drámai férfihang</div>
          </button>
          <button
            onClick={() => selectVoice('noemi')}
            className={`rounded-xl border px-3 py-2 text-left transition ${
              voice === 'noemi'
                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                : 'border-slate-700 bg-[#0E1220] text-slate-300'
            }`}
          >
            <div className="text-xs font-bold">Noémi</div>
            <div className="text-[10.5px] opacity-75">Tiszta, nyugodt női hang</div>
          </button>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Sorok közötti szünet (körbenézéshez 1,5×–1,8×)</span>
            <strong className="text-amber-300">{pauseSec.toFixed(1)} mp</strong>
          </div>
          <input
            type="range"
            min={1.5}
            max={7}
            step={0.5}
            value={pauseSec}
            onChange={(e) => setPauseSec(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Beszédsebesség</span>
            <strong className="text-amber-300">{speechRate.toFixed(2)}×</strong>
          </div>
          <input
            type="range"
            min={0.7}
            max={1.25}
            step={0.05}
            value={speechRate}
            onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
        </div>
      </section>

      {/* Ambient Sound Mixer (Offline Web Audio) */}
      <section className="space-y-2.5 rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-amber-300">
            Háttérzaj (eltakarja a mozgást!)
          </h3>
          <span className="text-[11px] text-slate-400">100% offline</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            { id: 'off' as AmbientSound, label: 'Csend', icon: VolumeX },
            { id: 'rain' as AmbientSound, label: 'Eső', icon: CloudRain },
            { id: 'fireplace' as AmbientSound, label: 'Tűz', icon: Flame },
            { id: 'tavern' as AmbientSound, label: 'Kocsma', icon: Music2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = ambient === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleAmbientChange(item.id)}
                className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-medium transition ${
                  active
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-[#0E1220] text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {ambient !== 'off' && (
          <div className="pt-1">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Háttérzaj hangerő</span>
              <span>{Math.round(ambientVol * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={ambientVol}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setAmbientVol(v);
                audioEngine.setVolume(v);
              }}
              className="w-full accent-amber-400"
            />
          </div>
        )}
      </section>

      {/* Full Script Preview List */}
      <section className="rounded-2xl border border-slate-700/70 bg-[#151B30]/90 p-3.5">
        <h3 className="mb-2.5 font-display text-xs font-semibold uppercase tracking-wider text-amber-300">
          Teljes generált szövegkönyv (koppints bármelyik sorra)
        </h3>
        <div className="space-y-1.5">
          {script.map((line, i) => {
            const isCurrent = i === currentIdx;
            const dotColor =
              line.highlight === 'evil'
                ? 'bg-rose-400'
                : line.highlight === 'good'
                  ? 'bg-sky-400'
                  : line.highlight === 'special'
                    ? 'bg-amber-400'
                    : 'bg-slate-400';

            return (
              <button
                key={line.id}
                onClick={() => stepTo(i)}
                className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs leading-relaxed transition ${
                  isCurrent
                    ? 'border-amber-400 bg-amber-500/20 text-amber-50'
                    : 'border-slate-800 bg-[#0E1220]/70 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotColor}`} />
                <div className="flex-1">
                  {line.note && (
                    <div className="mb-0.5 text-[10px] font-bold uppercase text-amber-400">
                      {line.note}
                    </div>
                  )}
                  <span>„{line.text}”</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
