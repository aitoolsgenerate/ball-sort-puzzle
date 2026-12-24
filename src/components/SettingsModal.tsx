import React, { useState } from 'react';
import {
  Check,
  Eye,
  Grid2x2,
  Layers,
  Music,
  Palette,
  Play,
  RotateCcw,
  Shapes,
  Sparkles,
  Trash2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BALL_PALETTES,
  BALL_SHAPES,
  MUSIC_TRACKS,
  resolveBallColor,
} from '../game/customization';
import { BALL_COLOR_ORDER, BALL_COLORS, GAME_MODES } from '../game/data';
import {
  BallColorId,
  BallSkinId,
  GameMode,
  MAX_LEVELS,
  MusicTrackId,
  PlayerProgress,
  PlayerSettings,
} from '../game/types';
import { Ball } from './Ball';
import { ModalShell } from './ModalShell';

type SettingsTab = 'stages' | 'colors' | 'shapes' | 'audio';

interface SettingsModalProps {
  progress: PlayerProgress;
  currentLevel: number;
  currentMode: GameMode;
  activeBallSkin: BallSkinId;
  onUpdate: (patch: Partial<PlayerSettings>) => void;
  onPreviewTrack: (track: MusicTrackId) => void;
  onJumpToStage: (level: number, mode: GameMode) => void;
  onOpenLevelGrid: (mode: GameMode) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const STAGE_PRESETS: Array<{ label: string; level: number; desc: string }> = [
  { label: 'Easy', level: 1, desc: 'Lv. 1–10' },
  { label: 'Normal', level: 11, desc: 'Lv. 11–50' },
  { label: 'Medium', level: 51, desc: 'Lv. 51–100' },
  { label: 'Hard', level: 101, desc: 'Lv. 101–200' },
  { label: 'Expert', level: 201, desc: 'Lv. 201–350' },
  { label: 'Master', level: 351, desc: 'Lv. 351–500' },
];

const PREVIEW_COLORS: BallColorId[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'purple',
  'pink',
  'orange',
  'cyan',
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  progress,
  currentLevel,
  currentMode,
  activeBallSkin,
  onUpdate,
  onPreviewTrack,
  onJumpToStage,
  onOpenLevelGrid,
  onResetProgress,
  onClose,
}) => {
  const { settings } = progress;
  const [tab, setTab] = useState<SettingsTab>('stages');
  const [stageMode, setStageMode] = useState<GameMode>(currentMode);
  const [stageInput, setStageInput] = useState<string>(String(currentLevel));
  const [confirmReset, setConfirmReset] = useState(false);

  const handleStageJump = () => {
    const parsed = parseInt(stageInput, 10);
    const clamped = Number.isNaN(parsed)
      ? 1
      : Math.max(1, Math.min(MAX_LEVELS, parsed));
    onJumpToStage(clamped, stageMode);
  };

  const handleCustomColorChange = (colorId: BallColorId, hex: string) => {
    onUpdate({
      customBallColors: {
        ...(settings.customBallColors ?? {}),
        [colorId]: hex,
      },
    });
  };

  const hasCustomOverrides = Object.keys(settings.customBallColors ?? {}).length > 0;

  const ToggleRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    description: string;
    enabled: boolean;
    onToggle: () => void;
  }> = ({ icon, label, description, enabled, onToggle }) => (
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/6 hover:bg-white/10 border border-white/8 transition-colors text-left"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-sky-300 shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-sm text-white">{label}</div>
          <div className="text-xs text-slate-400 truncate">{description}</div>
        </div>
      </div>
      <div
        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
          enabled ? 'bg-emerald-400' : 'bg-white/20'
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
            enabled ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
    </button>
  );

  return (
    <ModalShell
      title="Settings"
      subtitle="Stages, ball colors, shapes, and music"
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      {/* 4 clean category tabs */}
      <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-white/6 border border-white/10 mb-5">
        {(
          [
            { id: 'stages', label: 'Stages', icon: Layers },
            { id: 'colors', label: 'Colors', icon: Palette },
            { id: 'shapes', label: 'Shapes', icon: Shapes },
            { id: 'audio', label: 'Music', icon: Music },
          ] as Array<{
            id: SettingsTab;
            label: string;
            icon: React.ComponentType<{ className?: string }>;
          }>
        ).map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ---------------- STAGES / LEVELS TAB ---------------- */}
      {tab === 'stages' && (
        <div className="flex flex-col gap-4">
          {/* Mode selector */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">Game Mode</div>
            <div className="flex flex-wrap gap-1.5">
              {GAME_MODES.map((m) => {
                const active = stageMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setStageMode(m.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-white/6 hover:bg-white/12 text-slate-200 border-white/10'
                    }`}
                  >
                    {m.name.replace(' Mode', '')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct stage number jump */}
          <div className="p-3.5 rounded-2xl bg-white/6 border border-white/10">
            <div className="text-xs font-semibold text-slate-200 mb-2">
              Jump to any Stage (1–{MAX_LEVELS})
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={MAX_LEVELS}
                value={stageInput}
                onChange={(e) => setStageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleStageJump();
                }}
                aria-label="Stage number"
                className="flex-1 h-11 px-3.5 rounded-xl bg-slate-950/70 border border-white/15 text-white font-display font-bold text-base tabular-nums focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleStageJump}
                className="h-11 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                Go to Stage
              </button>
            </div>
          </div>

          {/* Difficulty stage tiers */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">Quick Stage Tiers</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STAGE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onJumpToStage(preset.level, stageMode)}
                  className="p-3 rounded-2xl bg-white/6 hover:bg-white/14 border border-white/10 hover:border-sky-300/50 text-left transition-colors"
                >
                  <div className="font-display font-bold text-sm text-white">
                    {preset.label}
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    {preset.desc} · Start Lv. {preset.level}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenLevelGrid(stageMode)}
            className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/12 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Grid2x2 className="w-4 h-4" />
            Open Full 500-Level Grid
          </button>
        </div>
      )}

      {/* ---------------- BALL COLORS TAB ---------------- */}
      {tab === 'colors' && (
        <div className="flex flex-col gap-4">
          {/* Live ball color preview bar */}
          <div className="p-3 rounded-2xl bg-slate-950/55 border border-white/10 flex items-center justify-center gap-2 flex-wrap">
            {PREVIEW_COLORS.map((c) => (
              <Ball
                key={c}
                color={c}
                size={30}
                skin={activeBallSkin}
                shape={settings.ballShape}
                palette={settings.ballPalette}
                customColors={settings.customBallColors}
                colorAssist={settings.colorAssist}
              />
            ))}
          </div>

          {/* Preset Palettes */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">Color Palettes</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BALL_PALETTES.map((pal) => {
                const active = settings.ballPalette === pal.id && !hasCustomOverrides;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() =>
                      onUpdate({ ballPalette: pal.id, customBallColors: {} })
                    }
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      active
                        ? 'bg-amber-400/15 border-amber-300/80'
                        : 'bg-white/5 hover:bg-white/10 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-display font-bold text-sm text-white">
                        {pal.name}
                      </span>
                      {active && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
                    </div>
                    <div className="flex items-center gap-1 mb-1">
                      {(['red', 'blue', 'green', 'yellow', 'purple', 'pink'] as BallColorId[]).map(
                        (cid) => {
                          const col = resolveBallColor(cid, pal.id, {});
                          return (
                            <span
                              key={cid}
                              className="w-4 h-4 rounded-full border border-white/25"
                              style={{ backgroundColor: col.base }}
                            />
                          );
                        }
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">{pal.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Individual custom color pickers */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300">
                Customize Individual Colors
              </span>
              {hasCustomOverrides && (
                <button
                  type="button"
                  onClick={() => onUpdate({ customBallColors: {} })}
                  className="text-xs font-semibold text-sky-300 hover:text-sky-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BALL_COLOR_ORDER.filter((c) => c !== 'rainbow').map((cid) => {
                const resolved = resolveBallColor(
                  cid,
                  settings.ballPalette,
                  settings.customBallColors
                );
                return (
                  <label
                    key={cid}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 cursor-pointer transition-colors"
                  >
                    <span className="text-xs font-medium text-slate-200 truncate">
                      {BALL_COLORS[cid].label}
                    </span>
                    <input
                      type="color"
                      value={resolved.base}
                      onChange={(e) => handleCustomColorChange(cid, e.target.value)}
                      aria-label={`Change ${BALL_COLORS[cid].label} ball color`}
                      className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0 shrink-0"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- BALL SHAPES TAB ---------------- */}
      {tab === 'shapes' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {BALL_SHAPES.map((sh) => {
              const active = settings.ballShape === sh.id;
              return (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => onUpdate({ ballShape: sh.id })}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center text-center transition-all ${
                    active
                      ? 'bg-amber-400/16 border-amber-300/80 shadow-[0_0_20px_rgba(251,191,36,0.2)]'
                      : 'bg-white/5 hover:bg-white/10 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5 my-1.5">
                    <Ball
                      color="red"
                      size={28}
                      skin={activeBallSkin}
                      shape={sh.id}
                      palette={settings.ballPalette}
                      customColors={settings.customBallColors}
                    />
                    <Ball
                      color="cyan"
                      size={32}
                      skin={activeBallSkin}
                      shape={sh.id}
                      palette={settings.ballPalette}
                      customColors={settings.customBallColors}
                    />
                    <Ball
                      color="golden"
                      size={28}
                      skin={activeBallSkin}
                      shape={sh.id}
                      palette={settings.ballPalette}
                      customColors={settings.customBallColors}
                    />
                  </div>
                  <div className="font-display font-bold text-sm text-white flex items-center gap-1 mt-1">
                    <span>{sh.name}</span>
                    {active && <Check className="w-3.5 h-3.5 text-amber-300" />}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {sh.description}
                  </div>
                </button>
              );
            })}
          </div>

          <ToggleRow
            icon={<Eye className="w-4 h-4" />}
            label="Color Assist Symbols"
            description="Show unique shapes inside every piece"
            enabled={settings.colorAssist}
            onToggle={() => onUpdate({ colorAssist: !settings.colorAssist })}
          />
        </div>
      )}

      {/* ---------------- MUSIC & AUDIO TAB ---------------- */}
      {tab === 'audio' && (
        <div className="flex flex-col gap-3">
          <ToggleRow
            icon={
              settings.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )
            }
            label="Sound Effects"
            description="Glass clinks, chimes, and win fanfare"
            enabled={settings.soundEnabled}
            onToggle={() => onUpdate({ soundEnabled: !settings.soundEnabled })}
          />

          <ToggleRow
            icon={<Music className="w-4 h-4" />}
            label="Background Music"
            description="Play relaxing music while sorting"
            enabled={settings.musicEnabled}
            onToggle={() => onUpdate({ musicEnabled: !settings.musicEnabled })}
          />

          {/* Music volume slider */}
          <div className="p-3.5 rounded-2xl bg-white/6 border border-white/10">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200 mb-2">
              <span>Music Volume</span>
              <span className="tabular-nums text-amber-300">
                {Math.round((settings.musicVolume ?? 0.65) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((settings.musicVolume ?? 0.65) * 100)}
              onChange={(e) =>
                onUpdate({ musicVolume: Number(e.target.value) / 100 })
              }
              aria-label="Music volume"
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* Selectable Music Tracks */}
          <div>
            <div className="text-xs font-semibold text-slate-300 mb-2">
              Choose Background Music Track
            </div>
            <div className="flex flex-col gap-2">
              {MUSIC_TRACKS.map((track) => {
                const active = (settings.musicTrack ?? 'musicbox') === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      onUpdate({
                        musicTrack: track.id,
                        musicEnabled: true,
                        soundEnabled: true,
                      });
                      onPreviewTrack(track.id);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-colors ${
                      active
                        ? 'bg-sky-400/18 border-sky-300/70 text-white'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-sky-400 text-slate-950'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        <Music className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm leading-tight">
                          {track.name}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {track.subtitle}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold shrink-0 text-amber-300">
                      {active ? 'Playing' : 'Play'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <ToggleRow
            icon={<Vibrate className="w-4 h-4" />}
            label="Haptic Feedback"
            description="Subtle vibration on supported phones"
            enabled={settings.hapticsEnabled}
            onToggle={() => onUpdate({ hapticsEnabled: !settings.hapticsEnabled })}
          />

          <ToggleRow
            icon={<Sparkles className="w-4 h-4" />}
            label="Reduced Motion"
            description="Pause floating background particles"
            enabled={settings.reducedMotion}
            onToggle={() => onUpdate({ reducedMotion: !settings.reducedMotion })}
          />

          <div className="mt-2 pt-3 border-t border-white/10">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 rounded-xl bg-rose-500/12 hover:bg-rose-500/22 border border-rose-400/25 text-rose-200 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Reset Saved Progress
              </button>
            ) : (
              <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-center">
                <p className="text-xs text-rose-100 mb-3">
                  This will clear all levels, coins, stars, and unlocked themes. Are you sure?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="flex-1 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold"
                  >
                    Yes, Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </ModalShell>
  );
};
