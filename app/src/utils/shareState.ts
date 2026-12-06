import { GameConfig, TrackerState } from '../types/game';
import { createDefaultConfig } from '../data/rulesData';

const STORAGE_CONFIG_KEY = 'aq_seged_config_v1';
const STORAGE_TRACKER_KEY = 'aq_seged_tracker_v1';

export function createInitialTracker(config: GameConfig): TrackerState {
  const questCount = config.mode !== 'avalon' && config.playerCount === 4 ? 4 : 5;
  const leader = 0;
  return {
    currentQuest: 0,
    leaderIndex: leader,
    voteRejectCount: 0,
    quests: Array.from({ length: questCount }, () => ({
      status: 'pending',
      failsPlayed: 0,
      teamIndices: [],
      leaderIndex: null,
      magicTargetIndex: null,
      excaliburTargetIndex: null,
      rogueSuccessPlayed: false,
      rogueFailPlayed: false,
      goodMessagesPlayed: 0,
      evilMessagesPlayed: 0,
      allegianceSwitched: false,
    })),
    voteHistory: [],
    ladyHolderIndex:
      config.mode === 'avalon' && config.avalon.ladyOfTheLake
        ? (leader - 1 + config.playerCount) % config.playerCount
        : null,
    ladyUsedBy: [],
    veterans: config.mode !== 'avalon' ? [leader] : [],
    amuletHolders: [],
    fadedAmulets: [],
    amuletsUsedCount: 0,
  };
}

export const PUBLIC_SHARE_URL =
  'https://attilapeity-netizen.github.io/avalon-quest-seged/';

export function parseShareHash(hash: string): GameConfig | null {
  if (!hash.startsWith('#s=')) return null;
  try {
    const encoded = hash.slice(3);
    const json = decodeURIComponent(escape(atob(encoded.replace(/-/g, '+').replace(/_/g, '/'))));
    const parsed = JSON.parse(json) as Partial<GameConfig>;
    const base = createDefaultConfig(parsed.mode ?? 'avalon');
    return {
      ...base,
      ...parsed,
      avalon: { ...base.avalon, ...(parsed.avalon ?? {}) },
      quest: { ...base.quest, ...(parsed.quest ?? {}) },
    };
  } catch {
    return null;
  }
}

export function loadConfig(): { config: GameConfig; fromShare: boolean } {
  // Check URL hash first (#s=...)
  if (typeof window !== 'undefined') {
    const shared = parseShareHash(window.location.hash);
    if (shared) {
      return { config: shared, fromShare: true };
    }
  }

  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameConfig>;
      const base = createDefaultConfig(parsed.mode ?? 'avalon');
      return {
        config: {
          ...base,
          ...parsed,
          avalon: { ...base.avalon, ...(parsed.avalon ?? {}) },
          quest: { ...base.quest, ...(parsed.quest ?? {}) },
        },
        fromShare: false,
      };
    }
  } catch {
    // ignore storage errors
  }

  return { config: createDefaultConfig('avalon'), fromShare: false };
}

export function saveConfig(config: GameConfig) {
  try {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function loadTracker(config: GameConfig): TrackerState {
  try {
    const raw = localStorage.getItem(STORAGE_TRACKER_KEY);
    if (raw) {
      return JSON.parse(raw) as TrackerState;
    }
  } catch {
    // ignore
  }
  return createInitialTracker(config);
}

export function saveTracker(tracker: TrackerState) {
  try {
    localStorage.setItem(STORAGE_TRACKER_KEY, JSON.stringify(tracker));
  } catch {
    // ignore
  }
}

export function encodeShareUrl(config: GameConfig): string {
  const payload = {
    mode: config.mode,
    playerCount: config.playerCount,
    avalon: config.mode === 'avalon' ? config.avalon : undefined,
    quest: config.mode !== 'avalon' ? config.quest : undefined,
  };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const isPublicWebHost =
    typeof window !== 'undefined' &&
    window.location.protocol.startsWith('http') &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    !window.location.hostname.startsWith('192.168.') &&
    !window.location.hostname.startsWith('10.');
  const base = isPublicWebHost
    ? `${window.location.origin}${window.location.pathname}`
    : PUBLIC_SHARE_URL;
  return `${base}#s=${b64}`;
}
