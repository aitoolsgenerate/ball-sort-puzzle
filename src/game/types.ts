export const TUBE_CAPACITY = 4;
export const MAX_LEVELS = 500;

export type BallColorId =
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'purple'
  | 'pink'
  | 'orange'
  | 'cyan'
  | 'white'
  | 'black'
  | 'brown'
  | 'lightGreen'
  | 'darkBlue'
  | 'golden'
  | 'rainbow';

export type TubeState = BallColorId[];

export interface MoveRecord {
  from: number;
  to: number;
  color: BallColorId;
}

export interface HintMove {
  from: number;
  to: number;
}

export type GameMode = 'classic' | 'time' | 'moves' | 'christmas' | 'relax';

export type GameScreen =
  | 'HOME'
  | 'PLAYING'
  | 'LEVEL_SELECT'
  | 'MODES'
  | 'SHOP'
  | 'ACHIEVEMENTS';

export type ThemeId =
  | 'neon'
  | 'galaxy'
  | 'christmas'
  | 'ocean'
  | 'candy'
  | 'nature'
  | 'magic'
  | 'luxury';

export type TubeStyleId =
  | 'crystal'
  | 'frosted'
  | 'gold'
  | 'neon'
  | 'candy'
  | 'ice';

export type BallSkinId =
  | 'gloss'
  | 'gem'
  | 'marble'
  | 'christmas'
  | 'candy'
  | 'galaxy';

export type DifficultyTier =
  | 'Easy'
  | 'Normal'
  | 'Medium'
  | 'Hard'
  | 'Expert'
  | 'Master';

export interface LevelConfig {
  level: number;
  mode: GameMode;
  tier: DifficultyTier;
  numColors: number;
  numEmpty: number;
  tubes: TubeState[];
  parMoves: number;
  timeLimit?: number;
  moveLimit?: number;
}

export interface LevelRecord {
  stars: number;
  bestMoves: number;
  bestScore: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  icon: string;
}

export interface ThemeDef {
  id: ThemeId;
  name: string;
  subtitle: string;
  cost: number;
  bgGradient: string;
  orbColors: [string, string, string];
  panelBg: string;
  panelBorder: string;
  accent: string;
  accentText: string;
  particleType: 'neon' | 'stars' | 'snow' | 'bubbles' | 'candy' | 'nature' | 'magic' | 'gold';
  swatch: [string, string];
}

export interface TubeStyleDef {
  id: TubeStyleId;
  name: string;
  subtitle: string;
  cost: number;
}

export interface BallSkinDef {
  id: BallSkinId;
  name: string;
  subtitle: string;
  cost: number;
}

export type BallShapeId =
  | 'sphere'
  | 'cube'
  | 'diamond'
  | 'heart'
  | 'star'
  | 'hexagon';

export type BallPaletteId =
  | 'classic'
  | 'pastel'
  | 'neon'
  | 'jewel'
  | 'sunset'
  | 'contrast';

export type MusicTrackId =
  | 'musicbox'
  | 'piano'
  | 'lofi'
  | 'bells'
  | 'ambient';

export interface PlayerSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicTrack: MusicTrackId;
  musicVolume: number; // 0 to 1
  hapticsEnabled: boolean;
  colorAssist: boolean;
  reducedMotion: boolean;
  ballShape: BallShapeId;
  ballPalette: BallPaletteId;
  customBallColors: Partial<Record<BallColorId, string>>;
}

export interface SavedBoardState {
  level: number;
  mode: GameMode;
  initialTubes: TubeState[];
  tubes: TubeState[];
  moves: number;
  score: number;
  elapsedSeconds: number;
  timeLeft?: number;
  moveLimit?: number;
  parMoves: number;
  addedExtraTube: boolean;
  hintsUsed: number;
  history: MoveRecord[];
}

export interface PlayerStats {
  totalWins: number;
  totalMoves: number;
  perfectWins: number;
  hintsUsed: number;
  modesPlayed: GameMode[];
  currentStreak: number;
  maxStreak: number;
  christmasWins: number;
  speedWins: number;
  coinsEarnedTotal: number;
}

export interface PlayerProgress {
  coins: number;
  unlockedLevels: Record<GameMode, number>;
  levelRecords: Record<string, LevelRecord>;
  activeTheme: ThemeId;
  activeTubeStyle: TubeStyleId;
  activeBallSkin: BallSkinId;
  unlockedThemes: ThemeId[];
  unlockedTubeStyles: TubeStyleId[];
  unlockedBallSkins: BallSkinId[];
  unlockedAchievements: string[];
  dailyReward: {
    lastClaimDate: string | null;
    streak: number;
  };
  settings: PlayerSettings;
  stats: PlayerStats;
  savedBoard: SavedBoardState | null;
  lastMode: GameMode;
  lastLevel: number;
}
