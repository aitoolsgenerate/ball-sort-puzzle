import { GameMode, PlayerProgress } from './types';

const STORAGE_KEY = 'ball_sort_puzzle_save_v1';

export function getDefaultProgress(): PlayerProgress {
  return {
    coins: 150,
    unlockedLevels: {
      classic: 1,
      time: 1,
      moves: 1,
      christmas: 1,
      relax: 1,
    },
    levelRecords: {},
    activeTheme: 'galaxy',
    activeTubeStyle: 'crystal',
    activeBallSkin: 'gloss',
    unlockedThemes: ['galaxy', 'neon', 'christmas'],
    unlockedTubeStyles: ['crystal'],
    unlockedBallSkins: ['gloss', 'christmas'],
    unlockedAchievements: [],
    dailyReward: {
      lastClaimDate: null,
      streak: 0,
    },
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      musicTrack: 'musicbox',
      musicVolume: 0.65,
      hapticsEnabled: true,
      colorAssist: false,
      reducedMotion: false,
      ballShape: 'sphere',
      ballPalette: 'classic',
      customBallColors: {},
    },
    stats: {
      totalWins: 0,
      totalMoves: 0,
      perfectWins: 0,
      hintsUsed: 0,
      modesPlayed: ['classic'],
      currentStreak: 0,
      maxStreak: 0,
      christmasWins: 0,
      speedWins: 0,
      coinsEarnedTotal: 150,
    },
    savedBoard: null,
    lastMode: 'classic',
    lastLevel: 1,
  };
}

export function loadProgress(): PlayerProgress {
  const defaults = getDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...defaults,
      ...parsed,
      unlockedLevels: { ...defaults.unlockedLevels, ...(parsed.unlockedLevels ?? {}) },
      levelRecords: { ...(parsed.levelRecords ?? {}) },
      dailyReward: { ...defaults.dailyReward, ...(parsed.dailyReward ?? {}) },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      stats: {
        ...defaults.stats,
        ...(parsed.stats ?? {}),
        modesPlayed: Array.isArray(parsed.stats?.modesPlayed)
          ? parsed.stats!.modesPlayed
          : defaults.stats.modesPlayed,
      },
      unlockedThemes: Array.isArray(parsed.unlockedThemes)
        ? Array.from(new Set([...defaults.unlockedThemes, ...parsed.unlockedThemes]))
        : defaults.unlockedThemes,
      unlockedTubeStyles: Array.isArray(parsed.unlockedTubeStyles)
        ? Array.from(new Set([...defaults.unlockedTubeStyles, ...parsed.unlockedTubeStyles]))
        : defaults.unlockedTubeStyles,
      unlockedBallSkins: Array.isArray(parsed.unlockedBallSkins)
        ? Array.from(new Set([...defaults.unlockedBallSkins, ...parsed.unlockedBallSkins]))
        : defaults.unlockedBallSkins,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return defaults;
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordKey(mode: GameMode, level: number): string {
  return `${mode}:${level}`;
}

export function getTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.levelRecords).reduce((sum, r) => sum + (r.stars || 0), 0);
}

export function getThreeStarCount(progress: PlayerProgress): number {
  return Object.values(progress.levelRecords).filter((r) => r.stars >= 3).length;
}

export function getTodayIsoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function canClaimDailyReward(progress: PlayerProgress): boolean {
  return progress.dailyReward.lastClaimDate !== getTodayIsoDate();
}

export function getNextDailyDay(progress: PlayerProgress): number {
  const last = progress.dailyReward.lastClaimDate;
  if (!last) return 1;
  const today = new Date(getTodayIsoDate());
  const prev = new Date(last);
  const diffDays = Math.round((today.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return (progress.dailyReward.streak % 7) + 1;
  }
  return 1;
}
