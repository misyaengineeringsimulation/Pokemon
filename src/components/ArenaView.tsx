import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, LogOut, Pause, Play, RotateCcw, Shield, Skull, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react';
import { DEFAULT_POKEMON_STAT_UPGRADES } from '../data/pokemonUpgrades';
import { SurvivorEngine } from '../engine/survivorEngine';
import {
  EquipmentLevels,
  HudSnapshot,
  LevelUpChoice,
  LoadoutSlotState,
  PokemonStatUpgrades,
  RunSummary,
} from '../types/game';
import { soundEngine } from '../utils/audio';
import { ItemIcon, PokemonSprite } from './PokemonSprite';

interface ArenaViewProps {
  pokemonId: string;
  stageNumber: number;
  equipment: EquipmentLevels;
  pokemonUpgrades?: PokemonStatUpgrades;
  soundMuted: boolean;
  onToggleMute: () => void;
  onCompleteRun: (summary: RunSummary) => void;
  onStageChange?: (nextStage: number) => void;
  onExitToHub: () => void;
}

export const ArenaView: React.FC<ArenaViewProps> = ({
  pokemonId,
  stageNumber,
  equipment,
  pokemonUpgrades = DEFAULT_POKEMON_STAT_UPGRADES,
  soundMuted,
  onToggleMute,
  onCompleteRun,
  onStageChange,
  onExitToHub,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SurvivorEngine | null>(null);
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);

  const [activeStage, setActiveStage] = useState<number>(stageNumber);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [levelChoices, setLevelChoices] = useState<LevelUpChoice[] | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [runSeed, setRunSeed] = useState(0);
  const [slotsExpanded, setSlotsExpanded] = useState(true);
  const [touchPad, setTouchPad] = useState<{
    ox: number;
    oy: number;
    kx: number;
    ky: number;
  } | null>(null);
  const modalOpenRef = useRef(false);

  useEffect(() => {
    modalOpenRef.current = Boolean(levelChoices || summary);
  }, [levelChoices, summary]);

  useEffect(() => {
    setSummary(null);
    setLevelChoices(null);
    setIsPaused(false);

    const engine = new SurvivorEngine(
      pokemonId,
      activeStage,
      equipment,
      (choices) => {
        setLevelChoices(choices);
      },
      (runSummary) => {
        onCompleteRun(runSummary);
        setSummary({ ...runSummary });
      },
      pokemonUpgrades
    );
    engineRef.current = engine;
    setHud(engine.getHudSnapshot());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (!modalOpenRef.current) {
          setIsPaused((prev) => {
            const next = !prev;
            engine.paused = next;
            return next;
          });
        }
        return;
      }
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'ShiftLeft') {
        e.preventDefault();
        if (!modalOpenRef.current && !engine.paused) {
          if (engine.triggerSpecialAttack()) {
            setHud(engine.getHudSnapshot());
          }
        }
        return;
      }
      engine.setKey(e.code, true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      engine.setKey(e.code, false);
    };
    const handleBlur = () => engine.clearKeys();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    let rafId = 0;
    let lastTime = performance.now();
    let hudTimer = 0;

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const targetW = Math.max(320, Math.floor(rect.width));
        const targetH = Math.max(320, Math.floor(rect.height));
        if (canvas.width !== Math.floor(targetW * dpr) || canvas.height !== Math.floor(targetH * dpr)) {
          canvas.width = Math.floor(targetW * dpr);
          canvas.height = Math.floor(targetH * dpr);
        }

        engine.update(dt);

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          engine.render(ctx, targetW, targetH);
          ctx.restore();
        }
      }

      hudTimer += dt;
      if (hudTimer >= 0.08) {
        hudTimer = 0;
        setHud(engine.getHudSnapshot());
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pokemonId, activeStage, runSeed]);

  const handleContinueNextStage = () => {
    if (!summary || !summary.victory || summary.stageNumber >= 30) return;
    soundEngine.playUiClick();
    const nextStage = summary.stageNumber + 1;
    onStageChange?.(nextStage);
    setActiveStage(nextStage);
  };

  const handleRestartStage = () => {
    soundEngine.playUiClick();
    setRunSeed((s) => s + 1);
  };

  const handleTogglePause = () => {
    if (!engineRef.current || levelChoices || summary) return;
    setIsPaused((prev) => {
      const next = !prev;
      engineRef.current!.paused = next;
      return next;
    });
  };

  const handleSelectChoice = (choice: LevelUpChoice) => {
    if (!engineRef.current) return;
    setLevelChoices(null);
    engineRef.current.applyUpgradeChoice(choice);
    setHud(engineRef.current.getHudSnapshot());
  };

  const handleTriggerSpecial = () => {
    if (!engineRef.current || levelChoices || summary || isPaused) return;
    if (engineRef.current.triggerSpecialAttack()) {
      setHud(engineRef.current.getHudSnapshot());
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerOriginRef.current = { x: e.clientX, y: e.clientY };
    setTouchPad({ ox: e.clientX, oy: e.clientY, kx: e.clientX, ky: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerOriginRef.current || !engineRef.current) return;
    const dx = e.clientX - pointerOriginRef.current.x;
    const dy = e.clientY - pointerOriginRef.current.y;
    engineRef.current.setPointerVector(true, dx, dy);
    const maxR = 32;
    const d = Math.hypot(dx, dy);
    const scale = d > maxR ? maxR / d : 1;
    setTouchPad({
      ox: pointerOriginRef.current.x,
      oy: pointerOriginRef.current.y,
      kx: pointerOriginRef.current.x + dx * scale,
      ky: pointerOriginRef.current.y + dy * scale,
    });
  };

  const handlePointerUp = () => {
    pointerOriginRef.current = null;
    setTouchPad(null);
    engineRef.current?.setPointerVector(false, 0, 0);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden overscroll-none bg-[#0B1120] select-none">
      {/* Fullscreen Arena Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="h-full w-full touch-none block cursor-crosshair"
      />

      {/* Virtual Touch Joystick Indicator (visible while dragging) */}
      {touchPad && !levelChoices && !summary && !isPaused && (
        <div className="pointer-events-none fixed inset-0 z-10">
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-white/5"
            style={{ left: touchPad.ox, top: touchPad.oy, width: 76, height: 76 }}
          />
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/65 shadow-md"
            style={{ left: touchPad.kx, top: touchPad.ky, width: 28, height: 28 }}
          />
        </div>
      )}

      {/* Top Slim HUD (Mobile-first single band) */}
      {hud && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1.5 px-2 pt-[max(0.45rem,env(safe-area-inset-top))] sm:gap-2 sm:p-4">
          {/* XP Progress Strip */}
          <div className="h-1 sm:h-1.5 w-full overflow-hidden rounded-full bg-slate-900/90 border border-slate-700/50">
            <div
              className="h-full bg-sky-400 transition-all duration-150"
              style={{ width: `${Math.min(100, (hud.xp / hud.xpToNext) * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-1.5 sm:gap-3">
            {/* Left: Player Vitality + Level */}
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-3 rounded-lg border border-slate-700/80 bg-slate-950/80 px-2 py-1 sm:px-3 sm:py-2 backdrop-blur-xs">
              <div className="sm:hidden shrink-0">
                <PokemonSprite pokemonId={pokemonId} size={24} />
              </div>
              <div className="hidden sm:block shrink-0">
                <PokemonSprite pokemonId={pokemonId} size={36} />
              </div>
              <div className="w-[84px] sm:min-w-[165px] space-y-0.5 sm:space-y-1">
                <div className="flex items-center justify-between text-[10px] sm:text-xs font-semibold leading-none">
                  <span className="text-slate-200">Lv.{hud.playerLevel}</span>
                  <span className="font-mono text-emerald-400 tabular-nums">
                    {hud.hp}/{hud.maxHp}
                  </span>
                </div>
                <div className="h-1.5 sm:h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-100"
                    style={{ width: `${Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100))}%` }}
                  />
                </div>
                {hud.maxShield > 0 && (
                  <div className="flex items-center gap-1">
                    <div className="h-1 sm:h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-sky-400 transition-all duration-100"
                        style={{ width: `${Math.max(0, Math.min(100, (hud.shield / hud.maxShield) * 100))}%` }}
                      />
                    </div>
                    <span className="font-mono text-[9px] sm:text-[11px] text-sky-300 tabular-nums leading-none">
                      {hud.shield}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Center: Compact Stage Timer (Boss bar renders below on mobile, inline on sm+) */}
            <div className="flex flex-col items-center gap-1 min-w-0">
              {hud.bossActive ? (
                <div className="hidden sm:block w-[360px] rounded-lg border border-rose-500/50 bg-slate-950/90 px-3.5 py-2 backdrop-blur-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-display font-bold text-rose-300 truncate">
                      {hud.bossName} {hud.bossEnraged ? '· ENRAGED' : ''}
                    </span>
                    <span className="font-mono text-rose-200 tabular-nums">
                      {hud.bossHp.toLocaleString()} / {hud.bossMaxHp.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-rose-500 transition-all duration-100"
                      style={{ width: `${Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100))}%` }}
                    />
                  </div>
                  {hud.bossMaxShield > 0 && hud.bossShield > 0 && (
                    <div className="mt-1 flex items-center gap-1.5">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full bg-fuchsia-400 transition-all duration-100"
                          style={{ width: `${Math.max(0, Math.min(100, (hud.bossShield / hud.bossMaxShield) * 100))}%` }}
                        />
                      </div>
                      <span className="font-mono text-[10px] font-bold text-fuchsia-300 tabular-nums">
                        SHIELD {hud.bossShield.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {hud.bossActiveSkillText && (
                    <div className={`mt-1 text-center text-[11px] font-semibold ${hud.bossStaggered ? 'text-yellow-300 animate-pulse' : 'text-amber-300'}`}>
                      {hud.bossStaggered ? hud.bossActiveSkillText : `Skill: ${hud.bossActiveSkillText}`}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2 py-1 sm:px-4 sm:py-2 text-center backdrop-blur-xs">
                  <div className="hidden sm:block text-xs text-slate-400">
                    Stage {hud.stageNumber} · {hud.stageName}
                  </div>
                  <div className="font-mono text-[11px] sm:text-sm font-bold text-slate-100 tabular-nums whitespace-nowrap">
                    <span className="sm:hidden text-amber-300">S{hud.stageNumber} · </span>
                    {formatTimer(hud.elapsedSeconds)}
                    <span className="text-slate-400">/{formatTimer(hud.waveDuration)}</span>
                  </div>
                </div>
              )}
              {hud.bossActive && (
                <div className="sm:hidden rounded-md border border-rose-500/50 bg-rose-950/80 px-2 py-1 text-[10px] font-bold text-rose-200 whitespace-nowrap">
                  BOSS · S{hud.stageNumber}
                </div>
              )}
              {!hud.bossActive && hud.hordeWaveActive && (
                <div className="rounded-md border border-amber-400/70 bg-amber-950/85 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-amber-300 whitespace-nowrap animate-pulse">
                  WAVE {hud.hordeWaveNumber}/{hud.hordeTotalWaves} · SERBUAN!
                </div>
              )}
            </div>

            {/* Right: Points, Kills & Controls */}
            <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 rounded-lg border border-slate-700/80 bg-slate-950/80 px-2 py-1 sm:px-3 sm:py-2 backdrop-blur-xs shrink-0">
              <div className="text-right pr-1.5 sm:pr-2 border-r border-slate-800">
                <div className="font-mono text-[11px] sm:text-sm font-bold text-amber-400 tabular-nums leading-tight">
                  {hud.runPoints.toLocaleString()}
                  <span className="hidden sm:inline"> Pts</span>
                </div>
                <div className="font-mono text-[9px] sm:text-[11px] text-slate-400 tabular-nums leading-tight">
                  {hud.kills} <span className="hidden sm:inline">Defeated</span>
                </div>
              </div>
              <button
                onClick={onToggleMute}
                aria-label={soundMuted ? 'Unmute audio' : 'Mute audio'}
                className="rounded-md p-1.5 sm:p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                {soundMuted ? <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
              </button>
              <button
                onClick={handleTogglePause}
                aria-label="Pause game"
                className="rounded-md p-1.5 sm:p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                {isPaused ? <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
              </button>
            </div>
          </div>

          {/* Slim Mobile Boss Bar & Warning */}
          {hud.bossActive && (
            <div className="sm:hidden mx-auto w-full max-w-[330px] rounded-lg border border-rose-500/50 bg-slate-950/85 px-2.5 py-1 backdrop-blur-xs">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-display font-bold text-rose-300 truncate">
                  {hud.bossName} {hud.bossEnraged ? '· ENRAGED' : ''}
                </span>
                <span className="font-mono text-rose-200 tabular-nums ml-2 shrink-0">
                  {hud.bossHp.toLocaleString()}/{hud.bossMaxHp.toLocaleString()}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-rose-500 transition-all duration-100"
                  style={{ width: `${Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100))}%` }}
                />
              </div>
              {hud.bossMaxShield > 0 && hud.bossShield > 0 && (
                <div className="mt-0.5 flex items-center gap-1">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-fuchsia-400 transition-all duration-100"
                      style={{ width: `${Math.max(0, Math.min(100, (hud.bossShield / hud.bossMaxShield) * 100))}%` }}
                    />
                  </div>
                  <span className="font-mono text-[9px] font-bold text-fuchsia-300 tabular-nums">
                    {hud.bossShield.toLocaleString()}
                  </span>
                </div>
              )}
              {hud.bossActiveSkillText && (
                <div className={`mt-0.5 text-center text-[10px] font-semibold truncate ${hud.bossStaggered ? 'text-yellow-300' : 'text-amber-300'}`}>
                  {hud.bossActiveSkillText}
                </div>
              )}
            </div>
          )}

          {hud.waveAlertText && (
            <div className="mx-auto rounded-md border border-amber-400 bg-amber-950/90 px-3 py-1 text-[11px] sm:text-xs font-bold text-amber-200 text-center shadow-lg">
              {hud.waveAlertText}
            </div>
          )}

          {hud.bossWarningText && (
            <div className="mx-auto rounded-md border border-rose-500 bg-rose-950/90 px-3 py-1 text-[11px] sm:text-xs font-bold text-rose-200 text-center">
              {hud.bossWarningText}
            </div>
          )}
        </div>
      )}

      {/* Manual Special Attack Trigger Button (10s Cooldown, Android thumb zone & Space/E shortcut) */}
      {hud && !levelChoices && !summary && !isPaused && (
        <div className="fixed right-3 bottom-[max(4.6rem,calc(env(safe-area-inset-bottom)+4.1rem))] sm:bottom-24 sm:right-6 z-30 flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={handleTriggerSpecial}
            disabled={hud.specialCooldown > 0}
            title={`${hud.specialName} (Space / E)`}
            className={`group relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-2 shadow-xl transition-transform active:scale-95 backdrop-blur-sm ${
              hud.specialCooldown <= 0
                ? 'border-amber-300 bg-slate-950/90 cursor-pointer hover:scale-105'
                : 'border-slate-700/80 bg-slate-950/80 cursor-not-allowed opacity-85'
            }`}
            style={{
              boxShadow:
                hud.specialCooldown <= 0
                  ? `0 0 22px ${hud.specialColor}66`
                  : undefined,
            }}
          >
            {/* Radial Cooldown Ring */}
            <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="4" />
              <circle
                cx="32"
                cy="32"
                r="27"
                fill="none"
                stroke={hud.specialCooldown <= 0 ? hud.specialColor : '#94A3B8'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 27}
                strokeDashoffset={
                  2 *
                  Math.PI *
                  27 *
                  Math.max(0, Math.min(1, hud.specialCooldown / Math.max(1, hud.specialMaxCooldown)))
                }
              />
            </svg>

            <div className="relative z-10 flex flex-col items-center justify-center text-center">
              <Zap
                className={`h-5 w-5 sm:h-6 sm:w-6 ${hud.specialCooldown <= 0 ? 'animate-pulse' : ''}`}
                style={{ color: hud.specialCooldown <= 0 ? hud.specialColor : '#64748B' }}
              />
              <span
                className={`mt-0.5 font-mono text-[9px] sm:text-[10px] font-bold leading-none ${
                  hud.specialCooldown <= 0 ? 'text-amber-300' : 'text-slate-300'
                }`}
              >
                {hud.specialCooldown <= 0 ? 'SPECIAL' : `${hud.specialCooldown.toFixed(1)}s`}
              </span>
            </div>
          </button>
          <span className="max-w-[96px] sm:max-w-[130px] truncate rounded-md bg-slate-950/85 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-semibold text-slate-200 border border-slate-800/90">
            {hud.specialName}
          </span>
        </div>
      )}

      {/* Bottom 11-Slot Loadout HUD (1 Sig + 5 Weapons + 5 Defensives, Swipeable & Collapsible on Android) */}
      {hud && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-1 px-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] sm:p-3">
          {slotsExpanded ? (
            <div className="pointer-events-auto flex max-w-full min-w-0 items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/85 px-2 py-1.5 sm:px-3 sm:py-2 backdrop-blur-xs">
              <div className="flex min-w-0 flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto overscroll-x-contain no-scrollbar">
                {/* Slot 1: Signature Weapon */}
                <LoadoutSlotCard slot={hud.signatureSlot} label="SIG" />
                <div className="h-7 w-px shrink-0 bg-slate-800" />
                {/* Slots 2-6: 5 Shared Weapons */}
                {[0, 1, 2, 3, 4].map((idx) => (
                  <LoadoutSlotCard key={`w_${idx}`} slot={hud.weaponSlots[idx] ?? null} label={`W${idx + 1}`} />
                ))}
                <div className="h-7 w-px shrink-0 bg-slate-800" />
                {/* Slots 7-11: 5 Shield/Defensives */}
                {[0, 1, 2, 3, 4].map((idx) => (
                  <LoadoutSlotCard key={`s_${idx}`} slot={hud.shieldSlots[idx] ?? null} label={`S${idx + 1}`} />
                ))}
              </div>
              <button
                onClick={() => setSlotsExpanded(false)}
                aria-label="Sembunyikan slot"
                className="sm:hidden shrink-0 rounded-md p-1 text-slate-400 hover:text-white"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setSlotsExpanded(true)}
              className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-950/85 px-3 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs"
            >
              <ChevronUp className="h-3.5 w-3.5 text-amber-400" />
              Loadout ({1 + hud.weaponSlots.length + hud.shieldSlots.length}/11)
            </button>
          )}
          <div className="hidden sm:block text-[11px] text-slate-400">
            WASD / Arrow / Drag to Move · Space / E: Special Attack · Max 5 Weapons + 5 Defensives
          </div>
        </div>
      )}

      {/* Level-Up Draft Modal (Compact & Scrollable on Android, Grid on Desktop) */}
      {levelChoices && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/65 p-2 sm:p-4 backdrop-blur-xs">
          <div className="flex max-h-[80dvh] sm:max-h-[88dvh] w-full max-w-md md:max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0F172A]/95 p-3.5 sm:p-6 shadow-2xl">
            <div className="shrink-0 flex items-center justify-between sm:block sm:text-center">
              <div>
                <div className="text-[11px] sm:text-xs font-semibold text-amber-400">Level Up</div>
                <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-tight">
                  Pilih Senjata / Skill
                </h2>
              </div>
              <span className="text-[11px] text-slate-400 sm:hidden">Geser & Tap</span>
            </div>

            <div className="mt-3 sm:mt-5 flex-1 overflow-y-auto overscroll-contain touch-pan-y pr-0.5 grid gap-2.5 sm:gap-4 md:grid-cols-3">
              {levelChoices.map((ch) => {
                const activeColor = ch.isMegaEvolution ? ch.megaColor : ch.color;
                return (
                  <button
                    key={ch.id}
                    onClick={() => handleSelectChoice(ch)}
                    className={`group flex flex-row md:flex-col items-center justify-between gap-3 md:gap-0 rounded-xl sm:rounded-2xl border p-2.5 sm:p-4 md:p-5 text-left md:text-center transition-all duration-150 md:hover:-translate-y-1 ${
                      ch.isMegaEvolution
                        ? 'border-amber-400 bg-gradient-to-r md:bg-gradient-to-b from-amber-500/20 via-amber-500/5 to-slate-950 hover:border-amber-300'
                        : 'border-slate-700/90 bg-gradient-to-r md:bg-gradient-to-b from-slate-800/70 to-slate-950 hover:border-slate-500'
                    }`}
                  >
                    {/* Visual Logo / Emblem */}
                    <div className="relative md:order-2 md:my-3 flex h-16 w-16 sm:h-20 sm:w-20 md:h-28 md:w-28 shrink-0 items-center justify-center rounded-xl md:rounded-2xl border border-slate-700/70 bg-slate-950/90 shadow-inner">
                      <div
                        className="pointer-events-none absolute inset-1.5 rounded-full blur-lg opacity-35 transition-opacity group-hover:opacity-65"
                        style={{ backgroundColor: activeColor }}
                      />
                      <div className="relative z-10 md:hidden">
                        <ItemIcon
                          id={ch.id}
                          size={48}
                          color={activeColor}
                          isMega={ch.isMegaEvolution}
                        />
                      </div>
                      <div className="relative z-10 hidden md:block transition-transform duration-150 group-hover:scale-110">
                        <ItemIcon
                          id={ch.id}
                          size={88}
                          color={activeColor}
                          isMega={ch.isMegaEvolution}
                        />
                      </div>
                    </div>

                    {/* Text & Rank Block */}
                    <div className="min-w-0 flex-1 md:order-1 md:w-full">
                      <div className="flex w-full items-center justify-between gap-2 text-[10px] sm:text-[11px] font-medium">
                        <span className="text-slate-400">
                          {ch.kind === 'signature'
                            ? 'Signature'
                            : ch.kind === 'weapon'
                              ? 'Weapon'
                              : 'Shield'}
                        </span>
                        <span
                          className={`font-mono font-bold ${
                            ch.isMegaEvolution ? 'text-amber-300' : 'text-sky-300'
                          }`}
                        >
                          {ch.isMegaEvolution
                            ? 'Lv.6 MEGA'
                            : ch.currentLevel === 0
                              ? 'NEW · Lv.1'
                              : `Lv.${ch.currentLevel} → ${ch.nextLevel}`}
                        </span>
                      </div>

                      <h3 className="mt-1 md:hidden font-display text-sm font-bold text-white leading-tight truncate">
                        {ch.isMegaEvolution ? ch.megaName : ch.name}
                      </h3>
                      <p className="mt-0.5 md:hidden text-[11px] leading-snug text-slate-400 line-clamp-2">
                        {ch.description}
                      </p>

                      {/* Mobile compact level pips */}
                      <div className="mt-1.5 flex md:hidden items-center gap-1">
                        {[1, 2, 3, 4, 5, 6].map((pip) => {
                          const filled = pip <= ch.nextLevel;
                          const isNextPip = pip === ch.nextLevel;
                          return (
                            <span
                              key={pip}
                              className={`h-1 w-3 rounded-full ${
                                pip === 6 && filled
                                  ? 'bg-amber-400'
                                  : isNextPip
                                    ? 'bg-sky-400'
                                    : filled
                                      ? 'bg-slate-300'
                                      : 'bg-slate-800'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Desktop-only Pips + Title + Footer */}
                    <div className="hidden md:flex md:order-3 mb-2.5 items-center gap-1.5">
                      {[1, 2, 3, 4, 5, 6].map((pip) => {
                        const filled = pip <= ch.nextLevel;
                        const isNextPip = pip === ch.nextLevel;
                        return (
                          <span
                            key={pip}
                            className={`h-1.5 w-3.5 rounded-full transition-colors ${
                              pip === 6 && filled
                                ? 'bg-amber-400'
                                : isNextPip
                                  ? 'bg-sky-400'
                                  : filled
                                    ? 'bg-slate-300'
                                    : 'bg-slate-800'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <div className="hidden md:block md:order-4 w-full space-y-1">
                      <h3 className="font-display text-base font-bold text-white leading-tight">
                        {ch.isMegaEvolution ? ch.megaName : ch.name}
                      </h3>
                      <p className="text-[11px] leading-snug text-slate-400 line-clamp-2">
                        {ch.description}
                      </p>
                    </div>

                    <div
                      className={`hidden md:flex md:order-5 mt-3 w-full rounded-lg py-2 text-xs font-bold transition-colors items-center justify-center gap-1.5 ${
                        ch.isMegaEvolution
                          ? 'bg-amber-400 text-slate-950 group-hover:bg-amber-300'
                          : 'bg-slate-800 text-amber-300 group-hover:bg-amber-500 group-hover:text-slate-950'
                      }`}
                    >
                      {ch.isMegaEvolution && <Sparkles className="h-3.5 w-3.5" />}
                      {ch.isMegaEvolution ? 'Evolve Mega' : 'Select'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {isPaused && !levelChoices && !summary && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-[#111827] p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold text-white">Run Paused</h2>
            <p className="mt-1 text-xs text-slate-400">
              End the run early at any time to bank your collected Points and save locally.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                onClick={handleTogglePause}
                className="w-full rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400"
              >
                Resume Stage
              </button>
              <button
                onClick={() => {
                  setIsPaused(false);
                  engineRef.current?.finishRun(false);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-700"
              >
                <LogOut className="h-4 w-4" />
                Bank Points & End Run
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage Clear / Run Summary Modal (Scrollable on Android) */}
      {summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-xs">
          <div className="max-h-[88dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-xl border border-slate-700 bg-[#111827] p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl ${
                  summary.victory ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {summary.victory ? <Shield className="h-5 w-5 sm:h-6 sm:w-6" /> : <Skull className="h-5 w-5 sm:h-6 sm:w-6" />}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-400 truncate">
                  Stage {summary.stageNumber} · {summary.stageName}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {summary.victory ? 'Stage Cleared' : 'Run Ended'}
                </h2>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3 sm:p-4 text-xs">
              <div>
                <div className="text-slate-400">Partner Pokémon</div>
                <div className="mt-0.5 font-semibold text-slate-100">{summary.pokemonName}</div>
              </div>
              <div>
                <div className="text-slate-400">Survival Time</div>
                <div className="mt-0.5 font-mono font-semibold text-slate-100 tabular-nums">
                  {formatTimer(summary.durationSeconds)}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Enemies Defeated</div>
                <div className="mt-0.5 font-mono font-semibold text-slate-100 tabular-nums">
                  {summary.kills.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Level Reached</div>
                <div className="mt-0.5 font-mono font-semibold text-slate-100 tabular-nums">
                  Lv.{summary.playerLevelReached}
                </div>
              </div>
            </div>

            <div className="mt-3 sm:mt-4 space-y-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 sm:p-4 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Run Points & Crystals</span>
                <span className="font-mono tabular-nums">+{summary.basePointsEarned.toLocaleString()}</span>
              </div>
              {summary.bossBonusPoints > 0 && (
                <div className="flex justify-between text-emerald-300">
                  <span>Stage Boss Bounty</span>
                  <span className="font-mono tabular-nums">+{summary.bossBonusPoints.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-amber-500/20 pt-2 text-sm font-bold text-amber-300">
                <span>Total Banked</span>
                <span className="font-mono tabular-nums">+{summary.totalPointsEarned.toLocaleString()} Pts</span>
              </div>
              {summary.newStageUnlocked && (
                <div className="pt-1 text-emerald-300 font-semibold">
                  Unlocked Stage {summary.newStageUnlocked}!
                </div>
              )}
            </div>

            {summary.victory && summary.stageNumber < 30 && (
              <div className="mt-3 sm:mt-4 rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-200">
                Stage {summary.stageNumber + 1} dimulai ulang dari <strong>Lv.1</strong> dengan senjata & status dasar baru (tanpa penggabungan kekuatan dari stage sebelumnya).
              </div>
            )}

            {summary.victory && summary.stageNumber === 30 && (
              <div className="mt-3 rounded-lg border border-amber-400/40 bg-amber-500/15 p-3 text-center text-xs font-semibold text-amber-200">
                Selamat! Semua 10 Island & 30 Stage (1–30) telah berhasil diselesaikan!
              </div>
            )}

            <p className="mt-3 text-center text-[11px] sm:text-xs text-emerald-400">
              Progress tersimpan otomatis secara lokal.
            </p>

            {summary.victory && summary.stageNumber < 30 ? (
              <div className="mt-3.5 space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    onClick={handleContinueNextStage}
                    className="inline-flex flex-[1.35] items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 sm:order-2"
                  >
                    Lanjut Stage {summary.stageNumber + 1} (Lv.1)
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      soundEngine.playUiClick();
                      onExitToHub();
                    }}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-700 sm:order-1"
                  >
                    Kembali ke Home
                  </button>
                </div>
                <button
                  onClick={handleRestartStage}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Ulangi Stage {summary.stageNumber} dari Lv.1
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    onExitToHub();
                  }}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-700"
                >
                  Kembali ke Home
                </button>
                <button
                  onClick={handleRestartStage}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                >
                  <RotateCcw className="h-4 w-4" />
                  {summary.victory ? 'Main Lagi' : 'Coba Lagi'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const LoadoutSlotCard: React.FC<{ slot: LoadoutSlotState | null; label: string }> = ({ slot, label }) => {
  if (!slot) {
    return (
      <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 text-[9px] sm:text-[10px] text-slate-600">
        <span>{label}</span>
      </div>
    );
  }
  const isMega = slot.level >= 6;
  return (
    <div
      title={`${isMega ? slot.megaName : slot.name} (Lv.${slot.level})`}
      className={`flex h-10 w-11 sm:h-12 sm:w-14 shrink-0 flex-col items-center justify-between rounded-lg border px-1 py-0.5 sm:py-1 ${
        isMega
          ? 'border-amber-400/80 bg-amber-500/15'
          : 'border-slate-700 bg-slate-900/90'
      }`}
    >
      <div className="sm:hidden">
        <ItemIcon id={slot.id} size={18} color={isMega ? slot.megaColor : slot.color} isMega={isMega} />
      </div>
      <div className="hidden sm:block">
        <ItemIcon id={slot.id} size={24} color={isMega ? slot.megaColor : slot.color} isMega={isMega} />
      </div>
      <span className={`font-mono text-[9px] sm:text-[10px] font-bold leading-none ${isMega ? 'text-amber-300' : 'text-slate-300'}`}>
        {isMega ? 'MEGA' : `Lv.${slot.level}`}
      </span>
    </div>
  );
};
