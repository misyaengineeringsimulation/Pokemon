import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Heart,
  Play,
  Save,
  Shield,
  Sparkles,
  Sword,
  Swords,
  TrendingUp,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { getPokemonById, POKEMON_ROSTER } from '../data/pokemonRoster';
import {
  computeEffectivePokemonStats,
  getPokemonStatUpgradeCost,
  getPokemonStatUpgradesFor,
  POKEMON_STAT_TRAINING_DEFS,
} from '../data/pokemonUpgrades';
import { getStageByNumber } from '../data/stages';
import {
  getEquipmentCost,
  PERMANENT_EQUIPMENT,
  SHARED_WEAPONS,
  SHIELD_EFFECT_DETAILS,
  SHIELD_ITEMS,
  WEAPON_EFFECT_DETAILS,
} from '../data/weaponsAndGear';
import { AccountProfile, EquipmentId, PokemonStatKey, SharedWeaponDef, ShieldItemDef } from '../types/game';
import { soundEngine } from '../utils/audio';
import { formatRelativeTimestamp } from '../utils/storage';
import { IslandMapSelector } from './IslandMapSelector';
import { ItemIcon, PokemonSprite } from './PokemonSprite';

type HubTab = 'stages' | 'profile' | 'roster' | 'armory' | 'career';
type RosterFilter = 'all' | 'unlocked' | 'tier01' | 'tier2' | 'tier3' | 'tier4';

interface HubViewProps {
  account: AccountProfile;
  selectedStage: number;
  soundMuted: boolean;
  savedNotice: string | null;
  onSelectStage: (stageNumber: number) => void;
  onStartRun: () => void;
  onSelectPokemon: (pokemonId: string) => void;
  onUnlockPokemon: (pokemonId: string, cost: number) => void;
  onUpgradeEquipment: (eqId: EquipmentId) => void;
  onUpgradePokemonStat: (pokemonId: string, statKey: PokemonStatKey) => void;
  onOpenAccountModal: () => void;
  onManualSave: () => void;
  onToggleMute: () => void;
}

export const HubView: React.FC<HubViewProps> = ({
  account,
  selectedStage,
  soundMuted,
  savedNotice,
  onSelectStage,
  onStartRun,
  onSelectPokemon,
  onUnlockPokemon,
  onUpgradeEquipment,
  onUpgradePokemonStat,
  onOpenAccountModal,
  onManualSave,
  onToggleMute,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('stages');
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');
  const [inspectedPokemonId, setInspectedPokemonId] = useState<string>(account.selectedPokemonId);
  const [selectedPoolItem, setSelectedPoolItem] = useState<
    | { kind: 'weapon'; item: SharedWeaponDef }
    | { kind: 'shield'; item: ShieldItemDef }
    | null
  >(null);

  useEffect(() => {
    setInspectedPokemonId(account.selectedPokemonId);
  }, [account.selectedPokemonId, account.id]);

  useEffect(() => {
    if (!selectedPoolItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPoolItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPoolItem]);

  const activePokemon = getPokemonById(account.selectedPokemonId);
  const activeUpgrades = getPokemonStatUpgradesFor(account.pokemonUpgrades, activePokemon.id);
  const inspectedPokemon = getPokemonById(
    account.unlockedPokemon.includes(inspectedPokemonId) ? inspectedPokemonId : activePokemon.id
  );
  const inspectedUpgrades = getPokemonStatUpgradesFor(account.pokemonUpgrades, inspectedPokemon.id);
  const currentStage = getStageByNumber(selectedStage);

  const effectiveStats = useMemo(
    () => computeEffectivePokemonStats(activePokemon, account.equipmentLevels, activeUpgrades),
    [activePokemon, account.equipmentLevels, activeUpgrades]
  );

  const inspectedStats = useMemo(
    () => computeEffectivePokemonStats(inspectedPokemon, account.equipmentLevels, inspectedUpgrades),
    [inspectedPokemon, account.equipmentLevels, inspectedUpgrades]
  );

  const totalEquipmentLevels =
    account.equipmentLevels.power_core +
    account.equipmentLevels.nano_vest +
    account.equipmentLevels.aegis_plating +
    account.equipmentLevels.turbo_boots +
    account.equipmentLevels.point_extractor;

  const filteredRoster = useMemo(() => {
    return POKEMON_ROSTER.filter((p) => {
      if (rosterFilter === 'unlocked') return account.unlockedPokemon.includes(p.id);
      if (rosterFilter === 'tier01') return p.tier === 0 || p.tier === 1;
      if (rosterFilter === 'tier2') return p.tier === 2;
      if (rosterFilter === 'tier3') return p.tier === 3;
      if (rosterFilter === 'tier4') return p.tier === 4;
      return true;
    });
  }, [rosterFilter, account.unlockedPokemon]);

  const navItems: ReadonlyArray<{ id: HubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'stages', label: 'Islands', icon: Compass },
    { id: 'profile', label: 'Profile', icon: TrendingUp },
    { id: 'roster', label: 'Pokémon', icon: Swords },
    { id: 'armory', label: 'Armory', icon: Shield },
    { id: 'career', label: 'Career', icon: Trophy },
  ];

  return (
    <div className="h-[100dvh] w-full overflow-y-auto overflow-x-hidden overscroll-y-contain bg-gradient-to-b from-sky-100 via-sky-50 to-amber-50 text-slate-900">
      {/* Slim Top Header (Navigation moved to bottom bar) */}
      <header className="sticky top-0 z-30 border-b border-sky-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 sm:py-3">
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
            Pokémon Survivor Arena
          </span>

          <button
            onClick={onOpenAccountModal}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-amber-400 hover:bg-amber-50/70 whitespace-nowrap shrink-0"
          >
            <User className="h-3.5 w-3.5 text-amber-600" />
            <span className="max-w-[100px] sm:max-w-[140px] truncate">{account.name}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-6 space-y-4 sm:space-y-6 pb-24 sm:pb-28">
        {/* Account Status & Active Partner Strip */}
        <section className="rounded-2xl border border-sky-200/80 bg-white/95 p-3.5 sm:p-5 shadow-xs">
          <div className="flex flex-col gap-3.5 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setInspectedPokemonId(activePokemon.id);
                  setActiveTab('profile');
                }}
                title="Lihat & Upgrade Profil Pokémon"
                className="flex h-14 w-14 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-50 to-amber-50 transition-colors hover:border-amber-400"
              >
                <div className="sm:hidden">
                  <PokemonSprite pokemonId={activePokemon.id} size={46} interactive />
                </div>
                <div className="hidden sm:block">
                  <PokemonSprite pokemonId={activePokemon.id} size={68} interactive />
                </div>
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-slate-500">
                  <span>#{String(activePokemon.dexNumber).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePokemon.type}</span>
                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                  <span className="hidden sm:inline">Sig: {activePokemon.signature.name}</span>
                  <span className="hidden md:inline" aria-hidden="true">·</span>
                  <span className="hidden md:inline font-medium text-amber-700">
                    Special ({effectiveStats.specialCooldown}s): {activePokemon.specialAttack.name}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <h1 className="mt-0.5 font-display text-lg sm:text-2xl font-bold text-slate-900 truncate">
                      {activePokemon.name}
                    </h1>
                    {activeTab !== 'profile' && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setInspectedPokemonId(activePokemon.id);
                          setActiveTab('profile');
                        }}
                        className="shrink-0 rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 hover:bg-amber-100"
                      >
                        Profile
                      </button>
                    )}
                  </div>
                  <span className="sm:hidden font-mono text-sm font-bold text-amber-600 tabular-nums shrink-0">
                    {account.points.toLocaleString()} Pts
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] sm:text-xs text-slate-600 tabular-nums">
                  <span>HP {effectiveStats.hp}</span>
                  <span aria-hidden="true">·</span>
                  <span>DEF {effectiveStats.defensePct}%</span>
                  <span aria-hidden="true">·</span>
                  <span>SHD {effectiveStats.shield}</span>
                  <span aria-hidden="true">·</span>
                  <span>ATK {effectiveStats.atk}</span>
                  <span aria-hidden="true">·</span>
                  <span>SPD {effectiveStats.speed}</span>
                </div>
              </div>
            </div>

            {/* Banked Points, Save Control & Primary Launch Action */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 lg:justify-end">
              <div className="hidden sm:block pr-4 border-r border-slate-200">
                <div className="text-xs text-slate-500">Banked Points</div>
                <div className="font-mono text-2xl font-bold text-amber-600 tabular-nums">
                  {account.points.toLocaleString()}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-emerald-600">
                  {savedNotice ?? `Saved Locally · ${formatRelativeTimestamp(account.lastSavedAt)}`}
                </div>
              </div>

              <div className="flex w-full sm:w-auto items-center gap-2">
                <button
                  onClick={onManualSave}
                  title="Save progress locally now"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
                >
                  <Save className="h-4 w-4 text-emerald-600" />
                  <span className="hidden sm:inline">Save</span>
                </button>
                <button
                  onClick={onToggleMute}
                  title={soundMuted ? 'Unmute synthesized SFX' : 'Mute synthesized SFX'}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  {soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  onClick={onStartRun}
                  className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 sm:px-5 py-2.5 text-sm font-bold text-slate-950 shadow-xs transition-colors hover:bg-amber-400 whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Start Stage {currentStage.stageNumber}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Tab 1: Single-Island Swipeable Map (Last Played Island First) */}
        {activeTab === 'stages' && (
          <IslandMapSelector
            account={account}
            selectedStage={selectedStage}
            totalEquipmentLevels={totalEquipmentLevels}
            onSelectStage={onSelectStage}
            onStartRun={onStartRun}
          />
        )}

        {/* Tab 2: Pokémon Profile & Stat Upgrades */}
        {activeTab === 'profile' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Pokémon Profile & Training</h2>
                <p className="text-xs text-slate-600">
                  Tingkatkan status HP, Attack, Defense, Speed, dan Special Mastery tiap Pokémon dengan Point.
                </p>
              </div>
              <div className="font-mono text-xs font-bold text-amber-600 tabular-nums">
                Banked: {account.points.toLocaleString()} Pts
              </div>
            </div>

            {/* Swipeable Unlocked Pokémon Switcher */}
            <div className="flex w-full min-w-0 flex-nowrap items-center gap-2 overflow-x-auto overscroll-x-contain no-scrollbar pb-1">
              {POKEMON_ROSTER.filter((p) => account.unlockedPokemon.includes(p.id)).map((p) => {
                const isInspected = p.id === inspectedPokemon.id;
                const isPartner = p.id === account.selectedPokemonId;
                const upg = getPokemonStatUpgradesFor(account.pokemonUpgrades, p.id);
                const rankSum = upg.hp + upg.atk + upg.def + upg.spd + upg.special;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setInspectedPokemonId(p.id);
                    }}
                    className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                      isInspected
                        ? 'border-amber-500 bg-amber-50 text-slate-900 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                    }`}
                  >
                    <PokemonSprite pokemonId={p.id} size={32} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold leading-tight">
                        <span>{p.name}</span>
                        {isPartner && (
                          <span className="rounded bg-amber-200/80 px-1 py-0.5 text-[9px] font-bold text-amber-900">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">Training Lv.{rankSum}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              {/* Left Hero Profile Card */}
              <div className="lg:col-span-5 rounded-2xl border border-sky-200/80 bg-white p-4 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
                <div className="flex flex-col items-center text-center">
                  <div className="relative flex h-32 w-32 sm:h-40 sm:w-40 items-center justify-center rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-50 to-amber-50 shadow-inner">
                    <div
                      className="pointer-events-none absolute inset-4 rounded-full blur-xl opacity-30"
                      style={{ backgroundColor: inspectedPokemon.color }}
                    />
                    <div className="relative z-10 sm:hidden">
                      <PokemonSprite pokemonId={inspectedPokemon.id} size={108} interactive />
                    </div>
                    <div className="relative z-10 hidden sm:block">
                      <PokemonSprite pokemonId={inspectedPokemon.id} size={136} interactive />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono">#{String(inspectedPokemon.dexNumber).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: inspectedPokemon.color }} className="font-bold">
                      {inspectedPokemon.type}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{inspectedPokemon.tier === 0 ? 'Starter' : `Tier ${inspectedPokemon.tier}`}</span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">{inspectedPokemon.name}</h3>

                  {inspectedPokemon.id !== account.selectedPokemonId ? (
                    <button
                      type="button"
                      onClick={() => onSelectPokemon(inspectedPokemon.id)}
                      className="mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
                    >
                      <Check className="h-3.5 w-3.5" /> Jadikan Partner Aktif
                    </button>
                  ) : (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                      <Check className="h-3.5 w-3.5" /> Partner Aktif di Arena
                    </div>
                  )}
                </div>

                {/* Live Total Combat Summary */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-slate-500">Effective Max HP</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-emerald-600 tabular-nums">
                      {inspectedStats.hp} <span className="text-[11px] text-slate-400">(Base {inspectedPokemon.baseHp})</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-slate-500">Attack Power</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-amber-600 tabular-nums">
                      {inspectedStats.atk} <span className="text-[11px] text-slate-400">(Base {inspectedPokemon.baseAtk})</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-slate-500">Defense & Shield</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-sky-600 tabular-nums">
                      {inspectedStats.defensePct}% DEF · {inspectedStats.shield} SHD
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-slate-500">Speed & Special</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-purple-600 tabular-nums">
                      {inspectedStats.speed} SPD · {inspectedStats.specialCooldown}s CD
                    </div>
                  </div>
                </div>

                {/* Signature & Special Attack Details */}
                <div className="space-y-2 rounded-xl border border-sky-100 bg-sky-50/70 p-3.5 text-xs">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">Signature: {inspectedPokemon.signature.name}</span>
                      <span className="text-[11px] font-semibold text-amber-700">Lv.6: {inspectedPokemon.signature.megaName}</span>
                    </div>
                    <p className="mt-0.5 text-slate-600">{inspectedPokemon.signature.description}</p>
                  </div>
                  <div className="border-t border-sky-200/80 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sky-700">
                        Special ({inspectedStats.specialCooldown}s): {inspectedPokemon.specialAttack.name}
                      </span>
                      {inspectedStats.specialBonusPct > 0 && (
                        <span className="font-mono text-[11px] font-semibold text-purple-700">
                          +{inspectedStats.specialBonusPct}% Power
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-slate-600">{inspectedPokemon.specialAttack.description}</p>
                  </div>
                </div>
              </div>

              {/* Right 5 Upgradeable Stat Training Cards */}
              <div className="lg:col-span-7 grid gap-3.5 sm:grid-cols-2">
                {POKEMON_STAT_TRAINING_DEFS.map((stat) => {
                  const lv = inspectedUpgrades[stat.key];
                  const isMax = lv >= stat.maxLevel;
                  const cost = getPokemonStatUpgradeCost(stat.key, lv);
                  const canAfford = account.points >= cost && !isMax;
                  const pct = (lv / stat.maxLevel) * 100;

                  const StatIcon =
                    stat.key === 'hp'
                      ? Heart
                      : stat.key === 'atk'
                        ? Sword
                        : stat.key === 'def'
                          ? Shield
                          : stat.key === 'spd'
                            ? Wind
                            : Zap;

                  return (
                    <div
                      key={stat.key}
                      className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-sky-300 ${
                        stat.key === 'special' ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-900"
                              style={{ color: stat.color }}
                            >
                              <StatIcon className="h-5 w-5" />
                            </div>
                            <div>
                              <h4 className="font-display text-sm sm:text-base font-bold text-slate-900">{stat.label}</h4>
                              <div className="text-[11px] font-semibold text-slate-600">
                                {stat.bonusPerLevelLabel}
                              </div>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
                            Lv.{lv}/{stat.maxLevel}
                          </span>
                        </div>

                        <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{stat.shortDesc}</p>

                        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 border border-slate-200">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{ width: `${pct}%`, backgroundColor: stat.color }}
                          />
                        </div>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between gap-2 pt-1">
                        <span className="font-mono text-[11px] text-slate-600">
                          {stat.key === 'hp' && `Bonus: +${lv * 8}% HP`}
                          {stat.key === 'atk' && `Bonus: +${lv * 7}% ATK`}
                          {stat.key === 'def' && `Bonus: +${(lv * 2.5).toFixed(1)}% DEF · +${lv * 6} SHD`}
                          {stat.key === 'spd' && `Bonus: +${lv * 3}% SPD`}
                          {stat.key === 'special' && `Bonus: +${lv * 10}% Power · -${(lv * 0.3).toFixed(1)}s CD`}
                        </span>

                        <button
                          type="button"
                          onClick={() => onUpgradePokemonStat(inspectedPokemon.id, stat.key)}
                          disabled={!canAfford}
                          className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-bold font-mono tabular-nums transition-colors shrink-0 ${
                            isMax
                              ? 'border border-emerald-300 bg-emerald-50 text-emerald-700 cursor-default'
                              : canAfford
                                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-xs'
                                : 'border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {isMax ? 'MAXED' : `Upgrade · ${cost.toLocaleString()} Pts`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Tab 3: 20-Pokémon Roster */}
        {activeTab === 'roster' && (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Pokémon Roster ({account.unlockedPokemon.length}/20 Unlocked)
                </h2>
                <p className="text-xs text-slate-600">
                  Each Pokémon brings a unique Signature Weapon that evolves into a Lv.6 Mega Superskill.
                </p>
              </div>

              <div className="min-w-0 w-full sm:w-auto flex flex-nowrap items-center gap-1 overflow-x-auto overscroll-x-contain no-scrollbar rounded-xl bg-white p-1 border border-sky-200 shadow-xs">
                {([
                  { id: 'all', label: 'All (20)' },
                  { id: 'unlocked', label: 'Unlocked' },
                  { id: 'tier01', label: 'Starter & T1' },
                  { id: 'tier2', label: 'Tier 2' },
                  { id: 'tier3', label: 'Tier 3' },
                  { id: 'tier4', label: 'Tier 4' },
                ] as const).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setRosterFilter(f.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      rosterFilter === f.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRoster.map((p) => {
                const isUnlocked = account.unlockedPokemon.includes(p.id);
                const isSelected = account.selectedPokemonId === p.id;
                const canAfford = account.points >= p.cost;

                return (
                  <div
                    key={p.id}
                    className={`flex flex-col justify-between rounded-2xl border p-2.5 sm:p-4 shadow-xs transition-colors ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/75 ring-1 ring-amber-400'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-2 sm:gap-3">
                        <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl border border-sky-100 bg-gradient-to-b from-sky-50 to-amber-50">
                          <div className="sm:hidden">
                            <PokemonSprite pokemonId={p.id} size={46} interactive />
                          </div>
                          <div className="hidden sm:block">
                            <PokemonSprite pokemonId={p.id} size={54} interactive />
                          </div>
                        </div>
                        <div className="min-w-0 w-full">
                          <div className="text-[10px] sm:text-xs text-slate-500 truncate">
                            #{String(p.dexNumber).padStart(2, '0')} · {p.type}
                          </div>
                          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
                            {p.name}
                          </h3>
                          <div className="font-mono text-[10px] sm:text-[11px] text-slate-600 tabular-nums">
                            HP {p.baseHp} · ATK {p.baseAtk}
                            <span className="hidden sm:inline"> · SPD {p.baseSpeed}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 sm:mt-3 border-t border-slate-100 pt-2 sm:pt-3 text-[11px] sm:text-xs space-y-0.5 sm:space-y-1">
                        <div className="font-semibold text-slate-800 truncate text-center sm:text-left">
                          {p.signature.name}
                        </div>
                        <div className="text-amber-700 flex items-center justify-center sm:justify-start gap-1 text-[10px] sm:text-xs font-medium">
                          <Sparkles className="h-3 w-3 shrink-0" />
                          <span className="truncate">Lv.6: {p.signature.megaName}</span>
                        </div>
                        <div className="text-sky-700 font-medium truncate text-center sm:text-left text-[10px] sm:text-[11px]">
                          SP (10s): {p.specialAttack.name}
                        </div>
                        <p className="hidden sm:block text-slate-600 leading-relaxed pt-0.5">
                          {p.signature.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2.5 sm:mt-4 pt-1 sm:pt-2">
                      {isSelected ? (
                        <div className="w-full rounded-xl border border-amber-400 bg-amber-100 py-1.5 sm:py-2 text-center text-[11px] sm:text-xs font-bold text-amber-900">
                          Active
                        </div>
                      ) : isUnlocked ? (
                        <button
                          onClick={() => onSelectPokemon(p.id)}
                          className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-slate-100 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-slate-800 transition-colors hover:bg-amber-100 hover:border-amber-300"
                        >
                          Select
                        </button>
                      ) : (
                        <button
                          onClick={() => onUnlockPokemon(p.id, p.cost)}
                          disabled={!canAfford}
                          className={`w-full min-h-[38px] rounded-xl py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-colors font-mono tabular-nums ${
                            canAfford
                              ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                              : 'border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {p.cost.toLocaleString()} Pts
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Tab 4: Permanent Hub Armory & Loadout Reference */}
        {activeTab === 'armory' && (
          <section className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-slate-900">Armory</h2>
              <span className="font-mono text-xs font-bold text-amber-600 tabular-nums">
                Total Rank {totalEquipmentLevels}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PERMANENT_EQUIPMENT.map((eq) => {
                const lv = account.equipmentLevels[eq.id];
                const isMax = lv >= eq.maxLevel;
                const cost = getEquipmentCost(eq.id, lv);
                const canAfford = account.points >= cost && !isMax;
                const eqColor =
                  eq.id === 'power_core'
                    ? '#F59E0B'
                    : eq.id === 'nano_vest'
                      ? '#38BDF8'
                      : eq.id === 'aegis_plating'
                        ? '#14B8A6'
                        : eq.id === 'turbo_boots'
                          ? '#34D399'
                          : '#A855F7';

                return (
                  <div
                    key={eq.id}
                    title={eq.shortDesc}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5 shadow-xs transition-colors hover:border-sky-300"
                  >
                    <div className="flex items-center gap-3 sm:gap-4">
                      {/* Prominent Glowing Equipment Emblem */}
                      <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 shadow-inner">
                        <div
                          className="pointer-events-none absolute inset-2 rounded-full blur-lg opacity-35 transition-opacity group-hover:opacity-60"
                          style={{ backgroundColor: eqColor }}
                        />
                        <div className="relative z-10 sm:hidden">
                          <ItemIcon id={eq.id} size={44} color={eqColor} isMega={isMax} />
                        </div>
                        <div className="relative z-10 hidden sm:block transition-transform duration-150 group-hover:scale-110">
                          <ItemIcon id={eq.id} size={58} color={eqColor} isMega={isMax} />
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">{eq.name}</h3>
                          <span className="font-mono text-xs sm:text-sm font-bold text-slate-700 tabular-nums shrink-0">
                            Lv.{lv}/{eq.maxLevel}
                          </span>
                        </div>
                        <div className="mt-0.5 sm:mt-1 font-mono text-[11px] sm:text-xs font-semibold text-amber-600">
                          {eq.bonusPerLevelLabel}
                        </div>

                        <div className="mt-2.5 sm:mt-3 flex gap-1">
                          {Array.from({ length: eq.maxLevel }).map((_, i) => (
                            <div
                              key={i}
                              className={`h-1.5 flex-1 rounded-full ${
                                i < lv ? 'bg-amber-400' : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 sm:mt-4">
                      <button
                        onClick={() => onUpgradeEquipment(eq.id)}
                        disabled={!canAfford}
                        className={`w-full min-h-[42px] rounded-xl py-2 sm:py-2.5 text-xs font-bold transition-colors font-mono tabular-nums ${
                          isMax
                            ? 'border border-emerald-300 bg-emerald-50 text-emerald-700 cursor-default'
                            : canAfford
                              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-xs'
                              : 'border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {isMax ? 'MAX' : `Lv.${lv + 1} · ${cost.toLocaleString()} Pts`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Visual Emblem Pools (5x2 grid: 5 top, 5 bottom — click any item for detail popup) */}
            <div className="grid gap-4 lg:grid-cols-2 pt-1">
              <div className="min-w-0 w-full rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">Weapons Pool (10)</h3>
                    <p className="text-[10px] sm:text-[11px] text-slate-500">Tap item untuk lihat detail & efek</p>
                  </div>
                  <span className="font-mono text-[11px] sm:text-xs text-slate-500 shrink-0">Max 5 Slots</span>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-1.5 sm:mt-4 sm:gap-3">
                  {SHARED_WEAPONS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setSelectedPoolItem({ kind: 'weapon', item: w });
                      }}
                      title={`Tap untuk detail ${w.name}`}
                      className="group cursor-pointer flex min-w-0 flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 sm:p-3 text-center transition-all hover:border-sky-400 hover:bg-sky-50/60 active:scale-95"
                    >
                      <div className="relative flex h-10 w-10 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-slate-900">
                        <div
                          className="pointer-events-none absolute inset-1 rounded-full blur-md opacity-30 transition-opacity group-hover:opacity-60"
                          style={{ backgroundColor: w.color }}
                        />
                        <div className="relative z-10 sm:hidden">
                          <ItemIcon id={w.id} size={28} color={w.color} />
                        </div>
                        <div className="relative z-10 hidden sm:block transition-transform duration-150 group-hover:scale-110">
                          <ItemIcon id={w.id} size={48} color={w.color} />
                        </div>
                      </div>
                      <div className="mt-1 sm:mt-2 w-full line-clamp-2 text-[9.5px] sm:text-xs font-semibold text-slate-800 leading-tight">
                        {w.name}
                      </div>
                      <div className="mt-0.5 flex w-full items-center justify-center gap-0.5 text-[8px] sm:text-[10px] font-medium text-amber-700">
                        <Sparkles className="hidden sm:inline h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{w.megaName}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-0 w-full rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">Shields & Defensives (10)</h3>
                    <p className="text-[10px] sm:text-[11px] text-slate-500">Tap item untuk lihat detail & efek</p>
                  </div>
                  <span className="font-mono text-[11px] sm:text-xs text-slate-500 shrink-0">Max 5 Slots</span>
                </div>
                <div className="mt-3 grid grid-cols-5 gap-1.5 sm:mt-4 sm:gap-3">
                  {SHIELD_ITEMS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setSelectedPoolItem({ kind: 'shield', item: s });
                      }}
                      title={`Tap untuk detail ${s.name}`}
                      className="group cursor-pointer flex min-w-0 flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 sm:p-3 text-center transition-all hover:border-sky-400 hover:bg-sky-50/60 active:scale-95"
                    >
                      <div className="relative flex h-10 w-10 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-slate-900">
                        <div
                          className="pointer-events-none absolute inset-1 rounded-full blur-md opacity-30 transition-opacity group-hover:opacity-60"
                          style={{ backgroundColor: s.color }}
                        />
                        <div className="relative z-10 sm:hidden">
                          <ItemIcon id={s.id} size={28} color={s.color} />
                        </div>
                        <div className="relative z-10 hidden sm:block transition-transform duration-150 group-hover:scale-110">
                          <ItemIcon id={s.id} size={48} color={s.color} />
                        </div>
                      </div>
                      <div className="mt-1 sm:mt-2 w-full line-clamp-2 text-[9.5px] sm:text-xs font-semibold text-slate-800 leading-tight">
                        {s.name}
                      </div>
                      <div className="mt-0.5 flex w-full items-center justify-center gap-0.5 text-[8px] sm:text-[10px] font-medium text-amber-700">
                        <Sparkles className="hidden sm:inline h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{s.megaName}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tab 5: Career & Save Overview */}
        {activeTab === 'career' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">Trainer Career · {account.name}</h2>
                <p className="text-xs text-slate-600">
                  Isolated local save metrics for this account. Open Account Manager to switch slots or export JSON.
                </p>
              </div>
              <button
                onClick={onOpenAccountModal}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs hover:bg-slate-50"
              >
                <Shield className="h-3.5 w-3.5 text-amber-600" />
                Manage Local Accounts & Backup
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="text-xs text-slate-500">Total Runs Played</div>
                <div className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {account.careerStats.totalRuns.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="text-xs text-slate-500">Stage Bosses Defeated</div>
                <div className="mt-1 font-mono text-2xl font-bold text-emerald-600 tabular-nums">
                  {account.careerStats.totalBossesDefeated.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="text-xs text-slate-500">Lifetime Enemies Defeated</div>
                <div className="mt-1 font-mono text-2xl font-bold text-sky-600 tabular-nums">
                  {account.careerStats.totalKills.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="text-xs text-slate-500">Lifetime Points Earned</div>
                <div className="mt-1 font-mono text-2xl font-bold text-amber-600 tabular-nums">
                  {account.careerStats.totalPointsEarned.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 space-y-2 shadow-xs">
              <div className="font-semibold text-slate-900">Local Save Status</div>
              <p>
                Point Extractor Bonus: <span className="font-mono font-bold text-amber-600">+{effectiveStats.pointBonusPct}%</span>
                <span className="mx-2" aria-hidden="true">·</span>
                Fastest Stage Clear:{' '}
                <span className="font-mono font-semibold text-slate-800">
                  {account.careerStats.fastestClearSeconds
                    ? `${account.careerStats.fastestClearSeconds}s`
                    : 'No clear recorded yet'}
                </span>
                <span className="mx-2" aria-hidden="true">·</span>
                Last Saved: <span className="font-medium text-emerald-600">{new Date(account.lastSavedAt).toLocaleString()}</span>
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom Navigation Dock (Thumb-Friendly Android + Clean Desktop Bar) */}
      <nav
        aria-label="Navigasi utama"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-sky-200/90 bg-white/95 backdrop-blur-md shadow-[0_-6px_22px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid h-16 max-w-3xl grid-cols-5 items-center px-1 sm:px-4">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveTab(tab.id);
                }}
                className={`relative flex h-12 min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-amber-50 text-amber-700 font-bold'
                    : 'text-slate-500 hover:bg-sky-50/70 hover:text-slate-800 font-medium'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0.5 h-0.5 w-8 rounded-full bg-amber-500" aria-hidden="true" />
                )}
                <Icon className={`h-5 w-5 ${isActive ? 'text-amber-600' : ''}`} />
                <span className="text-[10px] sm:text-[11px] leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Weapon / Defensive Pool Detail Popup Modal */}
      {selectedPoolItem && (() => {
        const isWeapon = selectedPoolItem.kind === 'weapon';
        const item = selectedPoolItem.item;
        const details = isWeapon
          ? WEAPON_EFFECT_DETAILS[selectedPoolItem.item.id]
          : SHIELD_EFFECT_DETAILS[selectedPoolItem.item.id];

        return (
          <div
            onClick={() => setSelectedPoolItem(null)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 p-3 sm:p-4 backdrop-blur-xs"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={item.name}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[88dvh] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-900 shadow-inner">
                    <div
                      className="pointer-events-none absolute inset-1.5 rounded-full blur-lg opacity-45"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="relative z-10">
                      <ItemIcon id={item.id} size={52} color={item.color} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        isWeapon
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-sky-50 text-sky-700 border border-sky-200'
                      }`}
                    >
                      {isWeapon ? <Sword className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
                      {isWeapon ? 'Weapon Pool' : 'Defensive & Shield Pool'}
                    </span>
                    <h3 className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-900 leading-tight">
                      {item.name}
                    </h3>
                    <div className="text-xs font-semibold text-slate-500">{details.role}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPoolItem(null)}
                  aria-label="Tutup detail"
                  className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Stats Strip */}
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                {selectedPoolItem.kind === 'weapon' ? (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="text-[10px] text-slate-500">Base Damage</div>
                      <div className="mt-0.5 font-mono font-bold text-rose-600 tabular-nums">
                        {selectedPoolItem.item.baseDamage}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="text-[10px] text-slate-500">Cooldown</div>
                      <div className="mt-0.5 font-mono font-bold text-sky-600 tabular-nums">
                        {selectedPoolItem.item.id === 'orbital_blades'
                          ? 'Continuous'
                          : `${selectedPoolItem.item.baseCooldown}s`}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="text-[10px] text-slate-500">Max Level</div>
                      <div className="mt-0.5 font-mono font-bold text-amber-600">Lv.6 Mega</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="text-[10px] text-slate-500">Kategori</div>
                      <div className="mt-0.5 font-semibold text-sky-700">Passive/Shield</div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="text-[10px] text-slate-500">Slot Cap</div>
                      <div className="mt-0.5 font-mono font-bold text-slate-800">5 Slots</div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                      <div className="text-[10px] text-slate-500">Max Level</div>
                      <div className="mt-0.5 font-mono font-bold text-amber-600">Lv.6 Mega</div>
                    </div>
                  </>
                )}
              </div>

              {/* Description & Combat Effects */}
              <div className="mt-4 space-y-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Deskripsi</div>
                  <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">{item.description}</p>
                </div>

                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-sky-800">Fungsi & Efek Pertarungan</div>
                  <ul className="mt-1.5 space-y-1.5 text-xs text-slate-700">
                    {details.effects.map((eff, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                        <span className="leading-relaxed">{eff}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Lv.6 Mega Evolution Preview */}
                <div className="flex items-center gap-3 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 p-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900">
                    <ItemIcon id={item.id} size={36} color={item.megaColor} isMega />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      Lv.6 MEGA EVOLUTION · {item.megaName}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-700 leading-relaxed">{item.megaDescription}</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPoolItem(null)}
                className="mt-4 w-full min-h-[42px] rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Tutup
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
