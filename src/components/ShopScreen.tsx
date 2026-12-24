import React, { useState } from 'react';
import { ArrowLeft, Check, Coins, Lock } from 'lucide-react';
import { BALL_SKINS, THEMES, TUBE_STYLES } from '../game/data';
import { BallSkinId, PlayerProgress, ThemeId, TubeStyleId } from '../game/types';
import { Ball } from './Ball';
import { GlassTube } from './GlassTube';

interface ShopScreenProps {
  progress: PlayerProgress;
  onBuyTheme: (id: ThemeId) => void;
  onEquipTheme: (id: ThemeId) => void;
  onBuyTubeStyle: (id: TubeStyleId) => void;
  onEquipTubeStyle: (id: TubeStyleId) => void;
  onBuyBallSkin: (id: BallSkinId) => void;
  onEquipBallSkin: (id: BallSkinId) => void;
  onBack: () => void;
}

type ShopTab = 'themes' | 'tubes' | 'balls';

export const ShopScreen: React.FC<ShopScreenProps> = ({
  progress,
  onBuyTheme,
  onEquipTheme,
  onBuyTubeStyle,
  onEquipTubeStyle,
  onBuyBallSkin,
  onEquipBallSkin,
  onBack,
}) => {
  const [tab, setTab] = useState<ShopTab>('themes');

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to home"
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Style Shop
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Unlock themes, glass tube designs, and ball skins
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-400/15 border border-amber-300/35 text-amber-200 font-display font-bold tabular-nums shrink-0">
          <Coins className="w-4 h-4 text-amber-400" />
          {progress.coins.toLocaleString()}
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex items-center gap-2 p-1 rounded-2xl bg-white/6 border border-white/10 w-fit mb-6">
        {(
          [
            { id: 'themes', label: 'Themes (8)' },
            { id: 'tubes', label: 'Glass Tubes (6)' },
            { id: 'balls', label: 'Ball Skins (6)' },
          ] as Array<{ id: ShopTab; label: string }>
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Themes Grid */}
      {tab === 'themes' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-8">
          {THEMES.map((theme) => {
            const unlocked = progress.unlockedThemes.includes(theme.id);
            const equipped = progress.activeTheme === theme.id;
            const canAfford = progress.coins >= theme.cost;

            return (
              <div
                key={theme.id}
                className={`rounded-3xl border overflow-hidden flex flex-col transition-all ${
                  equipped
                    ? 'border-amber-300/80 bg-white/10 shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                    : 'border-white/12 bg-white/5'
                }`}
              >
                <div
                  className="h-28 relative flex items-center justify-center gap-2 overflow-hidden"
                  style={{ background: theme.bgGradient }}
                >
                  <Ball color="red" size={28} skin={progress.activeBallSkin} shape={progress.settings.ballShape} palette={progress.settings.ballPalette} customColors={progress.settings.customBallColors} />
                  <Ball color="golden" size={32} skin={progress.activeBallSkin} shape={progress.settings.ballShape} palette={progress.settings.ballPalette} customColors={progress.settings.customBallColors} />
                  <Ball color="cyan" size={28} skin={progress.activeBallSkin} shape={progress.settings.ballShape} palette={progress.settings.ballPalette} customColors={progress.settings.customBallColors} />
                  <div
                    className="absolute bottom-2 right-2 w-4 h-4 rounded-full border border-white/40"
                    style={{ backgroundColor: theme.accent }}
                  />
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-display font-bold text-white text-base">
                    {theme.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 mb-4 flex-1">
                    {theme.subtitle}
                  </p>
                  {equipped ? (
                    <button
                      type="button"
                      disabled
                      className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-sm font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4" /> Equipped
                    </button>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => onEquipTheme(theme.id)}
                      className="w-full py-2.5 rounded-xl bg-white/12 hover:bg-white/22 text-white text-sm font-semibold transition-colors"
                    >
                      Use Theme
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onBuyTheme(theme.id)}
                      disabled={!canAfford}
                      className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                          : 'bg-white/6 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? (
                        <Coins className="w-4 h-4" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      {theme.cost} Coins
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tube Styles Grid */}
      {tab === 'tubes' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-8">
          {TUBE_STYLES.map((style) => {
            const unlocked = progress.unlockedTubeStyles.includes(style.id);
            const equipped = progress.activeTubeStyle === style.id;
            const canAfford = progress.coins >= style.cost;

            return (
              <div
                key={style.id}
                className={`rounded-3xl border p-4 flex flex-col items-center text-center transition-all ${
                  equipped
                    ? 'border-amber-300/80 bg-white/10 shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                    : 'border-white/12 bg-white/5'
                }`}
              >
                <div className="py-1 pointer-events-none">
                  <GlassTube
                    index={0}
                    balls={['blue', 'cyan', 'golden']}
                    ballSize={26}
                    tubeStyle={style.id}
                    ballSkin={progress.activeBallSkin}
                    ballShape={progress.settings.ballShape}
                    ballPalette={progress.settings.ballPalette}
                    customBallColors={progress.settings.customBallColors}
                    colorAssist={progress.settings.colorAssist}
                    isSelected={false}
                    isHintFrom={false}
                    isHintTo={false}
                    isShaking={false}
                    isValidTarget={false}
                    onClick={() => {}}
                  />
                </div>
                <h3 className="font-display font-bold text-white text-base mt-1">
                  {style.name}
                </h3>
                <p className="text-xs text-slate-300 mt-1 mb-4">{style.subtitle}</p>
                {equipped ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Equipped
                  </button>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => onEquipTubeStyle(style.id)}
                    className="w-full py-2.5 rounded-xl bg-white/12 hover:bg-white/22 text-white text-sm font-semibold transition-colors"
                  >
                    Use Tube
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBuyTubeStyle(style.id)}
                    disabled={!canAfford}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-white/6 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? (
                      <Coins className="w-4 h-4" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    {style.cost} Coins
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Ball Skins Grid */}
      {tab === 'balls' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-8">
          {BALL_SKINS.map((skin) => {
            const unlocked = progress.unlockedBallSkins.includes(skin.id);
            const equipped = progress.activeBallSkin === skin.id;
            const canAfford = progress.coins >= skin.cost;

            return (
              <div
                key={skin.id}
                className={`rounded-3xl border p-5 flex flex-col items-center text-center transition-all ${
                  equipped
                    ? 'border-amber-300/80 bg-white/10 shadow-[0_0_24px_rgba(251,191,36,0.2)]'
                    : 'border-white/12 bg-white/5'
                }`}
              >
                <div className="flex items-center justify-center gap-2.5 py-4">
                  <Ball color="red" size={38} skin={skin.id} shape={progress.settings.ballShape} palette={progress.settings.ballPalette} customColors={progress.settings.customBallColors} />
                  <Ball color="blue" size={42} skin={skin.id} shape={progress.settings.ballShape} palette={progress.settings.ballPalette} customColors={progress.settings.customBallColors} />
                  <Ball color="golden" size={42} skin={skin.id} shape={progress.settings.ballShape} palette={progress.settings.ballPalette} customColors={progress.settings.customBallColors} />
                  <Ball color="rainbow" size={38} skin={skin.id} shape={progress.settings.ballShape} palette={progress.settings.ballPalette} customColors={progress.settings.customBallColors} />
                </div>
                <h3 className="font-display font-bold text-white text-base mt-1">
                  {skin.name}
                </h3>
                <p className="text-xs text-slate-300 mt-1 mb-4">{skin.subtitle}</p>
                {equipped ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Equipped
                  </button>
                ) : unlocked ? (
                  <button
                    type="button"
                    onClick={() => onEquipBallSkin(skin.id)}
                    className="w-full py-2.5 rounded-xl bg-white/12 hover:bg-white/22 text-white text-sm font-semibold transition-colors"
                  >
                    Use Skin
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBuyBallSkin(skin.id)}
                    disabled={!canAfford}
                    className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        : 'bg-white/6 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? (
                      <Coins className="w-4 h-4" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                    {skin.cost} Coins
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
