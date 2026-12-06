export type GameMode = 'avalon' | 'quest' | 'quest_dc';

export type Alignment = 'good' | 'evil';

export type LancelotVariant = 'none' | 'base' | 'v1' | 'v2';

export type RogueOption = 'none' | 'good' | 'evil' | 'both';

export type AmbientSound = 'off' | 'rain' | 'fireplace' | 'tavern';

export type NarratorVoice = 'tamas' | 'noemi';

export type TabId = 'setup' | 'narrator' | 'tracker' | 'reference' | 'endgame';

export interface RoleDef {
  id: string;
  nameHu: string;
  nameEn: string;
  alignment: Alignment;
  games: GameMode[];
  summary: string;
  details: string;
  /** Positive favors Good, negative favors Evil */
  balanceWeight: number;
  minRecommendedPlayers?: number;
  maxCopies?: number;
  tag?: string;
}

export interface PlotCardDef {
  id: string;
  nameHu: string;
  nameEn: string;
  timing: 'immediate' | 'hold' | 'permanent';
  timingLabel: string;
  minPlayers: 5 | 7;
  copies5: number;
  copies7: number;
  effect: string;
}

export interface AvalonOptions {
  merlin: boolean;
  assassin: boolean;
  percival: boolean;
  morgana: boolean;
  mordred: boolean;
  oberon: boolean;
  lancelot: LancelotVariant;
  lunatic: boolean;
  brute: boolean;
  revealer: boolean;
  cleric: boolean;
  trickster: boolean;
  troublemaker: boolean;
  rogue: RogueOption;
  sorcerer: boolean;
  sorcererHiddenEvil: boolean;
  messengers: boolean;
  messengersSeniorKnowsJunior: boolean;
  untrustworthyServant: boolean;
  trapper: boolean;
  ladyOfTheLake: boolean;
  excalibur: boolean;
  plotCards: boolean;
}

export interface QuestOptions {
  preset: 'standard' | 'recommended' | 'dc' | 'custom';
  fourPlayerSide: 'A' | 'B'; // A: 2-3-3-2, B: 2-3-2-3
  dcSixPlusChoice: 'youth' | 'troublemaker';
  // Role counts (Morgan le Fay is always 1)
  scion: number;
  changeling: number;
  duke: number;
  archduke: number;
  blindHunter: number;
  cleric: number;
  troublemaker: number;
  youth: number;
  apprentice: number;
  brute: number;
  lunatic: number;
  mutineer: number;
  arthur: number;
  trickster: number;
  revealer: number;
  // Variants
  unknownRoles: boolean;
  hunterVariant: boolean;
}

export interface GameConfig {
  mode: GameMode;
  playerCount: number;
  players: string[];
  avalon: AvalonOptions;
  quest: QuestOptions;
}

export interface NarrationLine {
  id: string;
  text: string;
  clips: string[];
  note?: string;
  pauseMultiplier?: number; // e.g., 1.5x when players look around
  highlight?: 'all' | 'evil' | 'good' | 'special';
}

export interface VoteProposal {
  id: string;
  questIndex: number; // 0..4
  attemptNumber: number; // 1..5
  leaderIndex: number;
  teamIndices: number[];
  votes: Record<number, 'approve' | 'reject'>;
  approved: boolean;
}

export interface QuestOutcome {
  status: 'pending' | 'success' | 'fail';
  failsPlayed: number;
  teamIndices: number[];
  leaderIndex: number | null;
  magicTargetIndex: number | null;
  excaliburTargetIndex: number | null;
  rogueSuccessPlayed?: boolean;
  rogueFailPlayed?: boolean;
  goodMessagesPlayed?: number;
  evilMessagesPlayed?: number;
  allegianceSwitched?: boolean;
}

export interface TrackerState {
  currentQuest: number; // 0..4
  leaderIndex: number;
  voteRejectCount: number; // Avalon 0..5
  quests: QuestOutcome[];
  voteHistory: VoteProposal[];
  // Avalon tokens
  ladyHolderIndex: number | null;
  ladyUsedBy: number[];
  // Quest tokens
  veterans: number[];
  amuletHolders: number[];
  fadedAmulets: number[];
  amuletsUsedCount: number;
}
