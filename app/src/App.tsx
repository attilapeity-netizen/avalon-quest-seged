import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  Crown,
  SlidersHorizontal,
  Trophy,
  Volume2,
} from 'lucide-react';
import { GameConfig, TabId, TrackerState } from './types/game';
import {
  createInitialTracker,
  loadConfig,
  loadTracker,
  parseShareHash,
  saveConfig,
  saveTracker,
} from './utils/shareState';
import { SetupTab } from './components/SetupTab';
import { NarratorTab } from './components/NarratorTab';
import { TrackerTab } from './components/TrackerTab';
import { ReferenceTab } from './components/ReferenceTab';
import { EndgameTab } from './components/EndgameTab';

export const App: React.FC = () => {
  const initial = loadConfig();
  const [config, setConfig] = useState<GameConfig>(initial.config);
  const [tracker, setTracker] = useState<TrackerState>(() => loadTracker(initial.config));
  const [activeTab, setActiveTab] = useState<TabId>(initial.fromShare ? 'reference' : 'setup');
  const [toast, setToast] = useState<string | null>(
    initial.fromShare ? 'Megosztott parti beállítás betöltve!' : null
  );

  useEffect(() => {
    saveConfig(config);
  }, [config]);

  useEffect(() => {
    saveTracker(tracker);
  }, [tracker]);

  useEffect(() => {
    const onHashChange = () => {
      const shared = parseShareHash(window.location.hash);
      if (shared) {
        setConfig(shared);
        setTracker(createInitialTracker(shared));
        setActiveTab('reference');
        setToast('Megosztott parti beállítás betöltve!');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const handleConfigChange = (next: GameConfig) => {
    const modeChanged = next.mode !== config.mode || next.playerCount !== config.playerCount;
    setConfig(next);
    if (modeChanged) {
      setTracker(createInitialTracker(next));
    }
  };

  const handleStartNewGame = (randomLeaderIdx?: number) => {
    const fresh = createInitialTracker(config);
    if (typeof randomLeaderIdx === 'number') {
      fresh.leaderIndex = randomLeaderIdx;
      if (config.mode !== 'avalon') {
        fresh.veterans = [randomLeaderIdx];
      }
      if (config.mode === 'avalon' && config.avalon.ladyOfTheLake) {
        fresh.ladyHolderIndex =
          (randomLeaderIdx - 1 + config.playerCount) % config.playerCount;
      }
      setToast(`Kezdő Vezető kisorsolva: ${config.players[randomLeaderIdx]}!`);
    } else {
      setToast('Új parti elindítva, napló nullázva!');
    }
    setTracker(fresh);
    setActiveTab('narrator');
  };

  const modeBadge =
    config.mode === 'avalon'
      ? 'Avalon Big Box'
      : config.mode === 'quest_dc'
        ? "Quest • Director's Cut"
        : 'Quest';

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'setup', label: 'Előkészítés', icon: SlidersHorizontal },
    { id: 'narrator', label: 'Narrátor', icon: Volume2 },
    { id: 'tracker', label: 'Napló', icon: ClipboardList },
    { id: 'reference', label: 'Súgó', icon: BookOpen },
    { id: 'endgame', label: 'Végjáték', icon: Trophy },
  ];

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col bg-[#0E1220] text-[#F2EBDC]">
      {/* Sticky Top Header */}
      <header className="pt-safe sticky top-0 z-30 border-b border-amber-500/20 bg-[#0E1220]/95 px-4 pb-2.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-[#0E1220] shadow-md shadow-amber-900/40">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-base font-bold leading-none text-amber-200">
                Avalon &amp; Quest
              </h1>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {modeBadge} • {config.playerCount} fő
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('narrator')}
            className="rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-200"
          >
            Felfedés ▶
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-full border border-amber-400/60 bg-[#1B2340] px-4 py-2 text-xs font-semibold text-amber-100 shadow-xl">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 px-3.5 pt-3.5 pb-20">
        {activeTab === 'setup' && (
          <SetupTab
            config={config}
            onChange={handleConfigChange}
            onStartNewGame={handleStartNewGame}
          />
        )}
        {activeTab === 'narrator' && <NarratorTab config={config} />}
        {activeTab === 'tracker' && (
          <TrackerTab
            config={config}
            tracker={tracker}
            onChange={setTracker}
            onUpdatePlayers={(players) => setConfig((prev) => ({ ...prev, players }))}
            onReset={() => {
              setTracker(createInitialTracker(config));
              setToast('Napló nullázva!');
            }}
            onGoEndgame={() => setActiveTab('endgame')}
          />
        )}
        {activeTab === 'reference' && <ReferenceTab config={config} />}
        {activeTab === 'endgame' && <EndgameTab config={config} />}
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="pb-safe fixed bottom-0 left-0 right-0 z-30 border-t border-amber-500/20 bg-[#0B0F1C]/95 backdrop-blur-md">
        <div className="mx-auto grid max-w-lg grid-cols-5 px-1 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 transition ${
                  active ? 'text-amber-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? 'bg-amber-500/20' : ''
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="text-[10.5px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
