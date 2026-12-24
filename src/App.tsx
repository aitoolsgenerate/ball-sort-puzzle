import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';
import { AchievementsScreen } from './components/AchievementsScreen';
import { ChristmasDecor } from './components/ChristmasDecor';
import { FlyingBallAnim, GameBoard } from './components/GameBoard';
import {
  DailyRewardModal,
  EndModal,
  PauseModal,
  WinModal,
} from './components/GameModals';
import { HomeScreen } from './components/HomeScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { ModesScreen } from './components/ModesScreen';
import { ParticleCanvas } from './components/ParticleCanvas';
import { SettingsModal } from './components/SettingsModal';
import { ShopScreen } from './components/ShopScreen';
import { soundEngine, triggerHaptic } from './game/audio';
import {
  ACHIEVEMENTS,
  BALL_SKINS,
  DAILY_REWARDS,
  GAME_MODES,
  getTheme,
  THEMES,
  TUBE_STYLES,
} from './game/data';
import {
  applyMove,
  canMoveBall,
  cloneTubes,
  computeScore,
  computeStars,
  generateLevel,
  hasAnyUsefulMove,
  isBoardSolved,
  isTubeComplete,
} from './game/levels';
import { findHintMove } from './game/solver';
import {
  canClaimDailyReward,
  getDefaultProgress,
  getNextDailyDay,
  getThreeStarCount,
  getTodayIsoDate,
  getTotalStars,
  loadProgress,
  recordKey,
  saveProgress,
} from './game/storage';
import {
  BallSkinId,
  GameMode,
  GameScreen,
  HintMove,
  LevelConfig,
  MAX_LEVELS,
  MoveRecord,
  PlayerProgress,
  PlayerSettings,
  ThemeId,
  TUBE_CAPACITY,
  TubeState,
  TubeStyleId,
} from './game/types';

type ActiveModal =
  | null
  | 'PAUSE'
  | 'SETTINGS'
  | 'DAILY'
  | 'WIN'
  | 'END_TIME'
  | 'END_MOVES'
  | 'END_STUCK';

interface WinSummary {
  level: number;
  mode: GameMode;
  stars: number;
  moves: number;
  score: number;
  coinsEarned: number;
  elapsedSeconds: number;
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<GameScreen>('HOME');
  const [levelSelectMode, setLevelSelectMode] = useState<GameMode>('classic');
  const [modal, setModal] = useState<ActiveModal>(null);

  // Active gameplay state
  const [levelConfig, setLevelConfig] = useState<LevelConfig>(() =>
    generateLevel(1, 'classic')
  );
  const [tubes, setTubes] = useState<TubeState[]>(() => levelConfig.tubes);
  const [history, setHistory] = useState<MoveRecord[]>([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | undefined>(undefined);
  const [addedExtraTube, setAddedExtraTube] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);

  // Interactive feedback state
  const [selectedTube, setSelectedTube] = useState<number | null>(null);
  const [hint, setHint] = useState<HintMove | null>(null);
  const [shakingTube, setShakingTube] = useState<number | null>(null);
  const [landedInfo, setLandedInfo] = useState<{ tube: number; slot: number } | null>(null);
  const [flyingBall, setFlyingBall] = useState<FlyingBallAnim | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [winSummary, setWinSummary] = useState<WinSummary | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [achievementBanner, setAchievementBanner] = useState<string | null>(null);

  const tubeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rafAnimRef = useRef<number | null>(null);
  const pendingMoveRef = useRef<{
    from: number;
    to: number;
    nextTubes: TubeState[];
    nextMoves: number;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  // Sync audio preferences
  useEffect(() => {
    soundEngine.setMusicTrack(progress.settings.musicTrack ?? 'musicbox', false);
    soundEngine.setMusicVolume(progress.settings.musicVolume ?? 0.65);
    soundEngine.setSoundEnabled(progress.settings.soundEnabled);
    soundEngine.setMusicEnabled(progress.settings.musicEnabled);
  }, [
    progress.settings.soundEnabled,
    progress.settings.musicEnabled,
    progress.settings.musicTrack,
    progress.settings.musicVolume,
  ]);

  // Persist progress whenever it changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Unlock Web Audio on first user interaction
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const showToast = useCallback((msg: string, duration = 1800) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), duration);
  }, []);

  const showAchievementBanner = useCallback((title: string, coins: number) => {
    setAchievementBanner(`${title} · +${coins} coins`);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setAchievementBanner(null), 3200);
  }, []);

  // Theme & skin automatically adapt when playing Christmas Mode
  const isChristmasModeActive = screen === 'PLAYING' && levelConfig.mode === 'christmas';
  const effectiveThemeId: ThemeId = isChristmasModeActive ? 'christmas' : progress.activeTheme;
  const activeTheme = useMemo(() => getTheme(effectiveThemeId), [effectiveThemeId]);
  const effectiveBallSkin: BallSkinId = isChristmasModeActive
    ? 'christmas'
    : progress.activeBallSkin;

  // Achievement checker helper
  const evaluateAchievements = useCallback(
    (next: PlayerProgress): { updated: PlayerProgress; unlockedNow: Array<{ title: string; rewardCoins: number }> } => {
      const unlockedSet = new Set(next.unlockedAchievements);
      const unlockedNow: Array<{ title: string; rewardCoins: number }> = [];
      const totalStars = getTotalStars(next);
      const threeStars = getThreeStarCount(next);
      const customCount =
        (next.unlockedThemes.length - 3) +
        (next.unlockedTubeStyles.length - 1) +
        (next.unlockedBallSkins.length - 2);

      const checks: Record<string, boolean> = {
        first_sort: next.stats.totalWins >= 1,
        getting_started: next.stats.totalWins >= 5,
        rising_star: totalStars >= 25,
        puzzle_master: next.stats.totalWins >= 25,
        century_club: next.unlockedLevels.classic >= 100,
        perfectionist: threeStars >= 10,
        speed_demon: next.stats.speedWins >= 3,
        festive_spirit: next.stats.christmasWins >= 3,
        streak_five: next.stats.maxStreak >= 5,
        no_hints: next.stats.perfectWins >= 10,
        explorer: next.stats.modesPlayed.length >= 4,
        collector: customCount >= 2,
      };

      let bonusCoins = 0;
      for (const ach of ACHIEVEMENTS) {
        if (!unlockedSet.has(ach.id) && checks[ach.id]) {
          unlockedSet.add(ach.id);
          bonusCoins += ach.rewardCoins;
          unlockedNow.push({ title: ach.title, rewardCoins: ach.rewardCoins });
        }
      }

      if (unlockedNow.length === 0) {
        return { updated: next, unlockedNow };
      }

      return {
        updated: {
          ...next,
          coins: next.coins + bonusCoins,
          unlockedAchievements: Array.from(unlockedSet),
          stats: {
            ...next.stats,
            coinsEarnedTotal: next.stats.coinsEarnedTotal + bonusCoins,
          },
        },
        unlockedNow,
      };
    },
    []
  );

  // Cancel any in-flight flying animation
  const cancelFlight = useCallback(() => {
    if (rafAnimRef.current !== null) {
      window.cancelAnimationFrame(rafAnimRef.current);
      rafAnimRef.current = null;
    }
    if (pendingMoveRef.current) {
      const pending = pendingMoveRef.current;
      pendingMoveRef.current = null;
      setTubes(pending.nextTubes);
      setMoves(pending.nextMoves);
    }
    setFlyingBall(null);
  }, []);

  // Save active mid-level board to progress for instant Continue
  const persistCurrentBoard = useCallback(
    (
      cfg: LevelConfig,
      currTubes: TubeState[],
      currHistory: MoveRecord[],
      currMoves: number,
      currScore: number,
      currElapsed: number,
      currTimeLeft: number | undefined,
      extraTube: boolean,
      currHints: number
    ) => {
      if (isBoardSolved(currTubes)) return;
      setProgress((prev) => ({
        ...prev,
        lastMode: cfg.mode,
        lastLevel: cfg.level,
        savedBoard: {
          level: cfg.level,
          mode: cfg.mode,
          initialTubes: cloneTubes(cfg.tubes),
          tubes: cloneTubes(currTubes),
          moves: currMoves,
          score: currScore,
          elapsedSeconds: currElapsed,
          timeLeft: currTimeLeft,
          moveLimit: cfg.moveLimit,
          parMoves: cfg.parMoves,
          addedExtraTube: extraTube,
          hintsUsed: currHints,
          history: currHistory,
        },
      }));
    },
    []
  );

  // Start a fresh level
  const startLevel = useCallback(
    (level: number, mode: GameMode) => {
      cancelFlight();
      soundEngine.unlock();
      soundEngine.playClick();
      const clamped = Math.max(1, Math.min(MAX_LEVELS, level));
      const cfg = generateLevel(clamped, mode);
      setLevelConfig(cfg);
      setTubes(cloneTubes(cfg.tubes));
      setHistory([]);
      setMoves(0);
      setScore(0);
      setElapsedSeconds(0);
      setTimeLeft(cfg.timeLimit);
      setAddedExtraTube(false);
      setHintsUsed(0);
      setSelectedTube(null);
      setHint(null);
      setShakingTube(null);
      setLandedInfo(null);
      setWinSummary(null);
      setModal(null);
      setScreen('PLAYING');

      setProgress((prev) => {
        const modesPlayed = prev.stats.modesPlayed.includes(mode)
          ? prev.stats.modesPlayed
          : [...prev.stats.modesPlayed, mode];
        const updated: PlayerProgress = {
          ...prev,
          lastMode: mode,
          lastLevel: clamped,
          savedBoard: null,
          stats: { ...prev.stats, modesPlayed },
        };
        return updated;
      });
    },
    [cancelFlight]
  );

  // Continue saved game or jump to current unlocked level
  const handleContinue = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    if (progress.savedBoard && progress.savedBoard.moves > 0) {
      const saved = progress.savedBoard;
      const cfg = generateLevel(saved.level, saved.mode);
      cfg.tubes = cloneTubes(saved.initialTubes);
      cfg.parMoves = saved.parMoves;
      cfg.moveLimit = saved.moveLimit;
      setLevelConfig(cfg);
      setTubes(cloneTubes(saved.tubes));
      setHistory(saved.history ?? []);
      setMoves(saved.moves);
      setScore(saved.score);
      setElapsedSeconds(saved.elapsedSeconds);
      setTimeLeft(saved.timeLeft);
      setAddedExtraTube(saved.addedExtraTube);
      setHintsUsed(saved.hintsUsed);
      setSelectedTube(null);
      setHint(null);
      setModal(null);
      setScreen('PLAYING');
    } else {
      const mode = progress.lastMode ?? 'classic';
      const lvl = progress.unlockedLevels[mode] ?? 1;
      startLevel(lvl, mode);
    }
  }, [progress, startLevel]);

  // Game timer loop (runs only during active play without modal)
  useEffect(() => {
    if (screen !== 'PLAYING' || modal !== null) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (levelConfig.mode === 'time') {
        setTimeLeft((prev) => {
          if (prev === undefined) return prev;
          if (prev <= 1) {
            soundEngine.playLose();
            setModal('END_TIME');
            setProgress((p) => ({
              ...p,
              savedBoard: null,
              stats: { ...p.stats, currentStreak: 0 },
            }));
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [screen, modal, levelConfig.mode]);

  // Handle completing a level
  const triggerLevelWin = useCallback(
    (finalMoves: number, finalTimeLeft?: number) => {
      const stars = computeStars(finalMoves, levelConfig.parMoves);
      const finalScore = computeScore(
        finalMoves,
        levelConfig.parMoves,
        levelConfig.numColors,
        stars,
        levelConfig.mode,
        finalTimeLeft
      );
      const key = recordKey(levelConfig.mode, levelConfig.level);
      const prevRec = progress.levelRecords[key];
      const isFirstWin = !prevRec;
      const baseCoins = 20 + levelConfig.numColors * 4 + stars * 10;
      const coinsEarned = isFirstWin ? baseCoins : Math.round(baseCoins * 0.45);

      soundEngine.playWin();
      triggerHaptic(progress.settings.hapticsEnabled, [25, 45, 35]);
      setConfettiTrigger((c) => c + 1);
      setScore(finalScore);
      setWinSummary({
        level: levelConfig.level,
        mode: levelConfig.mode,
        stars,
        moves: finalMoves,
        score: finalScore,
        coinsEarned,
        elapsedSeconds,
      });

      setProgress((prev) => {
        const existing = prev.levelRecords[key];
        const nextRec = {
          stars: Math.max(existing?.stars ?? 0, stars),
          bestMoves: existing ? Math.min(existing.bestMoves, finalMoves) : finalMoves,
          bestScore: Math.max(existing?.bestScore ?? 0, finalScore),
        };
        const currentUnlocked = prev.unlockedLevels[levelConfig.mode] ?? 1;
        const nextUnlocked = Math.min(
          MAX_LEVELS,
          Math.max(currentUnlocked, levelConfig.level + 1)
        );
        const newStreak = prev.stats.currentStreak + 1;

        const baseNext: PlayerProgress = {
          ...prev,
          coins: prev.coins + coinsEarned,
          unlockedLevels: {
            ...prev.unlockedLevels,
            [levelConfig.mode]: nextUnlocked,
          },
          levelRecords: {
            ...prev.levelRecords,
            [key]: nextRec,
          },
          savedBoard: null,
          lastMode: levelConfig.mode,
          lastLevel: nextUnlocked,
          stats: {
            ...prev.stats,
            totalWins: prev.stats.totalWins + 1,
            totalMoves: prev.stats.totalMoves + finalMoves,
            perfectWins: prev.stats.perfectWins + (hintsUsed === 0 ? 1 : 0),
            currentStreak: newStreak,
            maxStreak: Math.max(prev.stats.maxStreak, newStreak),
            christmasWins:
              prev.stats.christmasWins + (levelConfig.mode === 'christmas' ? 1 : 0),
            speedWins: prev.stats.speedWins + (levelConfig.mode === 'time' ? 1 : 0),
            coinsEarnedTotal: prev.stats.coinsEarnedTotal + coinsEarned,
          },
        };

        const { updated, unlockedNow } = evaluateAchievements(baseNext);
        if (unlockedNow.length > 0) {
          window.setTimeout(() => {
            showAchievementBanner(unlockedNow[0].title, unlockedNow[0].rewardCoins);
          }, 650);
        }
        return updated;
      });

      window.setTimeout(() => setModal('WIN'), 420);
    },
    [
      elapsedSeconds,
      evaluateAchievements,
      hintsUsed,
      levelConfig,
      progress.levelRecords,
      progress.settings.hapticsEnabled,
      showAchievementBanner,
    ]
  );

  // Finalize move after flying animation lands
  const finalizeMove = useCallback(
    (
      from: number,
      to: number,
      nextTubes: TubeState[],
      nextHistory: MoveRecord[],
      nextMoves: number,
      nextScore: number
    ) => {
      pendingMoveRef.current = null;
      setTubes(nextTubes);
      setHistory(nextHistory);
      setMoves(nextMoves);
      setScore(nextScore);
      setFlyingBall(null);

      const destTube = nextTubes[to];
      const landedSlot = destTube.length - 1;
      setLandedInfo({ tube: to, slot: landedSlot });
      window.setTimeout(() => {
        setLandedInfo((curr) =>
          curr && curr.tube === to && curr.slot === landedSlot ? null : curr
        );
      }, 280);

      if (isTubeComplete(destTube)) {
        soundEngine.playTubeComplete();
        triggerHaptic(progress.settings.hapticsEnabled, [15, 25, 20]);
        setConfettiTrigger((c) => c + 1);
        showToast('Tube Sorted!', 1200);
      } else {
        soundEngine.playDrop(destTube.length);
        triggerHaptic(progress.settings.hapticsEnabled, 10);
      }

      if (isBoardSolved(nextTubes)) {
        triggerLevelWin(nextMoves, timeLeft);
        return;
      }

      persistCurrentBoard(
        levelConfig,
        nextTubes,
        nextHistory,
        nextMoves,
        nextScore,
        elapsedSeconds,
        timeLeft,
        addedExtraTube,
        hintsUsed
      );

      // Check Limited Moves loss
      if (
        levelConfig.mode === 'moves' &&
        typeof levelConfig.moveLimit === 'number' &&
        nextMoves >= levelConfig.moveLimit
      ) {
        soundEngine.playLose();
        setModal('END_MOVES');
        setProgress((p) => ({
          ...p,
          savedBoard: null,
          stats: { ...p.stats, currentStreak: 0 },
        }));
        return;
      }

      // Check deadlock (no useful moves remaining)
      if (!hasAnyUsefulMove(nextTubes)) {
        window.setTimeout(() => {
          setModal('END_STUCK');
        }, 320);
      }
    },
    [
      addedExtraTube,
      elapsedSeconds,
      hintsUsed,
      levelConfig,
      persistCurrentBoard,
      progress.settings.hapticsEnabled,
      showToast,
      timeLeft,
      triggerLevelWin,
    ]
  );

  // Execute parabolic ball animation between two tubes
  const executeMove = useCallback(
    (from: number, to: number) => {
      if (!canMoveBall(tubes, from, to)) {
        soundEngine.playInvalid();
        triggerHaptic(progress.settings.hapticsEnabled, [25, 30, 25]);
        setShakingTube(to);
        window.setTimeout(() => setShakingTube(null), 320);
        return;
      }

      const movingColor = tubes[from][tubes[from].length - 1];
      const nextTubes = applyMove(tubes, from, to);
      const nextHistory = [...history, { from, to, color: movingColor }];
      const nextMoves = moves + 1;
      const completesTube = isTubeComplete(nextTubes[to]);
      const nextScore = score + (completesTube ? 120 : 15);

      setSelectedTube(null);
      setHint(null);

      // Instant move if reduced motion preferred or missing DOM rects
      const fromEl = tubeRefs.current[from];
      const toEl = tubeRefs.current[to];
      if (progress.settings.reducedMotion || !fromEl || !toEl) {
        finalizeMove(from, to, nextTubes, nextHistory, nextMoves, nextScore);
        return;
      }

      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      const ballSize = Math.max(24, Math.min(48, Math.round((fromRect.width - 10) / 1.46)));

      const fromX = fromRect.left + fromRect.width / 2;
      const fromY = fromRect.top + ballSize * 0.9;
      const toX = toRect.left + toRect.width / 2;
      const slotOffsetFromBottom = (nextTubes[to].length - 1) * (ballSize + ballSize * 0.08) + ballSize * 0.72;
      const toY = toRect.bottom - 14 - slotOffsetFromBottom;
      const peakX = (fromX + toX) / 2;
      const peakY = Math.min(fromRect.top, toRect.top) - Math.max(28, ballSize * 0.65);

      pendingMoveRef.current = { from, to, nextTubes, nextMoves };

      const duration = 200;
      const startTime = performance.now();

      const animate = (now: number) => {
        const raw = Math.min(1, (now - startTime) / duration);
        // Smooth ease-in-out cubic
        const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

        setFlyingBall({
          color: movingColor,
          fromX,
          fromY,
          peakX,
          peakY,
          toX,
          toY,
          fromIndex: from,
          toIndex: to,
          progress: eased,
          ballSize,
        });

        if (raw < 1) {
          rafAnimRef.current = window.requestAnimationFrame(animate);
        } else {
          rafAnimRef.current = null;
          finalizeMove(from, to, nextTubes, nextHistory, nextMoves, nextScore);
        }
      };

      rafAnimRef.current = window.requestAnimationFrame(animate);
    },
    [
      finalizeMove,
      history,
      moves,
      progress.settings.hapticsEnabled,
      progress.settings.reducedMotion,
      score,
      tubes,
    ]
  );

  // Main tube tap handler
  const handleTubeClick = useCallback(
    (index: number) => {
      if (modal !== null) return;
      soundEngine.unlock();

      // If an animation is currently running, finish it cleanly immediately
      if (flyingBall !== null) {
        return;
      }

      const tappedTube = tubes[index];
      if (!tappedTube) return;

      // Selecting first tube
      if (selectedTube === null) {
        if (tappedTube.length === 0) {
          soundEngine.playInvalid();
          setShakingTube(index);
          window.setTimeout(() => setShakingTube(null), 280);
          return;
        }
        if (isTubeComplete(tappedTube)) {
          showToast('This tube is already sorted!', 1100);
          soundEngine.playInvalid();
          return;
        }
        soundEngine.playSelect();
        triggerHaptic(progress.settings.hapticsEnabled, 8);
        setSelectedTube(index);
        return;
      }

      // Tapping same tube deselects it
      if (selectedTube === index) {
        soundEngine.playDeselect();
        setSelectedTube(null);
        return;
      }

      // Try moving ball from selectedTube -> index
      if (canMoveBall(tubes, selectedTube, index)) {
        executeMove(selectedTube, index);
        return;
      }

      // If invalid move and tapped tube is non-empty and not complete, switch selection smoothly!
      if (tappedTube.length > 0 && !isTubeComplete(tappedTube)) {
        soundEngine.playSelect();
        setSelectedTube(index);
        return;
      }

      // Otherwise shake destination tube (e.g. full tube)
      soundEngine.playInvalid();
      triggerHaptic(progress.settings.hapticsEnabled, [20, 25, 20]);
      setShakingTube(index);
      showToast(
        tappedTube.length >= TUBE_CAPACITY ? 'Tube is full!' : 'Colors must match!',
        1200
      );
      window.setTimeout(() => setShakingTube(null), 320);
    },
    [executeMove, flyingBall, modal, progress.settings.hapticsEnabled, showToast, tubes, selectedTube]
  );

  // Undo last move
  const handleUndo = useCallback(() => {
    if (history.length === 0 || flyingBall !== null) return;
    soundEngine.unlock();
    soundEngine.playUndo();
    const last = history[history.length - 1];
    const nextHistory = history.slice(0, -1);
    const nextTubes = applyMove(tubes, last.to, last.from);
    const nextMoves = Math.max(0, moves - 1);
    const nextScore = Math.max(0, score - 15);
    setTubes(nextTubes);
    setHistory(nextHistory);
    setMoves(nextMoves);
    setScore(nextScore);
    setSelectedTube(null);
    setHint(null);
    if (modal === 'END_STUCK') setModal(null);

    persistCurrentBoard(
      levelConfig,
      nextTubes,
      nextHistory,
      nextMoves,
      nextScore,
      elapsedSeconds,
      timeLeft,
      addedExtraTube,
      hintsUsed
    );
  }, [
    addedExtraTube,
    elapsedSeconds,
    flyingBall,
    hintsUsed,
    history,
    levelConfig,
    modal,
    moves,
    persistCurrentBoard,
    score,
    timeLeft,
    tubes,
  ]);

  // Restart current level
  const handleRestart = useCallback(() => {
    cancelFlight();
    soundEngine.unlock();
    soundEngine.playClick();
    setTubes(cloneTubes(levelConfig.tubes));
    setHistory([]);
    setMoves(0);
    setScore(0);
    setElapsedSeconds(0);
    setTimeLeft(levelConfig.timeLimit);
    setAddedExtraTube(false);
    setHintsUsed(0);
    setSelectedTube(null);
    setHint(null);
    setModal(null);
    setProgress((prev) => ({ ...prev, savedBoard: null }));
    showToast('Level restarted', 1000);
  }, [cancelFlight, levelConfig, showToast]);

  // Hint button using smart solver
  const handleHint = useCallback(() => {
    if (flyingBall !== null || modal !== null) return;
    soundEngine.unlock();
    const last = history.length > 0 ? history[history.length - 1] : null;
    const found = findHintMove(tubes, last);
    if (!found) {
      soundEngine.playInvalid();
      showToast(
        addedExtraTube ? 'No moves left — try Undo or Restart' : 'Try adding an extra tube!',
        1800
      );
      return;
    }
    soundEngine.playHint();
    setSelectedTube(null);
    setHint(found);
    setHintsUsed((h) => h + 1);
    setProgress((prev) => ({
      ...prev,
      stats: { ...prev.stats, hintsUsed: prev.stats.hintsUsed + 1 },
    }));
    showToast(`Move from Tube ${found.from + 1} to Tube ${found.to + 1}`, 2200);
  }, [addedExtraTube, flyingBall, history, modal, showToast, tubes]);

  // Add one extra empty tube
  const handleAddTube = useCallback(() => {
    if (addedExtraTube || flyingBall !== null) return;
    soundEngine.unlock();
    soundEngine.playAddTube();
    const nextTubes: TubeState[] = [...tubes, []];
    setTubes(nextTubes);
    setAddedExtraTube(true);
    setHint(null);
    if (modal === 'END_STUCK') setModal(null);
    showToast('Extra empty tube added!', 1500);
    persistCurrentBoard(
      levelConfig,
      nextTubes,
      history,
      moves,
      score,
      elapsedSeconds,
      timeLeft,
      true,
      hintsUsed
    );
  }, [
    addedExtraTube,
    elapsedSeconds,
    flyingBall,
    hintsUsed,
    history,
    levelConfig,
    modal,
    moves,
    persistCurrentBoard,
    score,
    showToast,
    timeLeft,
    tubes,
  ]);

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'PLAYING') return;
      if (e.key === 'Escape') {
        if (modal === 'PAUSE') setModal(null);
        else if (modal === 'SETTINGS') setModal(null);
        else if (selectedTube !== null) setSelectedTube(null);
        else if (modal === null) setModal('PAUSE');
        return;
      }
      if (modal !== null) return;
      const k = e.key.toLowerCase();
      if (k === 'z') handleUndo();
      else if (k === 'r') handleRestart();
      else if (k === 'h') handleHint();
      else if (k === 'p') setModal('PAUSE');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleHint, handleRestart, handleUndo, modal, screen, selectedTube]);

  // Settings updater
  const updateSettings = useCallback((patch: Partial<PlayerSettings>) => {
    soundEngine.unlock();
    soundEngine.playClick();
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  // Shop purchase / equip handlers
  const handleBuyTheme = useCallback(
    (id: ThemeId) => {
      const def = THEMES.find((t) => t.id === id);
      if (!def || progress.coins < def.cost) return;
      soundEngine.playCoin();
      setProgress((prev) => {
        const base: PlayerProgress = {
          ...prev,
          coins: prev.coins - def.cost,
          unlockedThemes: Array.from(new Set([...prev.unlockedThemes, id])),
          activeTheme: id,
        };
        const { updated, unlockedNow } = evaluateAchievements(base);
        if (unlockedNow.length > 0) {
          showAchievementBanner(unlockedNow[0].title, unlockedNow[0].rewardCoins);
        }
        return updated;
      });
    },
    [evaluateAchievements, progress.coins, showAchievementBanner]
  );

  const handleBuyTubeStyle = useCallback(
    (id: TubeStyleId) => {
      const def = TUBE_STYLES.find((t) => t.id === id);
      if (!def || progress.coins < def.cost) return;
      soundEngine.playCoin();
      setProgress((prev) => {
        const base: PlayerProgress = {
          ...prev,
          coins: prev.coins - def.cost,
          unlockedTubeStyles: Array.from(new Set([...prev.unlockedTubeStyles, id])),
          activeTubeStyle: id,
        };
        const { updated, unlockedNow } = evaluateAchievements(base);
        if (unlockedNow.length > 0) {
          showAchievementBanner(unlockedNow[0].title, unlockedNow[0].rewardCoins);
        }
        return updated;
      });
    },
    [evaluateAchievements, progress.coins, showAchievementBanner]
  );

  const handleBuyBallSkin = useCallback(
    (id: BallSkinId) => {
      const def = BALL_SKINS.find((t) => t.id === id);
      if (!def || progress.coins < def.cost) return;
      soundEngine.playCoin();
      setProgress((prev) => {
        const base: PlayerProgress = {
          ...prev,
          coins: prev.coins - def.cost,
          unlockedBallSkins: Array.from(new Set([...prev.unlockedBallSkins, id])),
          activeBallSkin: id,
        };
        const { updated, unlockedNow } = evaluateAchievements(base);
        if (unlockedNow.length > 0) {
          showAchievementBanner(unlockedNow[0].title, unlockedNow[0].rewardCoins);
        }
        return updated;
      });
    },
    [evaluateAchievements, progress.coins, showAchievementBanner]
  );

  // Daily reward claim
  const handleClaimDaily = useCallback(() => {
    if (!canClaimDailyReward(progress)) return;
    const day = getNextDailyDay(progress);
    const reward = DAILY_REWARDS[day - 1].coins;
    soundEngine.playCoin();
    setConfettiTrigger((c) => c + 1);
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins + reward,
      dailyReward: {
        lastClaimDate: getTodayIsoDate(),
        streak: day,
      },
      stats: {
        ...prev.stats,
        coinsEarnedTotal: prev.stats.coinsEarnedTotal + reward,
      },
    }));
  }, [progress]);

  const handleResetProgress = useCallback(() => {
    const fresh = getDefaultProgress();
    setProgress(fresh);
    setModal(null);
    setScreen('HOME');
    soundEngine.playClick();
  }, []);

  const activeModeName =
    GAME_MODES.find((m) => m.id === levelConfig.mode)?.name ?? 'Classic Mode';

  return (
    <div
      className="relative w-full min-h-screen overflow-x-hidden flex flex-col"
      style={{ background: activeTheme.bgGradient }}
    >
      {/* Ambient glowing background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div
          className="absolute -top-24 -left-24 w-80 sm:w-[440px] h-80 sm:h-[440px] rounded-full blur-3xl"
          style={{ backgroundColor: activeTheme.orbColors[0] }}
        />
        <div
          className="absolute top-1/3 -right-28 w-80 sm:w-[480px] h-80 sm:h-[480px] rounded-full blur-3xl"
          style={{ backgroundColor: activeTheme.orbColors[1] }}
        />
        <div
          className="absolute -bottom-32 left-1/4 w-96 sm:w-[520px] h-96 sm:h-[520px] rounded-full blur-3xl"
          style={{ backgroundColor: activeTheme.orbColors[2] }}
        />
      </div>

      {/* Christmas seasonal garland & trees when Christmas Mode or Theme is active */}
      <ChristmasDecor visible={activeTheme.id === 'christmas'} />

      {/* Animated Canvas particles + confetti burst */}
      <ParticleCanvas
        particleType={activeTheme.particleType}
        reducedMotion={progress.settings.reducedMotion}
        confettiTrigger={confettiTrigger}
      />

      {/* Achievement Unlock Banner */}
      {achievementBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-2xl bg-amber-400 text-slate-950 font-display font-bold text-sm flex items-center gap-2 shadow-[0_12px_32px_rgba(251,191,36,0.45)] animate-pop-in">
          <Trophy className="w-4 h-4 shrink-0" />
          <span>Badge Unlocked: {achievementBanner}</span>
        </div>
      )}

      {/* Active Screen Router */}
      {screen === 'HOME' && (
        <HomeScreen
          progress={progress}
          onContinue={handleContinue}
          onPlayQuick={(mode, level) => startLevel(level, mode)}
          onOpenLevels={() => {
            soundEngine.playClick();
            setLevelSelectMode(progress.lastMode);
            setScreen('LEVEL_SELECT');
          }}
          onOpenModes={() => {
            soundEngine.playClick();
            setScreen('MODES');
          }}
          onOpenShop={() => {
            soundEngine.playClick();
            setScreen('SHOP');
          }}
          onOpenAchievements={() => {
            soundEngine.playClick();
            setScreen('ACHIEVEMENTS');
          }}
          onOpenDaily={() => {
            soundEngine.playClick();
            setModal('DAILY');
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setModal('SETTINGS');
          }}
          onToggleSound={() =>
            updateSettings({ soundEnabled: !progress.settings.soundEnabled })
          }
        />
      )}

      {screen === 'MODES' && (
        <ModesScreen
          progress={progress}
          onSelectMode={(mode, level) => startLevel(level, mode)}
          onOpenLevels={(mode) => {
            soundEngine.playClick();
            setLevelSelectMode(mode);
            setScreen('LEVEL_SELECT');
          }}
          onBack={() => {
            soundEngine.playClick();
            setScreen('HOME');
          }}
        />
      )}

      {screen === 'LEVEL_SELECT' && (
        <LevelSelectScreen
          progress={progress}
          selectedMode={levelSelectMode}
          onModeChange={(m) => {
            soundEngine.playClick();
            setLevelSelectMode(m);
          }}
          onSelectLevel={startLevel}
          onBack={() => {
            soundEngine.playClick();
            setScreen('HOME');
          }}
        />
      )}

      {screen === 'SHOP' && (
        <ShopScreen
          progress={progress}
          onBuyTheme={handleBuyTheme}
          onEquipTheme={(id) => {
            soundEngine.playClick();
            setProgress((prev) => ({ ...prev, activeTheme: id }));
          }}
          onBuyTubeStyle={handleBuyTubeStyle}
          onEquipTubeStyle={(id) => {
            soundEngine.playClick();
            setProgress((prev) => ({ ...prev, activeTubeStyle: id }));
          }}
          onBuyBallSkin={handleBuyBallSkin}
          onEquipBallSkin={(id) => {
            soundEngine.playClick();
            setProgress((prev) => ({ ...prev, activeBallSkin: id }));
          }}
          onBack={() => {
            soundEngine.playClick();
            setScreen('HOME');
          }}
        />
      )}

      {screen === 'ACHIEVEMENTS' && (
        <AchievementsScreen
          progress={progress}
          onBack={() => {
            soundEngine.playClick();
            setScreen('HOME');
          }}
        />
      )}

      {screen === 'PLAYING' && (
        <GameBoard
          level={levelConfig.level}
          mode={levelConfig.mode}
          tier={levelConfig.tier}
          tubes={tubes}
          moves={moves}
          score={score}
          moveLimit={levelConfig.moveLimit}
          timeLeft={timeLeft}
          coins={progress.coins}
          selectedTube={selectedTube}
          hint={hint}
          shakingTube={shakingTube}
          canUndo={history.length > 0}
          canAddTube={!addedExtraTube}
          soundEnabled={progress.settings.soundEnabled}
          tubeStyle={progress.activeTubeStyle}
          ballSkin={effectiveBallSkin}
          ballShape={progress.settings.ballShape ?? 'sphere'}
          ballPalette={progress.settings.ballPalette ?? 'classic'}
          customBallColors={progress.settings.customBallColors ?? {}}
          colorAssist={progress.settings.colorAssist}
          reducedMotion={progress.settings.reducedMotion}
          landedInfo={landedInfo}
          toastMessage={toastMessage}
          onTubeClick={handleTubeClick}
          onRegisterTubeRef={(idx, el) => {
            tubeRefs.current[idx] = el;
          }}
          onUndo={handleUndo}
          onRestart={handleRestart}
          onHint={handleHint}
          onAddTube={handleAddTube}
          onPause={() => {
            soundEngine.playClick();
            setModal('PAUSE');
          }}
          onToggleSound={() =>
            updateSettings({ soundEnabled: !progress.settings.soundEnabled })
          }
          onOpenSettings={() => {
            soundEngine.playClick();
            setModal('SETTINGS');
          }}
          flyingBall={flyingBall}
        />
      )}

      {/* Modals */}
      {modal === 'PAUSE' && (
        <PauseModal
          level={levelConfig.level}
          modeName={activeModeName}
          onResume={() => {
            soundEngine.playClick();
            setModal(null);
          }}
          onRestart={handleRestart}
          onHome={() => {
            soundEngine.playClick();
            cancelFlight();
            setModal(null);
            setScreen('HOME');
          }}
          onOpenSettings={() => {
            soundEngine.playClick();
            setModal('SETTINGS');
          }}
        />
      )}

      {modal === 'SETTINGS' && (
        <SettingsModal
          progress={progress}
          currentLevel={screen === 'PLAYING' ? levelConfig.level : progress.lastLevel}
          currentMode={screen === 'PLAYING' ? levelConfig.mode : progress.lastMode}
          activeBallSkin={effectiveBallSkin}
          onUpdate={updateSettings}
          onPreviewTrack={(track) => {
            soundEngine.setMusicTrack(track, true);
          }}
          onJumpToStage={(level, mode) => {
            setProgress((prev) => ({
              ...prev,
              unlockedLevels: {
                ...prev.unlockedLevels,
                [mode]: Math.max(prev.unlockedLevels[mode] ?? 1, level),
              },
            }));
            startLevel(level, mode);
          }}
          onOpenLevelGrid={(mode) => {
            soundEngine.playClick();
            setModal(null);
            setLevelSelectMode(mode);
            setScreen('LEVEL_SELECT');
          }}
          onResetProgress={handleResetProgress}
          onClose={() => {
            soundEngine.playClick();
            setModal(null);
          }}
        />
      )}

      {modal === 'DAILY' && (
        <DailyRewardModal
          progress={progress}
          canClaim={canClaimDailyReward(progress)}
          nextDay={getNextDailyDay(progress)}
          onClaim={handleClaimDaily}
          onClose={() => {
            soundEngine.playClick();
            setModal(null);
          }}
        />
      )}

      {modal === 'WIN' && winSummary && (
        <WinModal
          level={winSummary.level}
          modeName={GAME_MODES.find((m) => m.id === winSummary.mode)?.name ?? 'Classic Mode'}
          stars={winSummary.stars}
          moves={winSummary.moves}
          score={winSummary.score}
          coinsEarned={winSummary.coinsEarned}
          elapsedSeconds={winSummary.elapsedSeconds}
          isLastLevel={winSummary.level >= MAX_LEVELS}
          onNextLevel={() => startLevel(winSummary.level + 1, winSummary.mode)}
          onReplay={() => startLevel(winSummary.level, winSummary.mode)}
          onHome={() => {
            soundEngine.playClick();
            setModal(null);
            setScreen('HOME');
          }}
        />
      )}

      {(modal === 'END_TIME' || modal === 'END_MOVES' || modal === 'END_STUCK') && (
        <EndModal
          reason={
            modal === 'END_TIME' ? 'time' : modal === 'END_MOVES' ? 'moves' : 'stuck'
          }
          canAddTube={!addedExtraTube}
          canUndo={history.length > 0}
          onAddTube={handleAddTube}
          onUndo={handleUndo}
          onRestart={handleRestart}
          onHome={() => {
            soundEngine.playClick();
            setModal(null);
            setScreen('HOME');
          }}
        />
      )}
    </div>
  );
}
