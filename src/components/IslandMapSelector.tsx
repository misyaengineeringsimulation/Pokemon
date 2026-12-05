import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Lock, Play, Skull, Sparkles, Swords } from 'lucide-react';
import { getStageByNumber, ISLANDS } from '../data/stages';
import { getPokemonSvgDataUrl } from '../engine/pokemonCanvasSprite';
import { AccountProfile, IslandDef, StageDef } from '../types/game';

interface IslandMapSelectorProps {
  account: AccountProfile;
  selectedStage: number;
  totalEquipmentLevels: number;
  onSelectStage: (stageNumber: number) => void;
  onStartRun: () => void;
}

const IslandBiomeArtwork: React.FC<{ island: IslandDef; isLocked: boolean }> = ({ island, isLocked }) => {
  const { biomeType, primaryColor, secondaryColor } = island;
  return (
    <svg
      viewBox="0 0 280 155"
      className={`w-full h-auto drop-shadow-[0_14px_18px_rgba(14,116,144,0.28)] transition-all duration-300 ${
        isLocked ? 'grayscale opacity-70' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`isl_rock_${island.islandNumber}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#78716C" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`isl_top_${island.islandNumber}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={primaryColor} />
          <stop offset="100%" stopColor={secondaryColor} />
        </linearGradient>
      </defs>

      {/* Bright Daylight Sea / Cloud Ripples under Island */}
      <ellipse cx="140" cy="134" rx="116" ry="14" fill="#38BDF8" fillOpacity="0.22" />
      <ellipse
        cx="140"
        cy="130"
        rx="98"
        ry="10"
        fill="none"
        stroke="#0284C7"
        strokeOpacity="0.32"
        strokeWidth="1.5"
        strokeDasharray="10 6"
      />

      {/* Floating Island Cliff Underside */}
      <path
        d="M38 84 L58 118 L88 112 L114 138 L142 126 L168 139 L196 114 L224 118 L244 84 Z"
        fill={`url(#isl_rock_${island.islandNumber})`}
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M88 112 L106 86 M142 126 L140 88 M196 114 L182 86" stroke="#1E293B" strokeWidth="1.8" opacity="0.45" />

      {/* Biome-Specific Background Scenery Behind Boss */}
      {biomeType === 'jungle' && (
        <g>
          <path d="M52 78 C52 56, 76 52, 82 72 Z" fill="#10B981" stroke="#064E3B" strokeWidth="1.8" />
          <path d="M198 74 C204 52, 230 56, 226 78 Z" fill="#059669" stroke="#064E3B" strokeWidth="1.8" />
          <circle cx="70" cy="64" r="4" fill="#A855F7" />
          <circle cx="212" cy="62" r="4.5" fill="#F43F5E" />
        </g>
      )}
      {biomeType === 'ocean' && (
        <g>
          <path d="M52 80 Q62 56 76 76 Q84 62 92 78" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="1.6" />
          <path d="M196 78 Q210 52 224 78" fill="#FB7185" stroke="#881337" strokeWidth="1.6" />
          <path d="M36 96 Q140 108 244 96" stroke="#38BDF8" strokeWidth="2.2" strokeOpacity="0.65" fill="none" />
        </g>
      )}
      {biomeType === 'crypt' && (
        <g>
          <rect x="54" y="54" width="14" height="24" rx="4" fill="#64748B" stroke="#1E293B" strokeWidth="1.6" />
          <rect x="210" y="50" width="16" height="28" rx="4" fill="#64748B" stroke="#1E293B" strokeWidth="1.6" />
          <circle cx="61" cy="48" r="3" fill="#A855F7" />
          <circle cx="218" cy="44" r="3.5" fill="#F43F5E" />
        </g>
      )}
      {biomeType === 'volcano' && (
        <g>
          <path d="M44 82 L68 48 L88 82 Z" fill="#57534E" stroke="#1C1917" strokeWidth="1.8" />
          <path d="M192 82 L214 44 L236 82 Z" fill="#57534E" stroke="#1C1917" strokeWidth="1.8" />
          <path d="M65 53 L71 53 L75 68 L62 66 Z" fill="#F97316" />
          <path d="M210 49 L218 49 L221 67 L207 65 Z" fill="#EF4444" />
        </g>
      )}
      {biomeType === 'reactor' && (
        <g>
          <rect x="52" y="48" width="12" height="32" fill="#475569" stroke="#0F172A" strokeWidth="1.8" />
          <rect x="216" y="48" width="12" height="32" fill="#475569" stroke="#0F172A" strokeWidth="1.8" />
          <path d="M58 48 L72 34 L66 46 L78 38" stroke="#EAB308" strokeWidth="2.5" fill="none" />
          <path d="M222 48 L208 34 L214 46 L202 38" stroke="#EF4444" strokeWidth="2.5" fill="none" />
        </g>
      )}
      {biomeType === 'sky' && (
        <g>
          <ellipse cx="64" cy="70" rx="22" ry="9" fill="#FFFFFF" fillOpacity="0.85" />
          <ellipse cx="218" cy="68" rx="24" ry="9" fill="#FFFFFF" fillOpacity="0.85" />
          <path d="M52 78 L66 44 L80 78 Z" fill="#6366F1" stroke="#1E1B4B" strokeWidth="1.6" />
          <path d="M200 78 L214 40 L228 78 Z" fill="#6366F1" stroke="#1E1B4B" strokeWidth="1.6" />
        </g>
      )}
      {biomeType === 'fortress' && (
        <g>
          <path d="M48 80 L48 52 L60 52 L60 60 L70 60 L70 52 L82 52 L82 80 Z" fill="#64748B" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M198 80 L198 52 L210 52 L210 60 L220 60 L220 52 L232 52 L232 80 Z" fill="#64748B" stroke="#1E293B" strokeWidth="1.8" />
        </g>
      )}
      {(biomeType === 'void' || biomeType === 'lunar' || biomeType === 'origin') && (
        <g>
          <polygon points="58,78 66,42 78,76" fill={secondaryColor} fillOpacity="0.85" stroke="#1E293B" strokeWidth="1.6" />
          <polygon points="204,76 216,40 226,78" fill={secondaryColor} fillOpacity="0.85" stroke="#1E293B" strokeWidth="1.6" />
          <circle cx="140" cy="54" r="34" fill="none" stroke={secondaryColor} strokeOpacity="0.4" strokeWidth="1.8" strokeDasharray="6 4" />
        </g>
      )}

      {/* Island Top Plateau Surface */}
      <ellipse
        cx="140"
        cy="82"
        rx="108"
        ry="21"
        fill={`url(#isl_top_${island.islandNumber})`}
        stroke="#1E293B"
        strokeWidth="2.5"
      />
      <ellipse cx="140" cy="80" rx="88" ry="13" fill="#FFFFFF" fillOpacity="0.22" />

      {/* Winding Stepping-Stone Trail */}
      <path
        d="M72 86 Q106 72 140 88 Q174 72 208 86"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.7"
        strokeWidth="3"
        strokeDasharray="6 5"
      />
    </svg>
  );
};

export const IslandMapSelector: React.FC<IslandMapSelectorProps> = ({
  account,
  selectedStage,
  totalEquipmentLevels,
  onSelectStage,
  onStartRun,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const initialIsland = getStageByNumber(selectedStage).islandNumber;
  const [focusedIsland, setFocusedIsland] = useState<number>(initialIsland);

  const bossSvgUrls = useMemo(() => {
    const map: Record<string, string> = {};
    for (const isl of ISLANDS) {
      map[isl.bossSpriteId] = getPokemonSvgDataUrl(isl.bossSpriteId);
    }
    return map;
  }, []);

  // Snap immediately to the last-played island on mount or account switch so neighboring islands stay hidden
  useLayoutEffect(() => {
    const targetIsland = getStageByNumber(selectedStage).islandNumber;
    setFocusedIsland(targetIsland);
    const track = trackRef.current;
    if (track) {
      track.scrollLeft = (targetIsland - 1) * track.clientWidth;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account.id]);

  // Keep slide aligned on viewport resize/orientation change
  useEffect(() => {
    const onResize = () => {
      const track = trackRef.current;
      if (track) {
        track.scrollLeft = (focusedIsland - 1) * track.clientWidth;
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [focusedIsland]);

  const slideToIsland = (islandNum: number) => {
    const clamped = Math.max(1, Math.min(10, islandNum));
    setFocusedIsland(clamped);
    const track = trackRef.current;
    if (track) {
      track.scrollTo({ left: (clamped - 1) * track.clientWidth, behavior: 'smooth' });
    }
    const isl = ISLANDS[clamped - 1];
    if (isl && isl.stageNumbers[0] <= account.highestUnlockedStage) {
      const unlockedInIsland = isl.stageNumbers.filter((n) => n <= account.highestUnlockedStage);
      const best = unlockedInIsland[unlockedInIsland.length - 1] ?? isl.stageNumbers[0];
      onSelectStage(best);
    }
  };

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const rawIndex = Math.round(track.scrollLeft / track.clientWidth) + 1;
    const clamped = Math.max(1, Math.min(10, rawIndex));
    if (clamped !== focusedIsland) {
      setFocusedIsland(clamped);
      const isl = ISLANDS[clamped - 1];
      if (isl && isl.stageNumbers[0] <= account.highestUnlockedStage) {
        const unlockedInIsland = isl.stageNumbers.filter((n) => n <= account.highestUnlockedStage);
        const best = unlockedInIsland[unlockedInIsland.length - 1] ?? isl.stageNumbers[0];
        if (!isl.stageNumbers.includes(selectedStage)) {
          onSelectStage(best);
        }
      }
    }
  };

  const focusedIslandDef = ISLANDS[focusedIsland - 1] ?? ISLANDS[0];
  const displayStageNum = focusedIslandDef.stageNumbers.includes(selectedStage)
    ? selectedStage
    : focusedIslandDef.stageNumbers[0];
  const displayStageObj = getStageByNumber(displayStageNum);
  const stageBossSvg = useMemo(
    () => getPokemonSvgDataUrl(displayStageObj.bossSpriteId),
    [displayStageObj.bossSpriteId]
  );
  const stageLocked = displayStageObj.stageNumber > account.highestUnlockedStage;

  return (
    <section className="space-y-4">
      {/* Compact Header & Slide Navigation Controls */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            Island {focusedIsland} dari 10 · 30 Stages
          </h2>
          <p className="text-xs text-slate-600">
            Geser pulau ke kiri atau kanan · Cleared {account.clearedStages.length}/30
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => slideToIsland(focusedIsland - 1)}
            disabled={focusedIsland <= 1}
            aria-label="Pulau sebelumnya"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-sky-50 disabled:opacity-35"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => slideToIsland(focusedIsland + 1)}
            disabled={focusedIsland >= 10}
            aria-label="Pulau berikutnya"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sky-200 bg-white text-slate-700 shadow-xs transition-colors hover:bg-sky-50 disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Single-Island Viewport: Other islands are hidden off-screen until slid */}
      <div className="w-full overflow-hidden rounded-3xl border border-sky-200/90 bg-white shadow-sm">
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex w-full overflow-x-auto snap-x snap-mandatory overscroll-x-contain no-scrollbar"
        >
          {ISLANDS.map((island) => {
            const islandStages: StageDef[] = island.stageNumbers.map((num) => getStageByNumber(num));
            const islandUnlocked = island.stageNumbers[0] <= account.highestUnlockedStage;
            const clearedCount = island.stageNumbers.filter((n) => account.clearedStages.includes(n)).length;

            return (
              <div
                key={island.islandNumber}
                data-island-card={island.islandNumber}
                className="w-full shrink-0 snap-center snap-always relative overflow-hidden bg-gradient-to-b from-sky-200/75 via-sky-50/90 to-white p-4 sm:p-6"
              >
                {/* Bright Sunlit Sky & Soft Clouds */}
                <div
                  className="pointer-events-none absolute -top-12 right-8 h-36 w-36 rounded-full blur-2xl opacity-45"
                  style={{ backgroundColor: island.primaryColor }}
                />
                <div className="pointer-events-none absolute top-10 left-6 h-8 w-24 rounded-full bg-white/70 blur-[2px]" />
                <div className="pointer-events-none absolute top-14 right-10 h-7 w-20 rounded-full bg-white/65 blur-[2px]" />

                {/* Island Header */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-600">
                      <span className="font-bold text-sky-800">ISLAND {island.islandNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>Stages {island.stageNumbers[0]}–{island.stageNumbers[2]}</span>
                    </div>
                    <h3 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-slate-900">
                      {island.name}
                    </h3>
                    <p className="text-xs text-slate-600">{island.subtitle}</p>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold ${
                      !islandUnlocked
                        ? 'border-slate-300 bg-white/80 text-slate-500'
                        : clearedCount === 3
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                          : 'border-sky-300 bg-white/90 text-sky-700'
                    }`}
                  >
                    {!islandUnlocked ? 'LOCKED' : clearedCount === 3 ? 'CONQUERED' : `${clearedCount}/3 CLEAR`}
                  </span>
                </div>

                {/* Illustrated Floating Island + Boss Perched On Top */}
                <div className="relative z-10 mt-2 flex flex-col items-center">
                  <div className="relative z-20 -mb-11 flex flex-col items-center">
                    <div
                      className="pointer-events-none absolute top-3 h-20 w-20 rounded-full blur-xl opacity-40"
                      style={{ backgroundColor: island.secondaryColor }}
                    />
                    <img
                      src={bossSvgUrls[island.bossSpriteId]}
                      alt={island.bossName}
                      draggable={false}
                      className={`relative h-28 w-28 sm:h-32 sm:w-32 object-contain select-none drop-shadow-[0_10px_14px_rgba(15,23,42,0.32)] poke-idle ${
                        !islandUnlocked ? 'grayscale opacity-75' : ''
                      }`}
                    />
                    <div className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white/95 px-3 py-0.5 text-[11px] font-bold text-rose-700 shadow-xs">
                      <Skull className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                      <span className="truncate max-w-[180px]">{island.bossName}</span>
                    </div>
                  </div>

                  <div className="relative z-10 w-full max-w-[300px] sm:max-w-[330px]">
                    <IslandBiomeArtwork island={island} isLocked={!islandUnlocked} />
                  </div>
                </div>

                {/* 3 Interactive Level Stepping-Stone Buttons on This Island */}
                <div className="relative z-20 mx-auto mt-2 grid max-w-md grid-cols-3 gap-2.5">
                  {islandStages.map((st) => {
                    const isUnlocked = st.stageNumber <= account.highestUnlockedStage;
                    const isCleared = account.clearedStages.includes(st.stageNumber);
                    const isSelected = st.stageNumber === selectedStage;
                    const isIslandBossStage = st.islandLevelIndex === 3;

                    return (
                      <button
                        key={st.stageNumber}
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => onSelectStage(st.stageNumber)}
                        className={`min-h-[54px] flex flex-col items-center justify-center rounded-2xl border px-2 py-2 text-center transition-all ${
                          !isUnlocked
                            ? 'border-slate-200 bg-slate-100/85 text-slate-400 cursor-not-allowed'
                            : isSelected
                              ? 'border-amber-500 bg-amber-400 text-slate-950 shadow-md scale-[1.03]'
                              : isCleared
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:border-emerald-400'
                                : 'border-sky-200 bg-white text-slate-800 shadow-xs hover:border-amber-400'
                        }`}
                      >
                        <div className="flex items-center gap-1 font-mono text-xs sm:text-sm font-extrabold">
                          <span>Lv.{st.stageNumber}</span>
                          {!isUnlocked ? (
                            <Lock className="h-3.5 w-3.5 text-slate-400" />
                          ) : isCleared ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : isIslandBossStage ? (
                            <Skull className="h-3.5 w-3.5 text-rose-600" />
                          ) : null}
                        </div>
                        <div className="mt-0.5 text-[10px] font-medium leading-tight opacity-85 truncate w-full">
                          {isIslandBossStage ? 'Boss Overlord' : `Zone ${island.islandNumber}-${st.islandLevelIndex}`}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 text-center text-[11px] font-medium text-slate-500">
                  ← Geser untuk pulau lain ({island.islandNumber}/10) →
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Level Detail & Launch Panel */}
      <div className="rounded-2xl border border-sky-200/80 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70">
              <img
                src={stageBossSvg}
                alt={displayStageObj.bossName}
                className="relative z-10 h-14 w-14 sm:h-16 sm:w-16 object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-slate-500">
                <span className="font-mono font-bold text-amber-600">Stage {displayStageObj.stageNumber}/30</span>
                <span aria-hidden="true">·</span>
                <span>{displayStageObj.islandName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-semibold text-emerald-700">{displayStageObj.pointMultiplier}x Points</span>
              </div>
              <h3 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
                {displayStageObj.name}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                  <Swords className="h-3.5 w-3.5 shrink-0" />
                  Boss: {displayStageObj.bossName} ({displayStageObj.bossTitle})
                </span>
                <span className="font-mono font-semibold text-amber-600">
                  +{displayStageObj.bossRewardPoints.toLocaleString()} Pts Bounty
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-600 truncate">
                Minions: {displayStageObj.minionThemeLabel} · Max {displayStageObj.maxEnemies} Musuh ·{' '}
                {displayStageObj.bossSkills.length} Boss Skills
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <span>
                {stageLocked
                  ? 'Selesaikan stage sebelumnya dahulu'
                  : displayStageObj.recommendedPower > totalEquipmentLevels
                    ? `Saran: Armory Lv.${displayStageObj.recommendedPower}+`
                    : 'Siap Bertempur!'}
              </span>
            </div>
            <button
              type="button"
              disabled={stageLocked}
              onClick={onStartRun}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-xs transition-colors hover:bg-amber-400 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              {stageLocked ? `Stage ${displayStageObj.stageNumber} Terkunci` : `Mulai Stage ${displayStageObj.stageNumber}`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
