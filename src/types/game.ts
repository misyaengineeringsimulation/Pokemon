export type ElementType =
  | 'Electric'
  | 'Grass'
  | 'Fire'
  | 'Water'
  | 'Normal'
  | 'Fighting'
  | 'Ghost'
  | 'Psychic'
  | 'Dragon'
  | 'Rock'
  | 'Steel'
  | 'Dark'
  | 'Mythic';

export type SignaturePattern =
  | 'chain'
  | 'lash'
  | 'fan'
  | 'cannon'
  | 'volley'
  | 'piercer'
  | 'curse'
  | 'shuriken'
  | 'pulse'
  | 'crescent'
  | 'sweep'
  | 'meteor'
  | 'quake'
  | 'barrage'
  | 'cross'
  | 'discharge'
  | 'void'
  | 'lance'
  | 'ascent'
  | 'judgment';

export interface SignatureWeaponDef {
  id: string;
  name: string;
  megaName: string;
  description: string;
  megaDescription: string;
  pattern: SignaturePattern;
  color: string;
  megaColor: string;
  baseDamage: number;
  baseCooldown: number; // seconds
}

export type SpecialAttackKind =
  | 'volt_nova'
  | 'solar_beam'
  | 'inferno_ring'
  | 'hydro_tsunami'
  | 'evo_starburst'
  | 'aura_cataclysm'
  | 'phantom_vortex'
  | 'ninja_barrage'
  | 'cosmic_singularity'
  | 'blaze_cyclone'
  | 'dragon_dive'
  | 'meteor_tempest'
  | 'quake_shatter'
  | 'titanium_lock'
  | 'scythe_frenzy'
  | 'tempest_discharge'
  | 'abyssal_void'
  | 'psystrike_blast'
  | 'emerald_ascent'
  | 'divine_judgment';

export interface SpecialAttackDef {
  name: string;
  description: string;
  color: string;
  kind: SpecialAttackKind;
}

export interface PokemonDef {
  id: string;
  dexNumber: number;
  name: string;
  type: ElementType;
  tier: 0 | 1 | 2 | 3 | 4;
  cost: number;
  color: string;
  secondaryColor: string;
  accentColor: string;
  baseHp: number;
  baseAtk: number;
  baseSpeed: number; // pixels/sec
  signature: SignatureWeaponDef;
  specialAttack: SpecialAttackDef;
}

export type SharedWeaponId =
  | 'boomerang'
  | 'rockets'
  | 'orbital_blades'
  | 'sky_thunder'
  | 'magma_flask'
  | 'twin_laser'
  | 'cluster_bomb'
  | 'mini_attacker'
  | 'plasma_whip'
  | 'frost_nova_orb';

export interface SharedWeaponDef {
  id: SharedWeaponId;
  name: string;
  megaName: string;
  description: string;
  megaDescription: string;
  color: string;
  megaColor: string;
  baseDamage: number;
  baseCooldown: number;
}

export type ShieldItemId =
  | 'forcefield'
  | 'aegis_bubble'
  | 'repulsor_pulse'
  | 'titan_armor'
  | 'magnet_overclock'
  | 'mini_guardian'
  | 'thorn_spire'
  | 'chrono_frost_aura'
  | 'vampiric_siphon'
  | 'guardian_mine';

export interface ShieldItemDef {
  id: ShieldItemId;
  name: string;
  megaName: string;
  description: string;
  megaDescription: string;
  color: string;
  megaColor: string;
}

export type EquipmentId = 'power_core' | 'nano_vest' | 'aegis_plating' | 'turbo_boots' | 'point_extractor';

export interface EquipmentDef {
  id: EquipmentId;
  name: string;
  shortDesc: string;
  bonusPerLevelLabel: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
}

export type EquipmentLevels = Record<EquipmentId, number>;

export type PokemonStatKey = 'hp' | 'atk' | 'def' | 'spd' | 'special';

export type PokemonStatUpgrades = Record<PokemonStatKey, number>;

export interface PokemonStatTrainingDef {
  key: PokemonStatKey;
  label: string;
  shortDesc: string;
  bonusPerLevelLabel: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  color: string;
}

export type BossSkillType =
  | 'dash'
  | 'fan_burst'
  | 'radial_ring'
  | 'hazard_zones'
  | 'minion_summon'
  | 'chain_dash'
  | 'spiral_storm'
  | 'beam_sweep'
  | 'enrage_pulse'
  | 'pursuit_rush'
  | 'shotgun_spread'
  | 'knockback_nova'
  | 'cross_laser_grid'
  | 'ring_cage'
  | 'homing_seekers'
  | 'blink_ambush'
  | 'bullet_curtain'
  | 'boss_aegis_shield';

export interface BossSkillDef {
  type: BossSkillType;
  label: string;
  telegraphDuration: number; // seconds
  cooldownWeight: number;
}

export type MinionTrait = 'normal' | 'iron_defense' | 'juggernaut_hp' | 'berserker_atk';

export interface IslandDef {
  islandNumber: number; // 1 to 10
  name: string;
  subtitle: string;
  biomeType: 'jungle' | 'ocean' | 'crypt' | 'volcano' | 'reactor' | 'sky' | 'fortress' | 'void' | 'lunar' | 'origin';
  primaryColor: string;
  secondaryColor: string;
  bossSpriteId: string;
  bossName: string;
  bossTitle: string;
  stageNumbers: [number, number, number];
}

export interface StageDef {
  stageNumber: number; // 1 to 30
  islandNumber: number; // 1 to 10
  islandName: string;
  islandLevelIndex: 1 | 2 | 3; // 1..3 per island
  name: string;
  biome: string;
  arenaBg: string;
  arenaGrid: string;
  arenaAccent: string;
  waveDuration: number; // seconds before boss spawns
  enemyHpScale: number;
  enemyDmgScale: number;
  enemySpeedScale: number;
  maxEnemies: number;
  spawnBatchMax: number;
  eliteChance: number; // 0..0.7 probability of elite minion trait
  pointMultiplier: number;
  bossSpriteId: string;
  bossName: string;
  bossTitle: string;
  bossType: ElementType;
  bossColor: string;
  bossSecondary: string;
  bossHp: number;
  bossSpeed: number;
  bossContactDmg: number;
  bossRewardPoints: number;
  bossSkills: BossSkillDef[];
  minionSet: {
    swarmer: string;
    charger: string;
    shooter: string;
    tank: string;
  };
  minionThemeLabel: string;
  hasEnragedPhase: boolean;
  recommendedPower: number;
}

export interface CareerStats {
  totalRuns: number;
  totalBossesDefeated: number;
  totalPointsEarned: number;
  totalKills: number;
  fastestClearSeconds: number | null;
}

export interface AccountProfile {
  id: string;
  name: string;
  createdAt: string;
  lastPlayedAt: string;
  lastSavedAt: string;
  points: number;
  unlockedPokemon: string[];
  selectedPokemonId: string;
  equipmentLevels: EquipmentLevels;
  pokemonUpgrades: Record<string, PokemonStatUpgrades>;
  highestUnlockedStage: number; // 1..30
  lastPlayedStage: number; // 1..30
  clearedStages: number[];
  careerStats: CareerStats;
}

export interface SaveStore {
  version: number;
  activeAccountId: string;
  accounts: AccountProfile[];
  soundMuted: boolean;
}

export interface LoadoutSlotState {
  id: string;
  kind: 'signature' | 'weapon' | 'shield';
  name: string;
  megaName: string;
  level: number; // 1..6 (6 = Mega)
  color: string;
  megaColor: string;
}

export interface LevelUpChoice {
  id: string;
  kind: 'signature' | 'weapon' | 'shield';
  name: string;
  megaName: string;
  currentLevel: number; // 0 if new, 1..5 if existing
  nextLevel: number; // 1..6
  isMegaEvolution: boolean;
  description: string;
  color: string;
  megaColor: string;
}

export interface HudSnapshot {
  stageNumber: number;
  stageName: string;
  elapsedSeconds: number;
  waveDuration: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  xp: number;
  xpToNext: number;
  playerLevel: number;
  runPoints: number;
  kills: number;
  bossActive: boolean;
  bossName: string;
  bossTitle: string;
  bossHp: number;
  bossMaxHp: number;
  bossShield: number;
  bossMaxShield: number;
  bossEnraged: boolean;
  bossStaggered: boolean;
  bossWarningText: string | null;
  bossActiveSkillText: string | null;
  hordeWaveActive: boolean;
  hordeWaveNumber: number;
  hordeTotalWaves: number;
  waveAlertText: string | null;
  signatureSlot: LoadoutSlotState;
  weaponSlots: LoadoutSlotState[];
  shieldSlots: LoadoutSlotState[];
  specialName: string;
  specialColor: string;
  specialCooldown: number;
  specialMaxCooldown: number;
}

export interface RunSummary {
  victory: boolean;
  stageNumber: number;
  stageName: string;
  pokemonId: string;
  pokemonName: string;
  durationSeconds: number;
  kills: number;
  bossDefeated: boolean;
  basePointsEarned: number;
  bossBonusPoints: number;
  extractorBonusPoints: number;
  totalPointsEarned: number;
  newStageUnlocked: number | null;
  playerLevelReached: number;
  loadout: {
    signature: LoadoutSlotState;
    weapons: LoadoutSlotState[];
    shields: LoadoutSlotState[];
  };
}
