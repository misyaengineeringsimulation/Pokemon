import { getPokemonById } from '../data/pokemonRoster';
import { DEFAULT_POKEMON_STAT_UPGRADES } from '../data/pokemonUpgrades';
import { getStageByNumber } from '../data/stages';
import { SHARED_WEAPONS, SHIELD_ITEMS } from '../data/weaponsAndGear';
import {
  BossSkillDef,
  BossSkillType,
  EquipmentLevels,
  HudSnapshot,
  LevelUpChoice,
  LoadoutSlotState,
  MinionTrait,
  PokemonDef,
  PokemonStatUpgrades,
  RunSummary,
  SharedWeaponId,
  ShieldItemId,
  StageDef,
} from '../types/game';
import { soundEngine } from '../utils/audio';
import {
  drawArenaBackground,
  drawArenaBomb,
  drawEnemyEntity,
  drawGravityTotems,
  drawGroundZone,
  drawHealingBlossoms,
  drawHelperBuddies,
  drawIcePillars,
  drawLightningBolt,
  drawMiniProtectors,
  drawOrbitalBlades,
  drawPlayerPokemon,
  drawPlayerProjectile,
  drawShockPulse,
  drawSubstituteDolls,
  drawSwordSlashes,
} from './canvasRenderer';
import { getPokemonCanvasSprite } from './pokemonCanvasSprite';

const ARENA_W = 2200;
const ARENA_H = 1600;

interface Enemy {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  color: string;
  secondaryColor?: string;
  kind: 'swarmer' | 'charger' | 'shooter' | 'tank' | 'boss';
  spriteId: string;
  trait: MinionTrait;
  defenseReduction: number;
  facingX: number;
  hurtTimer: number;
  slowTimer: number;
  shootCooldown: number;
  xpValue: number;
  pointValue: number;
}

interface PlayerProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  life: number;
  maxLife: number;
  pierce: number;
  hitIds: Set<number>;
  kind: 'bolt' | 'boomerang' | 'rocket' | 'lash' | 'orb' | 'shuriken' | 'flask';
  visualStyle?: 'flame' | 'leaf' | 'water' | 'star' | 'aura' | 'shadow' | 'dragon' | 'stone' | 'laser' | 'cryo' | 'buddy_dart';
  startX?: number;
  startY?: number;
  targetX?: number;
  targetY?: number;
  splashRadius?: number;
  returnPhase?: boolean;
  spinAngle?: number;
  splitOnHit?: boolean;
  slowDuration?: number;
  trail?: Array<{ x: number; y: number }>;
}

interface SwordSlashVisual {
  x: number;
  y: number;
  radius: number;
  startAngle: number;
  endAngle: number;
  color: string;
  life: number;
  maxLife: number;
  isMega: boolean;
}

interface MiniProtector {
  id: number;
  x: number;
  y: number;
  radius: number;
  damage: number;
  isMega: boolean;
  hp: number;
  maxHp: number;
  wanderAngle: number;
  wanderRadius: number;
  wanderTimer: number;
  facingX: number;
  hurtTimer: number;
  contactInvuln: number;
  hitCooldowns: Map<number, number>;
}

interface SubstituteDoll {
  id: number;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  life: number;
  maxLife: number;
  tauntRadius: number;
  hurtTimer: number;
  isMega: boolean;
  damage: number;
  hitCooldowns: Map<number, number>;
}

interface IcePillar {
  id: number;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  life: number;
  maxLife: number;
  hurtTimer: number;
  isMega: boolean;
  damage: number;
  contactCooldowns: Map<number, number>;
}

interface HealingBlossom {
  id: number;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  healHp: number;
  healShield: number;
  isMega: boolean;
  bobOffset: number;
}

interface GravityTotem {
  id: number;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  isMega: boolean;
  zapTimer: number;
  damage: number;
}

interface BombEntity {
  x: number;
  y: number;
  fuse: number;
  maxFuse: number;
  blastRadius: number;
  damage: number;
  kind: 'cluster' | 'frost' | 'guardian';
  isMega: boolean;
  armedDelay: number;
}

interface EnemyProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  life: number;
  fromBoss?: boolean;
  homingTime?: number;
  homingTurnRate?: number;
  splitCount?: number;
  visualStyle?: 'pellet' | 'seeker' | 'lance';
}

interface GroundZone {
  x: number;
  y: number;
  radius: number;
  damagePerSec: number;
  life: number;
  maxLife: number;
  color: string;
  friendly: boolean;
  tickTimer: number;
}

interface LightningBoltVisual {
  points: Array<{ x: number; y: number }>;
  color: string;
  life: number;
  width: number;
  isSkyStrike?: boolean;
}

interface PulseVisual {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  style?: 'repulsor' | 'star' | 'quake' | 'default';
}

interface Pickup {
  x: number;
  y: number;
  kind: 'xp' | 'point' | 'heal' | 'magnet';
  value: number;
  magnetized: boolean;
  superMagnet?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  isBig?: boolean;
}

interface Telegraph {
  kind: 'line' | 'circle' | 'cone' | 'beam';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius?: number;
  angle?: number;
  spread?: number;
  progress: number; // 0..1
  color: string;
}

interface BossRuntime {
  enemyId: number;
  state: 'chase' | 'telegraph' | 'executing' | 'staggered';
  stateTimer: number;
  cooldownTimer: number;
  activeSkill: BossSkillDef | null;
  lastSkillType: BossSkillType | null;
  targetX: number;
  targetY: number;
  aimAngle: number;
  chainRemaining: number;
  spiralStep: number;
  curtainStep: number;
  hazardTargets: Array<{ x: number; y: number }>;
  cageCenterX: number;
  cageCenterY: number;
  cageGapAngle: number;
  blinkX: number;
  blinkY: number;
  enraged: boolean;
  overdrive: boolean;
  shieldHp: number;
  maxShieldHp: number;
  shieldTimer: number;
  staggerTimer: number;
  comboPending: boolean;
}

export class SurvivorEngine {
  private pokemon: PokemonDef;
  private stage: StageDef;
  private equipment: EquipmentLevels;

  // Player state
  private px = ARENA_W / 2;
  private py = ARENA_H / 2;
  private pRadius = 18;
  private hp = 100;
  private maxHp = 100;
  private shield = 0;
  private maxShield = 0;
  private baseAtk = 15;
  private moveSpeed = 210;
  private pickupRadius = 95;
  private pointMultiplier = 1;
  private facingX = 1;
  private facingY = 0;
  private hurtTimer = 0;
  private invulnTimer = 0;
  private bobPhase = 0;
  private isMoving = false;
  private footstepTimer = 0;
  private attackPulse = 0;
  private magmaThrowTimer = 0;
  private magmaThrowAngle = 0;
  private aegisFlashTimer = 0;
  private titanReflectTimer = 0;
  private shieldRegenTimer = 0;

  // Progression in-run
  private xp = 0;
  private xpToNext = 24;
  private playerLevel = 1;
  private runPoints = 0;
  private kills = 0;
  private elapsedSeconds = 0;
  private spawnTimer = 0.5;
  private nextEnemyId = 1;

  // 11-slot loadout (1 Sig + 5 Weapons + 5 Defensives) & 10s Special Attack
  private signatureLevel = 1;
  private signatureCooldown = 0.2;
  private weaponLevels = new Map<SharedWeaponId, number>();
  private weaponCooldowns = new Map<SharedWeaponId, number>();
  private shieldLevels = new Map<ShieldItemId, number>();
  private orbitalAngle = 0;
  private orbitalHitCooldowns = new Map<number, number>();
  private mirrorHitCooldowns = new Map<number, number>();
  private dollSpawnTimer = 0.4;
  private emergencyDollCooldown = 0;
  private counterReadyTimer = 0;
  private counterIdleTimer = 0;
  private counterFlashTimer = 0;
  private counterFlashAngle = 0;
  private guardianZapTimer = 0.3;
  private guardianHealTimer = 3.5;
  private iceWallTimer = 0.5;
  private blossomSpawnTimer = 2.0;
  private tailwindTimer = 0;
  private totemSpawnTimer = 0.5;
  private ferroSpawnTimer = 0.4;
  private nextMiniProtectorId = 1;
  private nextSubEntityId = 1;
  private specialCooldown = 0;
  private specialMaxCooldown = 10.0;
  private baseDefenseMitigation = 0;
  private specialPowerMult = 1;

  // Entities
  private enemies: Enemy[] = [];
  private miniProtectors: MiniProtector[] = [];
  private substituteDolls: SubstituteDoll[] = [];
  private icePillars: IcePillar[] = [];
  private healingBlossoms: HealingBlossom[] = [];
  private gravityTotems: GravityTotem[] = [];
  private swordSlashes: SwordSlashVisual[] = [];
  private playerProjectiles: PlayerProjectile[] = [];
  private enemyProjectiles: EnemyProjectile[] = [];
  private bombs: BombEntity[] = [];
  private zones: GroundZone[] = [];
  private bolts: LightningBoltVisual[] = [];
  private pulses: PulseVisual[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private telegraphs: Telegraph[] = [];

  // Boss & Horde Wave state
  private bossSpawned = false;
  private boss: BossRuntime | null = null;
  private bossWarningTimer = 0;
  private nextHordeWaveIdx = 0;
  private hordeSurgeTimer = 0;
  private hordeWarningTimer = 0;
  private hordeWaveTitle = '';
  private screenShake = 0;

  // Input
  private keys = new Set<string>();
  private pointerActive = false;
  private pointerDirX = 0;
  private pointerDirY = 0;

  // Callbacks
  private onLevelUp: (choices: LevelUpChoice[]) => void;
  private onRunEnd: (summary: RunSummary) => void;
  private ended = false;
  public paused = false;

  constructor(
    pokemonId: string,
    stageNumber: number,
    equipment: EquipmentLevels,
    onLevelUp: (choices: LevelUpChoice[]) => void,
    onRunEnd: (summary: RunSummary) => void,
    pokemonUpgrades: PokemonStatUpgrades = DEFAULT_POKEMON_STAT_UPGRADES
  ) {
    this.pokemon = getPokemonById(pokemonId);
    this.stage = getStageByNumber(stageNumber);
    this.equipment = equipment;
    this.onLevelUp = onLevelUp;
    this.onRunEnd = onRunEnd;

    // Compute permanent equipment + Pokémon Profile stat training bonuses
    const atkMult = (1 + equipment.power_core * 0.12) * (1 + pokemonUpgrades.atk * 0.07);
    const hpMult = (1 + equipment.nano_vest * 0.15) * (1 + pokemonUpgrades.hp * 0.08);
    const baseShield = equipment.nano_vest * 12 + equipment.aegis_plating * 6 + pokemonUpgrades.def * 6;
    const speedMult = (1 + equipment.turbo_boots * 0.04) * (1 + pokemonUpgrades.spd * 0.03);
    const magnetMult = 1 + equipment.turbo_boots * 0.12;
    const extractorMult = 1 + equipment.point_extractor * 0.15;

    this.baseDefenseMitigation = Math.min(0.45, pokemonUpgrades.def * 0.025 + equipment.aegis_plating * 0.02);
    this.specialPowerMult = 1 + pokemonUpgrades.special * 0.1;
    this.specialMaxCooldown = Math.max(7.0, Number((10 - pokemonUpgrades.special * 0.3).toFixed(1)));

    this.maxHp = Math.round(this.pokemon.baseHp * hpMult);
    this.maxShield = baseShield;
    this.baseAtk = Math.round(this.pokemon.baseAtk * atkMult);
    this.moveSpeed = Math.round(this.pokemon.baseSpeed * speedMult);
    this.pickupRadius = Math.round(95 * magnetMult);
    this.pointMultiplier = this.stage.pointMultiplier * extractorMult;

    // Every stage starts fresh from Lv.1 (no loadout or stat carryover across stages)
    this.hp = this.maxHp;
    this.shield = baseShield;

    // Pre-warm full-body anime canvas sprites (player, evil boss, and 4 stage minion Pokémon)
    getPokemonCanvasSprite(this.pokemon.id);
    getPokemonCanvasSprite(this.stage.bossSpriteId);
    getPokemonCanvasSprite(this.stage.minionSet.swarmer);
    getPokemonCanvasSprite(this.stage.minionSet.charger);
    getPokemonCanvasSprite(this.stage.minionSet.shooter);
    getPokemonCanvasSprite(this.stage.minionSet.tank);

    // Seed initial enemies immediately so action starts frame 1 (more enemies on higher islands)
    const initialPack = 6 + this.stage.islandNumber + (this.stage.islandLevelIndex - 1);
    for (let i = 0; i < initialPack; i++) {
      this.spawnWaveEnemy();
    }
  }

  public setKey(code: string, down: boolean) {
    if (down) this.keys.add(code);
    else this.keys.delete(code);
  }

  public clearKeys() {
    this.keys.clear();
    this.pointerActive = false;
  }

  public setPointerVector(active: boolean, dx: number, dy: number) {
    this.pointerActive = active;
    const len = Math.hypot(dx, dy);
    if (active && len > 8) {
      this.pointerDirX = dx / len;
      this.pointerDirY = dy / len;
    } else {
      this.pointerDirX = 0;
      this.pointerDirY = 0;
    }
  }

  private getCooldownHasteMultiplier(): number {
    const magnetLv = this.shieldLevels.get('magnet_overclock') ?? 0;
    const reduction = magnetLv >= 6 ? 0.28 : magnetLv * 0.045;
    return Math.max(0.65, 1 - reduction);
  }

  private getDamageMultiplier(): number {
    return 1 + (this.playerLevel - 1) * 0.05;
  }

  private getEffectiveMaxHp(): number {
    const titanLv = this.shieldLevels.get('titan_armor') ?? 0;
    const thornLv = this.shieldLevels.get('thorn_spire') ?? 0;
    return Math.round(this.maxHp * (1 + titanLv * 0.1 + thornLv * 0.08));
  }

  private getEffectiveMaxShield(): number {
    const forceLv = this.shieldLevels.get('forcefield') ?? 0;
    const aegisLv = this.shieldLevels.get('aegis_bubble') ?? 0;
    const guardianLv = this.shieldLevels.get('mini_guardian') ?? 0;
    const mineLv = this.shieldLevels.get('guardian_mine') ?? 0;
    return this.maxShield + forceLv * 14 + aegisLv * 20 + guardianLv * 12 + mineLv * 12;
  }

  private getEffectivePickupRadius(): number {
    const magnetLv = this.shieldLevels.get('magnet_overclock') ?? 0;
    if (magnetLv >= 6) return this.pickupRadius * 2.6;
    return this.pickupRadius * (1 + magnetLv * 0.24);
  }

  public applyUpgradeChoice(choice: LevelUpChoice) {
    if (choice.kind === 'signature') {
      this.signatureLevel = Math.min(6, this.signatureLevel + 1);
    } else if (choice.kind === 'weapon') {
      const id = choice.id as SharedWeaponId;
      const cur = this.weaponLevels.get(id) ?? 0;
      this.weaponLevels.set(id, Math.min(6, cur + 1));
      if (!this.weaponCooldowns.has(id)) this.weaponCooldowns.set(id, 0.15);
    } else if (choice.kind === 'shield') {
      const id = choice.id as ShieldItemId;
      const prevMaxHp = this.getEffectiveMaxHp();
      const cur = this.shieldLevels.get(id) ?? 0;
      this.shieldLevels.set(id, Math.min(6, cur + 1));
      const newMaxHp = this.getEffectiveMaxHp();
      if (newMaxHp > prevMaxHp) {
        this.hp = Math.min(newMaxHp, this.hp + (newMaxHp - prevMaxHp));
      }
      if (id === 'forcefield' || id === 'aegis_bubble' || id === 'mini_guardian' || id === 'guardian_mine') {
        this.shield = Math.min(this.getEffectiveMaxShield(), this.shield + 18);
      }
      if (id === 'chrono_frost_aura' && cur + 1 >= 6) {
        this.iceWallTimer = 0.05;
      }
    }

    if (choice.isMegaEvolution) {
      soundEngine.playMegaEvo();
      this.pulses.push({
        x: this.px,
        y: this.py,
        radius: 20,
        maxRadius: 210,
        color: choice.megaColor,
        life: 0.45,
        maxLife: 0.45,
      });
      this.floatingTexts.push({
        x: this.px,
        y: this.py - 36,
        text: `MEGA: ${choice.megaName}!`,
        color: '#FACC15',
        life: 1.4,
        isBig: true,
      });
    } else {
      soundEngine.playUiClick();
    }

    // Grant small heal on level-up
    const effMaxHp = this.getEffectiveMaxHp();
    this.hp = Math.min(effMaxHp, this.hp + Math.round(effMaxHp * 0.08));
    this.paused = false;
  }

  private generateLevelUpChoices(): LevelUpChoice[] {
    const pool: LevelUpChoice[] = [];

    // 1. Signature Weapon
    if (this.signatureLevel < 6) {
      const next = this.signatureLevel + 1;
      const isMega = next === 6;
      pool.push({
        id: this.pokemon.signature.id,
        kind: 'signature',
        name: this.pokemon.signature.name,
        megaName: this.pokemon.signature.megaName,
        currentLevel: this.signatureLevel,
        nextLevel: next,
        isMegaEvolution: isMega,
        description: isMega
          ? this.pokemon.signature.megaDescription
          : `${this.pokemon.signature.description} (+22% damage & faster cast)`,
        color: this.pokemon.signature.color,
        megaColor: this.pokemon.signature.megaColor,
      });
    }

    // 2. Shared Weapons (5 slot cap)
    const ownedWeaponsCount = this.weaponLevels.size;
    for (const w of SHARED_WEAPONS) {
      const cur = this.weaponLevels.get(w.id) ?? 0;
      if (cur >= 6) continue;
      if (cur === 0 && ownedWeaponsCount >= 5) continue;
      const next = cur + 1;
      const isMega = next === 6;
      pool.push({
        id: w.id,
        kind: 'weapon',
        name: w.name,
        megaName: w.megaName,
        currentLevel: cur,
        nextLevel: next,
        isMegaEvolution: isMega,
        description: isMega
          ? w.megaDescription
          : cur === 0
            ? w.description
            : `${w.description} (+24% power)`,
        color: w.color,
        megaColor: w.megaColor,
      });
    }

    // 3. Shield / Passives (5 slot cap)
    const ownedShieldsCount = this.shieldLevels.size;
    for (const s of SHIELD_ITEMS) {
      const cur = this.shieldLevels.get(s.id) ?? 0;
      if (cur >= 6) continue;
      if (cur === 0 && ownedShieldsCount >= 5) continue;
      const next = cur + 1;
      const isMega = next === 6;
      pool.push({
        id: s.id,
        kind: 'shield',
        name: s.name,
        megaName: s.megaName,
        currentLevel: cur,
        nextLevel: next,
        isMegaEvolution: isMega,
        description: isMega
          ? s.megaDescription
          : cur === 0
            ? s.description
            : `${s.description} (Rank ${next})`,
        color: s.color,
        megaColor: s.megaColor,
      });
    }

    // Shuffle and pick up to 3, prioritizing Mega Evolutions occasionally
    const shuffled = pool.sort((a, b) => {
      if (a.isMegaEvolution !== b.isMegaEvolution) return a.isMegaEvolution ? -1 : 1;
      return Math.random() - 0.5;
    });
    return shuffled.slice(0, 3);
  }

  public update(dtRaw: number) {
    if (this.paused || this.ended) return;
    const dt = Math.min(0.05, dtRaw);

    this.elapsedSeconds += dt;
    if (this.specialCooldown > 0) this.specialCooldown = Math.max(0, this.specialCooldown - dt);
    if (this.hurtTimer > 0) this.hurtTimer -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.attackPulse > 0) this.attackPulse = Math.max(0, this.attackPulse - dt * 3.5);
    if (this.magmaThrowTimer > 0) this.magmaThrowTimer = Math.max(0, this.magmaThrowTimer - dt);
    if (this.aegisFlashTimer > 0) this.aegisFlashTimer = Math.max(0, this.aegisFlashTimer - dt);
    if (this.titanReflectTimer > 0) this.titanReflectTimer = Math.max(0, this.titanReflectTimer - dt);
    if (this.counterReadyTimer > 0) this.counterReadyTimer = Math.max(0, this.counterReadyTimer - dt);
    if (this.counterFlashTimer > 0) this.counterFlashTimer = Math.max(0, this.counterFlashTimer - dt);
    if (this.tailwindTimer > 0) this.tailwindTimer = Math.max(0, this.tailwindTimer - dt);
    if (this.emergencyDollCooldown > 0) this.emergencyDollCooldown = Math.max(0, this.emergencyDollCooldown - dt);
    if (this.bossWarningTimer > 0) this.bossWarningTimer -= dt;
    if (this.hordeSurgeTimer > 0) this.hordeSurgeTimer = Math.max(0, this.hordeSurgeTimer - dt);
    if (this.hordeWarningTimer > 0) this.hordeWarningTimer = Math.max(0, this.hordeWarningTimer - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 18);

    this.updateMovement(dt);
    this.updateWaveAndBossSpawn(dt);
    this.updateWeaponsAndShields(dt);
    this.updateMiniProtectors(dt);
    this.updateBombs(dt);
    this.updateProjectiles(dt);
    this.updateZones(dt);
    this.updateEnemies(dt);
    this.updateBossAI(dt);
    this.updatePickups(dt);
    this.updateVisuals(dt);
  }

  private updateMovement(dt: number) {
    let mx = 0;
    let my = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;

    if (mx === 0 && my === 0 && this.pointerActive) {
      mx = this.pointerDirX;
      my = this.pointerDirY;
    }

    const len = Math.hypot(mx, my);
    if (len > 0) {
      this.isMoving = true;
      mx /= len;
      my /= len;
      this.facingX = mx;
      this.facingY = my;
      const vampLv = this.shieldLevels.get('vampiric_siphon') ?? 0;
      const tailwindMult = this.tailwindTimer > 0 ? (vampLv >= 6 ? 1.3 : 1.22) : 1;
      const curSpd = this.moveSpeed * tailwindMult;
      this.px = Math.max(40, Math.min(ARENA_W - 40, this.px + mx * curSpd * dt));
      this.py = Math.max(40, Math.min(ARENA_H - 40, this.py + my * curSpd * dt));
      this.bobPhase += dt * 13;
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.footstepTimer = 0.16;
        this.particles.push({
          x: this.px - mx * 6 + (Math.random() - 0.5) * 8,
          y: this.py + this.pRadius * 0.85,
          vx: -mx * 18 + (Math.random() - 0.5) * 14,
          vy: -8 - Math.random() * 12,
          size: 2.8 + Math.random() * 1.8,
          color: 'rgba(226, 232, 240, 0.55)',
          life: 0.28,
          maxLife: 0.28,
        });
      }
    } else {
      this.isMoving = false;
      this.footstepTimer = 0.05;
      this.bobPhase += dt * 3;
    }
  }

  private static readonly HORDE_WAVE_SCHEDULE = [
    {
      timeRatio: 0.1875, // 0:45 on 4m stage
      title: 'SWARM AMBUSH',
      surgeDuration: 10,
      baseRingCount: 15,
      eliteBoost: 0.04,
      mix: ['swarmer', 'swarmer', 'charger', 'swarmer'] as const,
    },
    {
      timeRatio: 0.3958, // 1:35 on 4m stage
      title: 'CROSSFIRE SURGE',
      surgeDuration: 11,
      baseRingCount: 18,
      eliteBoost: 0.1,
      mix: ['swarmer', 'charger', 'shooter', 'charger'] as const,
    },
    {
      timeRatio: 0.6042, // 2:25 on 4m stage
      title: 'IRON STAMPEDE',
      surgeDuration: 12,
      baseRingCount: 20,
      eliteBoost: 0.18,
      mix: ['charger', 'tank', 'shooter', 'swarmer'] as const,
    },
    {
      timeRatio: 0.8333, // 3:20 on 4m stage (pre-boss frenzy)
      title: 'FINAL FRENZY',
      surgeDuration: 13,
      baseRingCount: 24,
      eliteBoost: 0.25,
      mix: ['charger', 'shooter', 'tank', 'swarmer'] as const,
    },
  ];

  private updateWaveAndBossSpawn(dt: number) {
    if (!this.bossSpawned && this.elapsedSeconds >= this.stage.waveDuration) {
      this.hordeSurgeTimer = 0;
      this.hordeWarningTimer = 0;
      this.spawnBoss();
      return;
    }

    // Trigger scripted sudden Horde Waves across every 4-minute stage
    if (!this.bossSpawned && this.nextHordeWaveIdx < SurvivorEngine.HORDE_WAVE_SCHEDULE.length) {
      const nextWave = SurvivorEngine.HORDE_WAVE_SCHEDULE[this.nextHordeWaveIdx];
      if (this.elapsedSeconds >= this.stage.waveDuration * nextWave.timeRatio) {
        this.triggerHordeWave(this.nextHordeWaveIdx);
        this.nextHordeWaveIdx++;
      }
    }

    const inHordeSurge = !this.bossSpawned && this.hordeSurgeTimer > 0;
    // Denser wave spawning scaled per stage (+ sudden horde surge expansion)
    const maxEnemies = this.bossSpawned
      ? Math.max(18, Math.round(this.stage.maxEnemies * 0.42))
      : inHordeSurge
        ? Math.min(165, this.stage.maxEnemies + 24)
        : this.stage.maxEnemies;
    const progress = Math.min(1, this.elapsedSeconds / this.stage.waveDuration);
    const islandNum = this.stage.islandNumber;
    const baseInterval = this.bossSpawned
      ? Math.max(1.05, 2.25 - islandNum * 0.11)
      : Math.max(0.18, 0.85 - progress * 0.45 - (islandNum - 1) * 0.045);
    const interval = inHordeSurge ? Math.max(0.14, baseInterval * 0.46) : baseInterval;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < maxEnemies) {
      this.spawnTimer = interval;
      const baseBatch = this.bossSpawned
        ? islandNum >= 5
          ? 2
          : 1
        : Math.max(1, Math.min(this.stage.spawnBatchMax, 1 + Math.floor(progress * this.stage.spawnBatchMax)));
      const batch = inHordeSurge ? baseBatch + 2 : baseBatch;
      for (let i = 0; i < batch; i++) {
        if (this.enemies.length >= maxEnemies) break;
        this.spawnWaveEnemy();
      }
    }
  }

  private triggerHordeWave(waveIdx: number) {
    const def = SurvivorEngine.HORDE_WAVE_SCHEDULE[waveIdx];
    const totalWaves = SurvivorEngine.HORDE_WAVE_SCHEDULE.length;
    const islandBonus = Math.floor(this.stage.islandNumber * 1.4) + (this.stage.islandLevelIndex - 1);
    const ringCount = def.baseRingCount + islandBonus;

    this.hordeSurgeTimer = def.surgeDuration;
    this.hordeWarningTimer = 4.2;
    this.hordeWaveTitle = `SERBUAN WAVE ${waveIdx + 1}/${totalWaves}: ${def.title}!`;
    this.screenShake = Math.max(this.screenShake, 5.5);
    soundEngine.playHordeWave();

    this.pulses.push({
      x: this.px,
      y: this.py,
      radius: 28,
      maxRadius: 340,
      color: '#FB923C',
      life: 0.65,
      maxLife: 0.65,
    });
    this.floatingTexts.push({
      x: this.px,
      y: this.py - 42,
      text: `SERBUAN WAVE ${waveIdx + 1}/${totalWaves}!`,
      color: '#FB923C',
      life: 1.8,
      isBig: true,
    });

    // Encircle player immediately so enemies suddenly flood from all sides
    const hardCap = Math.min(170, this.stage.maxEnemies + 28);
    const baseAngle = Math.random() * Math.PI * 2;
    for (let i = 0; i < ringCount; i++) {
      if (this.enemies.length >= hardCap) break;
      const angle = baseAngle + (i / ringCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const dist = 360 + Math.random() * 115;
      const x = Math.max(40, Math.min(ARENA_W - 40, this.px + Math.cos(angle) * dist));
      const y = Math.max(40, Math.min(ARENA_H - 40, this.py + Math.sin(angle) * dist));
      const kind = def.mix[i % def.mix.length];
      this.spawnWaveEnemy(kind, undefined, { x, y }, def.eliteBoost);
    }
  }

  private rollMinionTrait(progress: number, fromBossSummon: boolean, eliteBoost = 0): MinionTrait {
    const stageNum = this.stage.stageNumber;
    const baseChance =
      this.stage.eliteChance * (0.65 + progress * 0.55) + (fromBossSummon ? 0.18 : 0) + eliteBoost;
    if (Math.random() > Math.min(0.75, baseChance)) return 'normal';

    if (stageNum === 1) {
      if (progress < 0.2 && !fromBossSummon && eliteBoost <= 0) return 'normal';
      return Math.random() < 0.6 ? 'iron_defense' : 'juggernaut_hp';
    }
    if (stageNum === 2) {
      return Math.random() < 0.52 ? 'iron_defense' : 'juggernaut_hp';
    }
    const r = Math.random();
    if (r < 0.36) return 'iron_defense';
    if (r < 0.7) return 'juggernaut_hp';
    return 'berserker_atk';
  }

  private spawnWaveEnemy(
    forceKind?: Enemy['kind'],
    nearBoss?: { x: number; y: number },
    customPos?: { x: number; y: number },
    eliteBoost = 0
  ) {
    const angle = Math.random() * Math.PI * 2;
    const dist = nearBoss ? 70 + Math.random() * 65 : 510 + Math.random() * 140;
    const ox = nearBoss ? nearBoss.x : this.px;
    const oy = nearBoss ? nearBoss.y : this.py;
    const x = customPos ? customPos.x : Math.max(40, Math.min(ARENA_W - 40, ox + Math.cos(angle) * dist));
    const y = customPos ? customPos.y : Math.max(40, Math.min(ARENA_H - 40, oy + Math.sin(angle) * dist));

    const progress = Math.min(1.5, this.elapsedSeconds / this.stage.waveDuration);
    const stageNum = this.stage.stageNumber;
    const islandNum = this.stage.islandNumber;
    let kind: Enemy['kind'] = forceKind ?? 'swarmer';
    if (!forceKind) {
      const r = Math.random();
      if ((progress > 0.55 || stageNum >= 4) && r < 0.14 + islandNum * 0.01) kind = 'tank';
      else if ((progress > 0.35 || stageNum >= 3) && r < 0.34 + islandNum * 0.012) kind = 'shooter';
      else if ((progress > 0.15 || stageNum >= 2) && r < 0.58) kind = 'charger';
    }

    const minionKey = kind === 'boss' ? 'tank' : kind;
    const spriteId = this.stage.minionSet[minionKey];

    const hpBase =
      kind === 'tank' ? 96 : kind === 'shooter' ? 46 : kind === 'charger' ? 35 : 26;
    const speedBase =
      kind === 'charger' ? 148 : kind === 'tank' ? 78 : kind === 'shooter' ? 94 : 114;
    const dmgBase = kind === 'tank' ? 17 : kind === 'charger' ? 13 : 10;
    let radius = kind === 'tank' ? 22 : kind === 'shooter' ? 16 : 14;
    const color =
      kind === 'tank'
        ? '#94A3B8'
        : kind === 'shooter'
          ? '#C084FC'
          : kind === 'charger'
            ? '#FB7185'
            : this.stage.arenaAccent;

    let hp = Math.round(hpBase * this.stage.enemyHpScale * (1 + progress * 0.52));
    let speed = speedBase * this.stage.enemySpeedScale;
    let damage = Math.round(dmgBase * this.stage.enemyDmgScale);
    let xpValue = kind === 'tank' ? 18 : kind === 'shooter' ? 10 : 6;
    let pointValue = kind === 'tank' ? 10 : kind === 'shooter' ? 5 : 3;

    const trait = this.rollMinionTrait(progress, Boolean(nearBoss), eliteBoost);
    let defenseReduction = 0;

    if (trait === 'iron_defense') {
      defenseReduction = Math.min(0.58, 0.3 + islandNum * 0.025);
      hp = Math.round(hp * 1.35);
      radius += 2;
      xpValue += 4;
      pointValue += 3;
    } else if (trait === 'juggernaut_hp') {
      hp = Math.round(hp * (2.35 + islandNum * 0.08));
      radius = Math.round(radius * 1.26);
      speed *= 0.92;
      xpValue += 6;
      pointValue += 5;
    } else if (trait === 'berserker_atk') {
      damage = Math.round(damage * (1.7 + islandNum * 0.05));
      speed *= 1.24;
      hp = Math.round(hp * 1.25);
      radius += 2;
      xpValue += 5;
      pointValue += 4;
    }

    this.enemies.push({
      id: this.nextEnemyId++,
      x,
      y,
      vx: 0,
      vy: 0,
      radius,
      hp,
      maxHp: hp,
      speed,
      damage,
      color,
      kind,
      spriteId,
      trait,
      defenseReduction,
      facingX: this.px >= x ? 1 : -1,
      hurtTimer: 0,
      slowTimer: 0,
      shootCooldown: 1.1 + Math.random() * 1.3,
      xpValue,
      pointValue,
    });
  }

  private spawnBoss() {
    this.bossSpawned = true;
    this.bossWarningTimer = 3.2;
    soundEngine.playBossWarning();
    this.screenShake = 8;

    const angle = Math.random() * Math.PI * 2;
    const bx = Math.max(120, Math.min(ARENA_W - 120, this.px + Math.cos(angle) * 430));
    const by = Math.max(120, Math.min(ARENA_H - 120, this.py + Math.sin(angle) * 430));
    const id = this.nextEnemyId++;

    this.enemies.push({
      id,
      x: bx,
      y: by,
      vx: 0,
      vy: 0,
      radius: 44,
      hp: this.stage.bossHp,
      maxHp: this.stage.bossHp,
      speed: this.stage.bossSpeed,
      damage: this.stage.bossContactDmg,
      color: this.stage.bossColor,
      secondaryColor: this.stage.bossSecondary,
      kind: 'boss',
      spriteId: this.stage.bossSpriteId,
      trait: 'normal',
      defenseReduction: Math.min(0.4, 0.2 + this.stage.islandNumber * 0.02),
      facingX: this.px >= bx ? 1 : -1,
      hurtTimer: 0,
      slowTimer: 0,
      shootCooldown: 0,
      xpValue: 0,
      pointValue: this.stage.bossRewardPoints,
    });

    this.boss = {
      enemyId: id,
      state: 'chase',
      stateTimer: 1.4,
      cooldownTimer: 1.15,
      activeSkill: null,
      lastSkillType: null,
      targetX: this.px,
      targetY: this.py,
      aimAngle: 0,
      chainRemaining: 0,
      spiralStep: 0,
      curtainStep: 0,
      hazardTargets: [],
      cageCenterX: this.px,
      cageCenterY: this.py,
      cageGapAngle: 0,
      blinkX: bx,
      blinkY: by,
      enraged: false,
      overdrive: false,
      shieldHp: 0,
      maxShieldHp: 0,
      shieldTimer: 0,
      staggerTimer: 0,
      comboPending: false,
    };
  }

  private findNearestEnemy(maxRange = 680, fromX = this.px, fromY = this.py, exclude?: Set<number>): Enemy | null {
    let best: Enemy | null = null;
    let bestD2 = maxRange * maxRange;
    for (const e of this.enemies) {
      if (exclude && exclude.has(e.id)) continue;
      const dx = e.x - fromX;
      const dy = e.y - fromY;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = e;
      }
    }
    return best;
  }

  private updateWeaponsAndShields(dt: number) {
    const haste = this.getCooldownHasteMultiplier();
    const dmgScale = this.getDamageMultiplier();

    // 1. Signature Weapon
    this.signatureCooldown -= dt;
    if (this.signatureCooldown <= 0 && this.enemies.length > 0) {
      const lv = this.signatureLevel;
      const isMega = lv >= 6;
      const sig = this.pokemon.signature;
      this.signatureCooldown =
        sig.baseCooldown * haste * (isMega ? 0.62 : Math.max(0.68, 1 - (lv - 1) * 0.06));
      const dmg = Math.round(
        (this.baseAtk + sig.baseDamage) *
          (1 + (lv - 1) * 0.26) *
          (isMega ? 1.45 : 1) *
          dmgScale *
          this.specialPowerMult
      );
      this.attackPulse = 1;
      this.fireSignatureWeapon(dmg, lv, isMega);
    }

    // 2. Shared Weapons
    for (const [wId, lv] of this.weaponLevels.entries()) {
      const def = SHARED_WEAPONS.find((w) => w.id === wId)!;
      const isMega = lv >= 6;

      if (wId === 'orbital_blades') {
        this.orbitalAngle += dt * (isMega ? 4.4 : 2.6 + lv * 0.25);
        const bladeCount = isMega ? 6 : Math.min(5, 1 + lv);
        const orbitR = isMega ? 112 : 76 + lv * 6;
        const dmg = Math.round((this.baseAtk * 0.65 + def.baseDamage) * (1 + (lv - 1) * 0.24) * dmgScale);

        // Clean cooldown map
        for (const [eid, cd] of this.orbitalHitCooldowns.entries()) {
          if (cd - dt <= 0) this.orbitalHitCooldowns.delete(eid);
          else this.orbitalHitCooldowns.set(eid, cd - dt);
        }

        for (let i = 0; i < bladeCount; i++) {
          const a = this.orbitalAngle + (i / bladeCount) * Math.PI * 2;
          const bx = this.px + Math.cos(a) * orbitR;
          const by = this.py + Math.sin(a) * orbitR;
          for (const e of this.enemies) {
            if (this.orbitalHitCooldowns.has(e.id)) continue;
            const d = Math.hypot(e.x - bx, e.y - by);
            if (d < e.radius + (isMega ? 20 : 14)) {
              this.damageEnemy(e, dmg, isMega ? def.megaColor : def.color, true);
              this.orbitalHitCooldowns.set(e.id, isMega ? 0.22 : 0.35);
            }
          }
        }
        continue;
      }

      const prevCd = this.weaponCooldowns.get(wId) ?? 0;
      const nextCd = prevCd - dt;
      if (nextCd <= 0 && this.enemies.length > 0) {
        const cd = def.baseCooldown * haste * (isMega ? 0.68 : Math.max(0.7, 1 - (lv - 1) * 0.055));
        this.weaponCooldowns.set(wId, cd);
        const dmg = Math.round(
          (this.baseAtk * 0.8 + def.baseDamage) * (1 + (lv - 1) * 0.25) * (isMega ? 1.4 : 1) * dmgScale
        );
        this.fireSharedWeapon(wId, dmg, lv, isMega, isMega ? def.megaColor : def.color);
      } else {
        this.weaponCooldowns.set(wId, nextCd);
      }
    }

    // 3. Unique Defensive Skills & Passives
    const effMaxShield = this.getEffectiveMaxShield();

    // 3a. Mirror Coat Prism (reflects enemy bullets back + prism melee bump)
    const mirrorLv = this.shieldLevels.get('forcefield') ?? 0;
    if (mirrorLv > 0) {
      const isMega = mirrorLv >= 6;
      const prismCount = isMega ? 4 : mirrorLv >= 3 ? 3 : 2;
      const orbitR = this.pRadius + 32;
      const spinRate = isMega ? 2.1 : 1.45;
      for (const [eid, cd] of this.mirrorHitCooldowns) {
        if (cd - dt <= 0) this.mirrorHitCooldowns.delete(eid);
        else this.mirrorHitCooldowns.set(eid, cd - dt);
      }

      for (let i = 0; i < prismCount; i++) {
        const a = this.elapsedSeconds * spinRate + (i / prismCount) * Math.PI * 2;
        const mx = this.px + Math.cos(a) * orbitR;
        const my = this.py + Math.sin(a) * orbitR;

        // Melee contact bounce against Mirror Prism
        for (const e of this.enemies) {
          if (this.mirrorHitCooldowns.has(e.id)) continue;
          const dist = Math.hypot(e.x - mx, e.y - my);
          if (dist <= e.radius + 14 && dist > 0) {
            this.mirrorHitCooldowns.set(e.id, 0.35);
            const bumpDmg = Math.round((12 + this.baseAtk * 0.55) * (1 + (mirrorLv - 1) * 0.25) * dmgScale);
            this.damageEnemy(e, bumpDmg, isMega ? '#38BDF8' : '#F472B6', false);
            if (e.kind !== 'boss') {
              e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + ((e.x - mx) / dist) * 26));
              e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + ((e.y - my) / dist) * 26));
            }
          }
        }
      }
    }

    // 3b. Substitute Decoy Doll (spawns plush decoys that taunt enemies away & absorb hits)
    const dollLv = this.shieldLevels.get('aegis_bubble') ?? 0;
    if (dollLv > 0) {
      const isMega = dollLv >= 6;
      const maxDolls = isMega ? 3 : dollLv >= 4 ? 2 : 1;
      this.dollSpawnTimer -= dt;
      if (this.dollSpawnTimer <= 0) {
        this.dollSpawnTimer = isMega ? 4.2 : Math.max(4.8, 7.2 - dollLv * 0.4);
        if (this.substituteDolls.length < maxDolls) {
          this.spawnSubstituteDoll(dollLv, dmgScale);
        }
      }
    }
    this.updateSubstituteDolls(dt);

    // 3c. Wobbuffet Counter Stance (proactive trigger if idle & surrounded; reactive trigger in damagePlayer)
    const counterLv = this.shieldLevels.get('repulsor_pulse') ?? 0;
    if (counterLv > 0) {
      if (this.counterReadyTimer <= 0) {
        this.counterIdleTimer += dt;
        if (this.counterIdleTimer >= 4.4) {
          const closeEnemy = this.findNearestEnemy(150);
          if (closeEnemy) {
            this.triggerWobbuffetCounter(counterLv, 20, closeEnemy, dmgScale);
          }
        }
      } else {
        this.counterIdleTimer = 0;
      }
    }

    // 4. Mini Guardian Companion Pokémon (intercepts projectiles + heals Shield/HP)
    const guardianLv = this.shieldLevels.get('mini_guardian') ?? 0;
    if (guardianLv > 0) {
      const isMega = guardianLv >= 6;
      this.guardianZapTimer -= dt;
      if (this.guardianZapTimer <= 0 && this.enemyProjectiles.length > 0) {
        const range = isMega ? 240 : 160 + guardianLv * 12;
        const maxIntercepts = isMega ? 3 : 1;
        let zapped = 0;
        for (let idx = this.enemyProjectiles.length - 1; idx >= 0 && zapped < maxIntercepts; idx--) {
          const ep = this.enemyProjectiles[idx];
          if (Math.hypot(ep.x - this.px, ep.y - this.py) <= range) {
            const gAngle = -this.elapsedSeconds * 1.9 + Math.PI * 0.5 + (zapped % 2) * Math.PI;
            const gx = this.px + Math.cos(gAngle) * 56;
            const gy = this.py + Math.sin(gAngle) * 56 - 6;
            this.bolts.push({
              points: this.makeJaggedLine(gx, gy, ep.x, ep.y),
              color: isMega ? '#FDE047' : '#F472B6',
              life: 0.16,
              width: 2,
            });
            this.enemyProjectiles.splice(idx, 1);
            zapped++;
          }
        }
        if (zapped > 0) {
          soundEngine.playZap();
          this.guardianZapTimer = isMega ? 0.18 : Math.max(0.26, 0.55 - guardianLv * 0.05);
        }
      }

      this.guardianHealTimer -= dt;
      if (this.guardianHealTimer <= 0) {
        this.guardianHealTimer = isMega ? 2.4 : 3.6;
        const shieldBoost = isMega ? 18 : 6 + guardianLv * 2;
        const hpBoost = isMega ? 14 : 4 + guardianLv * 2;
        this.shield = Math.min(effMaxShield, this.shield + shieldBoost);
        this.hp = Math.min(this.getEffectiveMaxHp(), this.hp + hpBoost);
      }
    }

    // 5. Ferro-Seed Guard (spawns 1 mini protective Pokémon with 10 HP every 3s, max 8 active)
    const thornLv = this.shieldLevels.get('thorn_spire') ?? 0;
    if (thornLv > 0) {
      const isMega = thornLv >= 6;
      const maxProtectors = 8;
      this.ferroSpawnTimer -= dt;
      if (this.ferroSpawnTimer <= 0) {
        this.ferroSpawnTimer = 3.0;
        if (this.miniProtectors.length < maxProtectors) {
          const protectorDmg = Math.round((15 + this.baseAtk * 0.68) * (1 + (thornLv - 1) * 0.26) * dmgScale);
          const angle = Math.random() * Math.PI * 2;
          const dist = 46 + Math.random() * 28;
          this.miniProtectors.push({
            id: this.nextMiniProtectorId++,
            x: Math.max(40, Math.min(ARENA_W - 40, this.px + Math.cos(angle) * dist)),
            y: Math.max(40, Math.min(ARENA_H - 40, this.py + Math.sin(angle) * dist)),
            radius: isMega ? 12 : 10,
            damage: protectorDmg,
            isMega,
            hp: 10,
            maxHp: 10,
            wanderAngle: Math.random() * Math.PI * 2,
            wanderRadius: 50 + Math.random() * 65,
            wanderTimer: 0.8 + Math.random() * 1.3,
            facingX: Math.cos(angle) >= 0 ? 1 : -1,
            hurtTimer: 0,
            contactInvuln: 0,
            hitCooldowns: new Map(),
          });
        }
      }
    }

    // 6. Glacier Iceberg Wall (erects physical Iceberg Pillars blocking paths & shattering shots)
    const iceWallLv = this.shieldLevels.get('chrono_frost_aura') ?? 0;
    if (iceWallLv > 0) {
      const isMega = iceWallLv >= 6;
      this.iceWallTimer -= dt;
      if (this.iceWallTimer <= 0) {
        this.iceWallTimer = isMega ? 4.2 : Math.max(5.0, 7.0 - iceWallLv * 0.35);
        const pillarCount = isMega ? 18 : Math.min(5, 2 + Math.ceil(iceWallLv * 0.6));
        const maxCap = isMega ? 18 : 10;
        const nearest = this.findNearestEnemy(500);
        const baseAim = nearest
          ? Math.atan2(nearest.y - this.py, nearest.x - this.px)
          : Math.atan2(this.facingY, this.facingX);
        const wallDist = isMega ? 148 : 98;
        const span = Math.PI * 0.95;

        if (isMega) {
          this.icePillars = [];
        }

        for (let i = 0; i < pillarCount; i++) {
          if (this.icePillars.length >= maxCap) this.icePillars.shift();
          const a = isMega
            ? baseAim + (i / pillarCount) * Math.PI * 2
            : pillarCount === 1
              ? baseAim
              : baseAim + (i / (pillarCount - 1) - 0.5) * span;
          const px = Math.max(55, Math.min(ARENA_W - 55, this.px + Math.cos(a) * wallDist));
          const py = Math.max(55, Math.min(ARENA_H - 55, this.py + Math.sin(a) * wallDist));
          const maxHp = Math.round((45 + iceWallLv * 22) * (isMega ? 2.1 : 1));
          const pillarDmg = isMega
            ? Math.round((24 + this.baseAtk * 0.92) * (1 + (iceWallLv - 1) * 0.25) * dmgScale)
            : Math.round((14 + this.baseAtk * 0.55) * (1 + (iceWallLv - 1) * 0.22) * dmgScale);
          this.icePillars.push({
            id: this.nextSubEntityId++,
            x: px,
            y: py,
            radius: isMega ? 24 : 18,
            hp: maxHp,
            maxHp,
            life: isMega ? 6.5 : 5.0,
            maxLife: isMega ? 6.5 : 5.0,
            hurtTimer: 0,
            isMega,
            damage: pillarDmg,
            contactCooldowns: new Map(),
          });
        }
      }
    }
    this.updateIcePillars(dt);

    // 7. Comfey Floral Rescue (drops healing flower blossoms that restore HP/Shield & boost speed)
    const floralLv = this.shieldLevels.get('vampiric_siphon') ?? 0;
    if (floralLv > 0) {
      const isMega = floralLv >= 6;
      const maxBlossoms = isMega ? 3 : 2;
      this.blossomSpawnTimer -= dt;
      if (this.blossomSpawnTimer <= 0) {
        this.blossomSpawnTimer = isMega ? 5.2 : Math.max(6.0, 9.2 - floralLv * 0.55);
        if (this.healingBlossoms.length < maxBlossoms) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 75 + Math.random() * 110;
          this.healingBlossoms.push({
            id: this.nextSubEntityId++,
            x: Math.max(55, Math.min(ARENA_W - 55, this.px + Math.cos(ang) * dist)),
            y: Math.max(55, Math.min(ARENA_H - 55, this.py + Math.sin(ang) * dist)),
            life: 10,
            maxLife: 10,
            healHp: isMega ? 20 : 6 + floralLv * 2,
            healShield: isMega ? 14 : 4 + Math.floor(floralLv * 1.5),
            isMega,
            bobOffset: Math.random() * Math.PI * 2,
          });
        }
      }
    }
    this.updateHealingBlossoms(dt);

    // 8. Klefki Trick Room Totem (plants warp beacon slowing enemy bullets & anchoring chargers)
    const totemLv = this.shieldLevels.get('guardian_mine') ?? 0;
    if (totemLv > 0) {
      const isMega = totemLv >= 6;
      const maxTotems = isMega || totemLv >= 4 ? 2 : 1;
      this.totemSpawnTimer -= dt;
      if (this.totemSpawnTimer <= 0) {
        this.totemSpawnTimer = isMega ? 4.5 : 5.8;
        if (this.gravityTotems.length < maxTotems) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 65 + Math.random() * 55;
          this.gravityTotems.push({
            id: this.nextSubEntityId++,
            x: Math.max(60, Math.min(ARENA_W - 60, this.px + Math.cos(ang) * dist)),
            y: Math.max(60, Math.min(ARENA_H - 60, this.py + Math.sin(ang) * dist)),
            radius: isMega ? 245 : 150 + totemLv * 14,
            life: isMega ? 9.5 : 8.0,
            maxLife: isMega ? 9.5 : 8.0,
            isMega,
            zapTimer: 0.7,
            damage: Math.round((12 + this.baseAtk * 0.5) * (1 + (totemLv - 1) * 0.24) * dmgScale),
          });
        }
      }
    }
    this.updateGravityTotems(dt);
  }

  private spawnSubstituteDoll(dollLv: number, dmgScale = this.getDamageMultiplier()) {
    const isMega = dollLv >= 6;
    const ang = Math.random() * Math.PI * 2;
    const dist = 65 + Math.random() * 55;
    const maxHp = Math.round((75 + dollLv * 38) * (isMega ? 1.5 : 1));
    this.substituteDolls.push({
      id: this.nextSubEntityId++,
      x: Math.max(55, Math.min(ARENA_W - 55, this.px + Math.cos(ang) * dist)),
      y: Math.max(55, Math.min(ARENA_H - 55, this.py + Math.sin(ang) * dist)),
      radius: isMega ? 18 : 15,
      hp: maxHp,
      maxHp,
      life: isMega ? 9.5 : 8.0,
      maxLife: isMega ? 9.5 : 8.0,
      tauntRadius: isMega ? 310 : 220 + dollLv * 14,
      hurtTimer: 0,
      isMega,
      damage: Math.round((18 + this.baseAtk * 0.85) * (1 + (dollLv - 1) * 0.26) * dmgScale),
      hitCooldowns: new Map(),
    });
  }

  private updateSubstituteDolls(dt: number) {
    for (let i = this.substituteDolls.length - 1; i >= 0; i--) {
      const d = this.substituteDolls[i];
      d.life -= dt;
      if (d.hurtTimer > 0) d.hurtTimer -= dt;
      for (const [eid, cd] of d.hitCooldowns) {
        if (cd - dt <= 0) d.hitCooldowns.delete(eid);
        else d.hitCooldowns.set(eid, cd - dt);
      }

      if (d.hp <= 0 || d.life <= 0) {
        const blastR = d.isMega ? 145 : 105;
        this.pulses.push({
          x: d.x,
          y: d.y,
          radius: 14,
          maxRadius: blastR,
          color: d.isMega ? '#34D399' : '#22C55E',
          life: 0.34,
          maxLife: 0.34,
          style: 'repulsor',
        });
        for (const e of this.enemies) {
          const dx = e.x - d.x;
          const dy = e.y - d.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= blastR + e.radius) {
            this.damageEnemy(e, d.damage, '#4ADE80', false);
            e.slowTimer = Math.max(e.slowTimer, 1.4);
            if (e.kind !== 'boss' && dist > 0) {
              e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + (dx / dist) * 68));
              e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + (dy / dist) * 68));
            }
          }
        }
        this.substituteDolls.splice(i, 1);
      }
    }
  }

  private updateIcePillars(dt: number) {
    for (let i = this.icePillars.length - 1; i >= 0; i--) {
      const p = this.icePillars[i];
      p.life -= dt;
      if (p.hurtTimer > 0) p.hurtTimer -= dt;
      for (const [eid, cd] of p.contactCooldowns) {
        if (cd - dt <= 0) p.contactCooldowns.delete(eid);
        else p.contactCooldowns.set(eid, cd - dt);
      }
      if (p.hp <= 0 || p.life <= 0) {
        soundEngine.playIceShatter();
        const novaR = p.isMega ? 135 : 82;
        this.pulses.push({
          x: p.x,
          y: p.y,
          radius: 10,
          maxRadius: novaR,
          color: '#7DD3FC',
          life: 0.32,
          maxLife: 0.32,
          style: 'star',
        });
        for (const e of this.enemies) {
          if (Math.hypot(e.x - p.x, e.y - p.y) <= novaR + e.radius) {
            e.slowTimer = Math.max(e.slowTimer, p.isMega ? 3.2 : 1.7);
            this.damageEnemy(e, p.damage, '#7DD3FC', false);
          }
        }
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + Math.random() * 0.4;
          const spd = 65 + Math.random() * 65;
          this.particles.push({
            x: p.x,
            y: p.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 3.5,
            color: '#E0F2FE',
            life: 0.36,
            maxLife: 0.36,
          });
        }
        this.icePillars.splice(i, 1);
      }
    }
  }

  private updateHealingBlossoms(dt: number) {
    const effMaxHp = this.getEffectiveMaxHp();
    const effMaxShield = this.getEffectiveMaxShield();
    for (let i = this.healingBlossoms.length - 1; i >= 0; i--) {
      const b = this.healingBlossoms[i];
      b.life -= dt;
      const dx = this.px - b.x;
      const dy = this.py - b.y;
      const d = Math.hypot(dx, dy);
      if (d < 105 && d > 1) {
        b.x += (dx / d) * 185 * dt;
        b.y += (dy / d) * 185 * dt;
      }
      if (d <= this.pRadius + 24) {
        this.hp = Math.min(effMaxHp, this.hp + b.healHp);
        this.shield = Math.min(effMaxShield, this.shield + b.healShield);
        this.tailwindTimer = b.isMega ? 3.5 : 2.6;
        soundEngine.playPickup('heal');
        this.floatingTexts.push({
          x: this.px,
          y: this.py - 28,
          text: `+${b.healHp} HP  TAILWIND!`,
          color: '#4ADE80',
          life: 0.85,
        });
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          this.particles.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(a) * 85,
            vy: Math.sin(a) * 85,
            size: 3.5,
            color: k % 2 === 0 ? '#FB7185' : '#4ADE80',
            life: 0.38,
            maxLife: 0.38,
          });
        }
        this.healingBlossoms.splice(i, 1);
        continue;
      }
      if (b.life <= 0) {
        this.healingBlossoms.splice(i, 1);
      }
    }
  }

  private updateGravityTotems(dt: number) {
    for (let i = this.gravityTotems.length - 1; i >= 0; i--) {
      const t = this.gravityTotems[i];
      t.life -= dt;
      t.zapTimer -= dt;
      if (t.zapTimer <= 0) {
        t.zapTimer = t.isMega ? 0.55 : 0.85;
        for (const e of this.enemies) {
          if (Math.hypot(e.x - t.x, e.y - t.y) <= t.radius * 0.52 + e.radius) {
            this.damageEnemy(e, t.damage, t.isMega ? '#FACC15' : '#A78BFA', false);
          }
        }
      }
      if (t.life <= 0) {
        this.gravityTotems.splice(i, 1);
      }
    }
  }

  private triggerWobbuffetCounter(
    counterLv: number,
    rawIncomingDmg: number,
    attacker?: Enemy,
    dmgScale = this.getDamageMultiplier()
  ) {
    const isMega = counterLv >= 6;
    this.counterReadyTimer = isMega ? 1.85 : Math.max(2.1, 3.6 - counterLv * 0.25);
    this.counterIdleTimer = 0;
    this.counterFlashTimer = 0.45;
    soundEngine.playCounterSlam();
    const nearest = attacker ?? this.findNearestEnemy(260);
    this.counterFlashAngle = nearest
      ? Math.atan2(nearest.y - this.py, nearest.x - this.px)
      : Math.atan2(this.facingY, this.facingX);

    const rad = isMega ? 235 : 145 + counterLv * 14;
    const counterDmg = Math.round(
      ((22 + this.baseAtk * 1.05) * (1 + (counterLv - 1) * 0.26) + rawIncomingDmg * (isMega ? 1.8 : 1.15)) *
        dmgScale
    );

    this.pulses.push({
      x: this.px,
      y: this.py,
      radius: 18,
      maxRadius: rad,
      color: isMega ? '#A855F7' : '#60A5FA',
      life: 0.36,
      maxLife: 0.36,
      style: 'repulsor',
    });

    this.floatingTexts.push({
      x: this.px,
      y: this.py - 34,
      text: 'COUNTER!',
      color: '#FDE047',
      life: 0.75,
      isBig: true,
    });

    for (const e of this.enemies) {
      const dx = e.x - this.px;
      const dy = e.y - this.py;
      const d = Math.hypot(dx, dy);
      if (d <= rad + e.radius && d > 0) {
        this.damageEnemy(e, counterDmg, isMega ? '#A855F7' : '#60A5FA', true);
        const push = e.kind === 'boss' ? 24 : isMega ? 130 : 90;
        e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + (dx / d) * push));
        e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + (dy / d) * push));
        e.slowTimer = Math.max(e.slowTimer, isMega ? 1.8 : 1.1);
      }
    }
  }

  private fireSignatureWeapon(dmg: number, lv: number, isMega: boolean) {
    const sig = this.pokemon.signature;
    const color = isMega ? sig.megaColor : sig.color;
    const nearest = this.findNearestEnemy(680);
    const baseAngle = nearest
      ? Math.atan2(nearest.y - this.py, nearest.x - this.px)
      : Math.atan2(this.facingY, this.facingX);

    switch (sig.pattern) {
      case 'chain':
      case 'discharge': {
        // Chain lightning / Discharge storm
        soundEngine.playZap();
        const chains = isMega ? 7 : 2 + lv;
        if (sig.pattern === 'discharge') {
          const forks = isMega ? 8 : 3 + lv;
          for (let i = 0; i < forks; i++) {
            const target = this.enemies[Math.floor(Math.random() * this.enemies.length)];
            if (!target) break;
            this.damageEnemy(target, dmg, color, true);
            this.bolts.push({
              points: this.makeJaggedLine(this.px, this.py, target.x, target.y),
              color,
              life: 0.22,
              width: isMega ? 3.5 : 2.2,
            });
          }
        } else {
          const visited = new Set<number>();
          let cx = this.px;
          let cy = this.py;
          for (let i = 0; i < chains; i++) {
            const nxt = this.findNearestEnemy(380, cx, cy, visited);
            if (!nxt) break;
            visited.add(nxt.id);
            this.damageEnemy(nxt, dmg, color, true);
            if (isMega) nxt.slowTimer = 0.6;
            this.bolts.push({
              points: this.makeJaggedLine(cx, cy, nxt.x, nxt.y),
              color: isMega && i % 2 === 1 ? '#FACC15' : color,
              life: 0.2,
              width: isMega ? 3.4 : 2.3,
            });
            cx = nxt.x;
            cy = nxt.y;
          }
        }
        break;
      }

      case 'lash':
      case 'crescent':
      case 'cross': {
        soundEngine.playSwordSlash();
        const count = sig.pattern === 'cross' ? (isMega ? 4 : 2) : isMega ? 6 : 1 + Math.floor(lv / 2);
        for (let i = 0; i < count; i++) {
          const a =
            sig.pattern === 'lash' && isMega
              ? (i / count) * Math.PI * 2
              : baseAngle + (i - (count - 1) / 2) * 0.35;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 440,
            vy: Math.sin(a) * 440,
            radius: isMega ? 24 : 16,
            damage: dmg,
            color,
            life: 0.62,
            maxLife: 0.62,
            pierce: 99,
            hitIds: new Set(),
            kind: 'lash',
            spinAngle: a,
          });
        }
        break;
      }

      case 'fan':
      case 'shuriken':
      case 'sweep': {
        soundEngine.playShoot(sig.pattern === 'shuriken' ? 'bolt' : 'laser');
        const count = isMega ? 7 : 2 + lv;
        const spread = sig.pattern === 'sweep' ? 0.65 : 0.45;
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (i - (count - 1) / 2) * (spread / Math.max(1, count - 1)) * 2;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * (sig.pattern === 'shuriken' ? 540 : 420),
            vy: Math.sin(a) * (sig.pattern === 'shuriken' ? 540 : 420),
            radius: isMega ? 13 : 9,
            damage: dmg,
            color,
            life: 0.95,
            maxLife: 0.95,
            pierce: isMega ? 5 : 2,
            hitIds: new Set(),
            kind: sig.pattern === 'shuriken' ? 'shuriken' : 'bolt',
            visualStyle: sig.pattern === 'fan' || sig.pattern === 'sweep' ? 'flame' : undefined,
            spinAngle: 0,
            trail: [],
          });
        }
        break;
      }

      case 'cannon':
      case 'piercer':
      case 'lance':
      case 'ascent':
      case 'barrage': {
        soundEngine.playShoot('laser');
        const count = isMega ? 4 : Math.min(3, 1 + Math.floor(lv / 2));
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (i - (count - 1) / 2) * 0.22;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 560,
            vy: Math.sin(a) * 560,
            radius: isMega ? 18 : 12,
            damage: dmg,
            color,
            life: 1.15,
            maxLife: 1.15,
            pierce: isMega ? 10 : 4,
            hitIds: new Set(),
            kind: 'orb',
            splashRadius: sig.pattern === 'cannon' || sig.pattern === 'lance' ? (isMega ? 95 : 55) : 0,
            trail: [],
          });
        }
        break;
      }

      case 'pulse':
      case 'quake':
      case 'void': {
        soundEngine.playShoot('rocket');
        const rad = isMega ? 210 : 115 + lv * 15;
        const cx = sig.pattern === 'pulse' && nearest ? nearest.x : this.px;
        const cy = sig.pattern === 'pulse' && nearest ? nearest.y : this.py;
        this.pulses.push({
          x: cx,
          y: cy,
          radius: 16,
          maxRadius: rad,
          color,
          life: 0.38,
          maxLife: 0.38,
          style: sig.pattern === 'quake' ? 'repulsor' : 'default',
        });
        for (const e of this.enemies) {
          if (Math.hypot(e.x - cx, e.y - cy) <= rad + e.radius) {
            this.damageEnemy(e, dmg, color, true);
            if (sig.pattern === 'void' || isMega) e.slowTimer = 1.0;
          }
        }
        break;
      }

      case 'meteor':
      case 'judgment': {
        soundEngine.playShoot('rocket');
        const strikes = isMega ? 7 : 2 + lv;
        for (let i = 0; i < strikes; i++) {
          const target =
            this.enemies.length > 0
              ? this.enemies[Math.floor(Math.random() * this.enemies.length)]
              : null;
          const tx = target ? target.x + (Math.random() - 0.5) * 40 : this.px + (Math.random() - 0.5) * 280;
          const ty = target ? target.y + (Math.random() - 0.5) * 40 : this.py + (Math.random() - 0.5) * 280;
          const rad = isMega ? 90 : 58;
          this.pulses.push({
            x: tx,
            y: ty,
            radius: 10,
            maxRadius: rad,
            color,
            life: 0.36,
            maxLife: 0.36,
            style: 'star',
          });
          for (const e of this.enemies) {
            if (Math.hypot(e.x - tx, e.y - ty) <= rad + e.radius) {
              this.damageEnemy(e, dmg, color, true);
            }
          }
        }
        break;
      }

      case 'volley':
      case 'curse': {
        soundEngine.playShoot('bolt');
        const count = isMega ? 8 : 2 + lv;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 340,
            vy: Math.sin(a) * 340,
            radius: isMega ? 11 : 8,
            damage: dmg,
            color,
            life: 1.45,
            maxLife: 1.45,
            pierce: 1,
            hitIds: new Set(),
            kind: 'rocket',
            visualStyle: sig.pattern === 'volley' ? 'star' : 'shadow',
            splitOnHit: sig.pattern === 'curse',
            trail: [],
          });
        }
        break;
      }
    }
  }

  private fireSharedWeapon(wId: SharedWeaponId, dmg: number, lv: number, isMega: boolean, color: string) {
    const nearest = this.findNearestEnemy(680);
    const angle = nearest
      ? Math.atan2(nearest.y - this.py, nearest.x - this.px)
      : Math.atan2(this.facingY, this.facingX);

    if (wId === 'boomerang') {
      soundEngine.playShoot('bolt');
      const count = isMega ? 4 : Math.min(3, 1 + Math.floor(lv / 2));
      for (let i = 0; i < count; i++) {
        const a = angle + (i - (count - 1) / 2) * 0.45;
        this.playerProjectiles.push({
          x: this.px,
          y: this.py,
          vx: Math.cos(a) * 460,
          vy: Math.sin(a) * 460,
          radius: isMega ? 18 : 13,
          damage: dmg,
          color,
          life: 1.8,
          maxLife: 1.8,
          pierce: 99,
          hitIds: new Set(),
          kind: 'boomerang',
          returnPhase: false,
          spinAngle: 0,
        });
      }
    } else if (wId === 'rockets') {
      soundEngine.playShoot('rocket');
      const count = isMega ? 6 : 1 + Math.floor((lv + 1) / 2);
      for (let i = 0; i < count; i++) {
        const a = angle + (i - (count - 1) / 2) * 0.35;
        this.playerProjectiles.push({
          x: this.px,
          y: this.py,
          vx: Math.cos(a) * 320,
          vy: Math.sin(a) * 320,
          radius: isMega ? 11 : 8,
          damage: dmg,
          color,
          life: 1.9,
          maxLife: 1.9,
          pierce: 1,
          hitIds: new Set(),
          kind: 'rocket',
          splashRadius: isMega ? 85 : 48,
        });
      }
    } else if (wId === 'sky_thunder') {
      // Close-range Sacred Sword Slash around the player
      soundEngine.playSwordSlash();
      const closeTarget = this.findNearestEnemy(240);
      const aimAngle = closeTarget
        ? Math.atan2(closeTarget.y - this.py, closeTarget.x - this.px)
        : Math.atan2(this.facingY, this.facingX);
      const slashRadius = isMega ? 156 : 112 + lv * 8;
      const slashCount = isMega ? 2 : lv >= 4 ? 2 : 1;

      for (let sIdx = 0; sIdx < slashCount; sIdx++) {
        const arcSpan = isMega ? Math.PI * 1.95 : Math.PI * 0.85;
        const centerAngle = sIdx === 0 ? aimAngle : aimAngle + Math.PI;
        const flipSwing = sIdx % 2 === 0 ? 1 : -1;
        this.swordSlashes.push({
          x: this.px,
          y: this.py,
          radius: slashRadius,
          startAngle: centerAngle - (arcSpan / 2) * flipSwing,
          endAngle: centerAngle + (arcSpan / 2) * flipSwing,
          color,
          life: 0.24,
          maxLife: 0.24,
          isMega,
        });
      }

      const halfArc = isMega ? Math.PI : Math.PI * 0.52;
      for (const e of this.enemies) {
        const dx = e.x - this.px;
        const dy = e.y - this.py;
        const d = Math.hypot(dx, dy);
        if (d <= slashRadius + e.radius) {
          let inArc = isMega || slashCount >= 2;
          if (!inArc && d > 0) {
            let diff = Math.atan2(dy, dx) - aimAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            inArc = Math.abs(diff) <= halfArc;
          }
          if (inArc) {
            this.damageEnemy(e, dmg, color, true);
            if (e.kind !== 'boss' && d > 0) {
              const knock = isMega ? 52 : 30;
              e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + (dx / d) * knock));
              e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + (dy / d) * knock));
            }
          }
        }
      }
    } else if (wId === 'magma_flask') {
      const count = isMega ? 3 : 1 + Math.floor(lv / 3);
      const nearbyEnemies = this.enemies.filter((e) => Math.hypot(e.x - this.px, e.y - this.py) <= 420);
      const flightTime = 0.72;
      let primaryAngle = angle;

      for (let i = 0; i < count; i++) {
        const t =
          nearbyEnemies.length > 0
            ? nearbyEnemies[Math.floor(Math.random() * nearbyEnemies.length)]
            : this.enemies[Math.floor(Math.random() * this.enemies.length)];
        const spreadOffset = (i - (count - 1) / 2) * 0.45;
        const fallbackA = angle + spreadOffset;
        const rawTx = t ? t.x + (count > 1 ? (Math.random() - 0.5) * 44 : 0) : this.px + Math.cos(fallbackA) * 185;
        const rawTy = t ? t.y + (count > 1 ? (Math.random() - 0.5) * 44 : 0) : this.py + Math.sin(fallbackA) * 185;
        const a = Math.atan2(rawTy - this.py, rawTx - this.px);
        if (i === 0) primaryAngle = a;

        const dist = Math.max(70, Math.min(310, Math.hypot(rawTx - this.px, rawTy - this.py)));
        const targetX = Math.max(55, Math.min(ARENA_W - 55, this.px + Math.cos(a) * dist));
        const targetY = Math.max(55, Math.min(ARENA_H - 55, this.py + Math.sin(a) * dist));
        const startX = this.px + Math.cos(a) * 14;
        const startY = this.py + Math.sin(a) * 14;

        this.playerProjectiles.push({
          x: startX,
          y: startY,
          vx: (targetX - startX) / flightTime,
          vy: (targetY - startY) / flightTime,
          radius: isMega ? 13 : 11,
          damage: dmg,
          color,
          life: flightTime,
          maxLife: flightTime,
          pierce: 1,
          hitIds: new Set(),
          kind: 'flask',
          startX,
          startY,
          targetX,
          targetY,
          spinAngle: Math.random() * Math.PI * 2,
          splashRadius: isMega ? 105 : 64 + lv * 5,
        });
      }

      // Trigger Pokémon throw swing motion & launch sparks
      soundEngine.playShoot('rocket');
      this.magmaThrowTimer = 0.36;
      this.magmaThrowAngle = primaryAngle;
      for (let s = 0; s < 5; s++) {
        const sa = primaryAngle + (Math.random() - 0.5) * 0.7;
        const spd = 70 + Math.random() * 80;
        this.particles.push({
          x: this.px + Math.cos(primaryAngle) * 16,
          y: this.py + Math.sin(primaryAngle) * 16 - 10,
          vx: Math.cos(sa) * spd,
          vy: Math.sin(sa) * spd - 25,
          size: 3 + Math.random() * 1.8,
          color: s % 2 === 0 ? '#FEF08A' : '#FB923C',
          life: 0.24,
          maxLife: 0.24,
        });
      }
    } else if (wId === 'twin_laser') {
      soundEngine.playShoot('laser');
      const count = isMega ? 4 : 2;
      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 14;
        this.playerProjectiles.push({
          x: this.px + perpX * offset,
          y: this.py + perpY * offset,
          vx: Math.cos(angle) * 760,
          vy: Math.sin(angle) * 760,
          radius: isMega ? 9 : 6,
          damage: dmg,
          color,
          life: 0.85,
          maxLife: 0.85,
          pierce: isMega ? 6 : 2 + Math.floor(lv / 2),
          hitIds: new Set(),
          kind: 'bolt',
        });
      }
    } else if (wId === 'cluster_bomb') {
      const count = isMega ? 3 : lv >= 4 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const t = this.enemies[Math.floor(Math.random() * this.enemies.length)];
        const ang = t ? Math.atan2(t.y - this.py, t.x - this.px) + (i - (count - 1) / 2) * 0.45 : angle + i * 1.1;
        const dropDist = t ? Math.min(180, Math.max(55, Math.hypot(t.x - this.px, t.y - this.py) * 0.75)) : 80;
        this.bombs.push({
          x: Math.max(50, Math.min(ARENA_W - 50, this.px + Math.cos(ang) * dropDist)),
          y: Math.max(50, Math.min(ARENA_H - 50, this.py + Math.sin(ang) * dropDist)),
          fuse: 1.5,
          maxFuse: 1.5,
          blastRadius: isMega ? 130 : 88 + lv * 6,
          damage: dmg,
          kind: 'cluster',
          isMega,
          armedDelay: 0.2,
        });
      }
    } else if (wId === 'mini_attacker') {
      soundEngine.playShoot('bolt');
      const buddyCount = lv;
      const orbitR = 48 + Math.min(10, (buddyCount - 1) * 2);
      for (let b = 0; b < buddyCount; b++) {
        const buddyAngle = this.elapsedSeconds * 2.2 + (b / buddyCount) * Math.PI * 2;
        const bx = this.px + Math.cos(buddyAngle) * orbitR;
        const by = this.py + Math.sin(buddyAngle) * orbitR - 8;
        const target = this.findNearestEnemy(620, bx, by);
        const fireAngle = target ? Math.atan2(target.y - by, target.x - bx) : angle;
        const shots = isMega ? 2 : 1;
        for (let s = 0; s < shots; s++) {
          const spreadA = fireAngle + (s - (shots - 1) / 2) * 0.16;
          this.playerProjectiles.push({
            x: bx,
            y: by,
            vx: Math.cos(spreadA) * 540,
            vy: Math.sin(spreadA) * 540,
            radius: isMega ? 9 : 7,
            damage: dmg,
            color,
            life: 1.15,
            maxLife: 1.15,
            pierce: isMega ? 3 : 1,
            hitIds: new Set(),
            kind: 'rocket',
            visualStyle: 'star',
            trail: [],
          });
        }
      }
    } else if (wId === 'plasma_whip') {
      soundEngine.playSwordSlash();
      const count = isMega ? 6 : 1 + Math.floor(lv / 2);
      for (let i = 0; i < count; i++) {
        const a = isMega ? (i / count) * Math.PI * 2 : angle + (i - (count - 1) / 2) * 0.42;
        this.playerProjectiles.push({
          x: this.px,
          y: this.py,
          vx: Math.cos(a) * 460,
          vy: Math.sin(a) * 460,
          radius: isMega ? 28 : 19 + lv,
          damage: dmg,
          color,
          life: 0.56,
          maxLife: 0.56,
          pierce: 99,
          hitIds: new Set(),
          kind: 'lash',
          spinAngle: a,
        });
      }
    } else if (wId === 'frost_nova_orb') {
      // Snorunt Cryo Buddy shoots chilling cryo ice shard bolts (+1 buddy per level)
      soundEngine.playShoot('cryo');
      const buddyCount = lv;
      const orbitR = 58 + Math.min(10, (buddyCount - 1) * 2);
      for (let b = 0; b < buddyCount; b++) {
        const buddyAngle = -this.elapsedSeconds * 1.85 + Math.PI * 0.95 + (b / buddyCount) * Math.PI * 2;
        const bx = this.px + Math.cos(buddyAngle) * orbitR;
        const by = this.py + Math.sin(buddyAngle) * orbitR - 6;
        const target = this.findNearestEnemy(640, bx, by);
        const fireAngle = target ? Math.atan2(target.y - by, target.x - bx) : angle;
        const shots = isMega ? 2 : lv >= 5 ? 2 : 1;
        for (let s = 0; s < shots; s++) {
          const spreadA = fireAngle + (s - (shots - 1) / 2) * 0.14;
          this.playerProjectiles.push({
            x: bx,
            y: by,
            vx: Math.cos(spreadA) * 520,
            vy: Math.sin(spreadA) * 520,
            radius: isMega ? 10 : 8,
            damage: dmg,
            color,
            life: 1.2,
            maxLife: 1.2,
            pierce: isMega ? 4 : 1 + Math.floor(lv / 2),
            hitIds: new Set(),
            kind: 'bolt',
            visualStyle: 'cryo',
            slowDuration: isMega ? 2.2 : 1.35,
            trail: [],
          });
        }
      }
    }
  }

  private makeJaggedLine(x1: number, y1: number, x2: number, y2: number) {
    const pts = [{ x: x1, y: y1 }];
    const segments = 5;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      pts.push({
        x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 26,
        y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 26,
      });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  }

  private updateBombs(dt: number) {
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      b.fuse -= dt;
      if (b.armedDelay > 0) b.armedDelay -= dt;

      let shouldExplode = b.fuse <= 0;
      if (!shouldExplode && b.armedDelay <= 0) {
        const triggerR = b.blastRadius * 0.45;
        for (const e of this.enemies) {
          if (Math.hypot(e.x - b.x, e.y - b.y) <= triggerR + e.radius) {
            shouldExplode = true;
            break;
          }
        }
      }

      if (shouldExplode) {
        this.detonateBomb(b);
        this.bombs.splice(i, 1);
      }
    }
  }

  private detonateBomb(b: BombEntity) {
    soundEngine.playBombExplosion();
    const col =
      b.kind === 'frost'
        ? '#67E8F9'
        : b.kind === 'guardian'
          ? b.isMega
            ? '#818CF8'
            : '#38BDF8'
          : b.isMega
            ? '#FACC15'
            : '#EF4444';

    this.pulses.push({
      x: b.x,
      y: b.y,
      radius: 14,
      maxRadius: b.blastRadius,
      color: col,
      life: 0.34,
      maxLife: 0.34,
      style: b.kind === 'guardian' ? 'repulsor' : 'star',
    });

    for (const e of this.enemies) {
      const dx = e.x - b.x;
      const dy = e.y - b.y;
      const d = Math.hypot(dx, dy);
      if (d <= b.blastRadius + e.radius) {
        this.damageEnemy(e, b.damage, col, true);
        if (b.kind === 'frost') {
          e.slowTimer = Math.max(e.slowTimer, b.isMega ? 2.8 : 1.8);
        } else if (b.kind === 'guardian' && d > 0) {
          e.slowTimer = Math.max(e.slowTimer, 1.5);
          const push = e.kind === 'boss' ? 16 : b.isMega ? 95 : 65;
          e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + (dx / d) * push));
          e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + (dy / d) * push));
        }
      }
    }

    if (b.kind === 'cluster' && b.isMega) {
      // Cluster shrapnel sub-blasts
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + Math.random() * 0.5;
        const sx = b.x + Math.cos(a) * 58;
        const sy = b.y + Math.sin(a) * 58;
        this.pulses.push({
          x: sx,
          y: sy,
          radius: 8,
          maxRadius: 68,
          color: '#FB923C',
          life: 0.28,
          maxLife: 0.28,
        });
        for (const e of this.enemies) {
          if (Math.hypot(e.x - sx, e.y - sy) <= 68 + e.radius) {
            this.damageEnemy(e, Math.round(b.damage * 0.6), '#FB923C', false);
          }
        }
      }
    } else if (b.kind === 'frost') {
      this.zones.push({
        x: b.x,
        y: b.y,
        radius: b.blastRadius * 0.85,
        damagePerSec: Math.round(b.damage * 0.55),
        life: b.isMega ? 3.2 : 2.2,
        maxLife: b.isMega ? 3.2 : 2.2,
        color: '#67E8F9',
        friendly: true,
        tickTimer: 0.1,
      });
    } else if (b.kind === 'guardian') {
      this.enemyProjectiles = this.enemyProjectiles.filter(
        (ep) => Math.hypot(ep.x - b.x, ep.y - b.y) > b.blastRadius
      );
      this.shield = Math.min(this.getEffectiveMaxShield(), this.shield + (b.isMega ? 14 : 6));
    }
  }

  public triggerSpecialAttack(): boolean {
    if (this.paused || this.ended || this.specialCooldown > 0) return false;
    this.specialCooldown = this.specialMaxCooldown;
    soundEngine.playSpecialAttack();
    this.screenShake = 11;
    this.attackPulse = 1.2;

    const spec = this.pokemon.specialAttack;
    const dmg = Math.round(
      (this.baseAtk * 2.8 + this.pokemon.signature.baseDamage * 2.2) *
        (1 + (this.signatureLevel - 1) * 0.24) *
        this.getDamageMultiplier() *
        this.specialPowerMult
    );
    const nearest = this.findNearestEnemy(720);
    const baseAngle = nearest
      ? Math.atan2(nearest.y - this.py, nearest.x - this.px)
      : Math.atan2(this.facingY, this.facingX);

    this.floatingTexts.push({
      x: this.px,
      y: this.py - 42,
      text: `${spec.name.toUpperCase()}!`,
      color: spec.color,
      life: 1.5,
      isBig: true,
    });

    switch (spec.kind) {
      case 'volt_nova':
      case 'tempest_discharge': {
        const pillars = spec.kind === 'tempest_discharge' ? 12 : 9;
        this.pulses.push({ x: this.px, y: this.py, radius: 22, maxRadius: 280, color: spec.color, life: 0.45, maxLife: 0.45, style: 'star' });
        for (let i = 0; i < pillars; i++) {
          const t = this.enemies[i % Math.max(1, this.enemies.length)];
          const tx = t ? t.x : this.px + Math.cos((i / pillars) * Math.PI * 2) * 180;
          const ty = t ? t.y : this.py + Math.sin((i / pillars) * Math.PI * 2) * 180;
          this.bolts.push({ points: this.makeJaggedLine(this.px, this.py, tx, ty), color: spec.color, life: 0.32, width: 4, isSkyStrike: spec.kind === 'tempest_discharge' });
          for (const e of this.enemies) {
            if (Math.hypot(e.x - tx, e.y - ty) <= 85 + e.radius) {
              this.damageEnemy(e, dmg, spec.color, true);
              e.slowTimer = 1.2;
            }
          }
        }
        break;
      }

      case 'solar_beam':
      case 'emerald_ascent': {
        this.hp = Math.min(this.getEffectiveMaxHp(), this.hp + Math.round(this.getEffectiveMaxHp() * 0.14));
        const count = spec.kind === 'emerald_ascent' ? 8 : 5;
        for (let i = 0; i < count; i++) {
          const a = spec.kind === 'emerald_ascent' ? (i / count) * Math.PI * 2 : baseAngle + (i - (count - 1) / 2) * 0.14;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 720,
            vy: Math.sin(a) * 720,
            radius: 18,
            damage: dmg,
            color: spec.color,
            life: 1.0,
            maxLife: 1.0,
            pierce: 99,
            hitIds: new Set(),
            kind: 'bolt',
            trail: [],
          });
        }
        this.pulses.push({ x: this.px, y: this.py, radius: 16, maxRadius: 210, color: spec.color, life: 0.4, maxLife: 0.4 });
        break;
      }

      case 'inferno_ring':
      case 'dragon_dive': {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 440,
            vy: Math.sin(a) * 440,
            radius: 14,
            damage: dmg,
            color: spec.color,
            life: 1.0,
            maxLife: 1.0,
            pierce: 6,
            hitIds: new Set(),
            kind: 'bolt',
            visualStyle: 'flame',
            trail: [],
          });
        }
        this.zones.push({ x: this.px, y: this.py, radius: 155, damagePerSec: Math.round(dmg * 0.55), life: 3.6, maxLife: 3.6, color: spec.color, friendly: true, tickTimer: 0.05 });
        break;
      }

      case 'hydro_tsunami':
      case 'quake_shatter': {
        const rad = 290;
        this.shield = Math.min(this.getEffectiveMaxShield(), this.shield + 28);
        this.pulses.push({ x: this.px, y: this.py, radius: 24, maxRadius: rad, color: spec.color, life: 0.48, maxLife: 0.48, style: 'repulsor' });
        for (const e of this.enemies) {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const d = Math.hypot(dx, dy);
          if (d <= rad + e.radius && d > 0) {
            this.damageEnemy(e, dmg, spec.color, true);
            e.slowTimer = 2.0;
            const push = e.kind === 'boss' ? 28 : 140;
            e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + (dx / d) * push));
            e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + (dy / d) * push));
          }
        }
        break;
      }

      case 'evo_starburst':
      case 'titanium_lock': {
        this.hp = Math.min(this.getEffectiveMaxHp(), this.hp + Math.round(this.getEffectiveMaxHp() * 0.12));
        this.shield = Math.min(this.getEffectiveMaxShield(), this.shield + 35);
        const missiles = spec.kind === 'evo_starburst' ? 16 : 12;
        for (let i = 0; i < missiles; i++) {
          const a = (i / missiles) * Math.PI * 2;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 390,
            vy: Math.sin(a) * 390,
            radius: 12,
            damage: Math.round(dmg * 0.85),
            color: spec.color,
            life: 1.65,
            maxLife: 1.65,
            pierce: 2,
            hitIds: new Set(),
            kind: 'rocket',
            visualStyle: spec.kind === 'evo_starburst' ? 'star' : undefined,
            splashRadius: 68,
            trail: [],
          });
        }
        break;
      }

      case 'aura_cataclysm':
      case 'psystrike_blast': {
        this.enemyProjectiles = [];
        const orbs = spec.kind === 'psystrike_blast' ? 10 : 8;
        for (let i = 0; i < orbs; i++) {
          const a = (i / orbs) * Math.PI * 2;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 560,
            vy: Math.sin(a) * 560,
            radius: 20,
            damage: dmg,
            color: spec.color,
            life: 1.25,
            maxLife: 1.25,
            pierce: 99,
            hitIds: new Set(),
            kind: 'orb',
            splashRadius: 90,
            trail: [],
          });
        }
        break;
      }

      case 'phantom_vortex':
      case 'abyssal_void':
      case 'cosmic_singularity': {
        this.hp = Math.min(this.getEffectiveMaxHp(), this.hp + Math.round(this.getEffectiveMaxHp() * 0.16));
        const rad = 310;
        this.pulses.push({ x: this.px, y: this.py, radius: 20, maxRadius: rad, color: spec.color, life: 0.5, maxLife: 0.5, style: 'star' });
        for (const e of this.enemies) {
          if (Math.hypot(e.x - this.px, e.y - this.py) <= rad + e.radius) {
            this.damageEnemy(e, dmg, spec.color, true);
            e.slowTimer = 2.6;
          }
        }
        this.zones.push({ x: this.px, y: this.py, radius: 170, damagePerSec: Math.round(dmg * 0.5), life: 3.4, maxLife: 3.4, color: spec.color, friendly: true, tickTimer: 0.05 });
        break;
      }

      case 'ninja_barrage':
      case 'blaze_cyclone':
      case 'scythe_frenzy': {
        const blades = spec.kind === 'ninja_barrage' ? 14 : 10;
        for (let i = 0; i < blades; i++) {
          const a = (i / blades) * Math.PI * 2;
          this.playerProjectiles.push({
            x: this.px,
            y: this.py,
            vx: Math.cos(a) * 540,
            vy: Math.sin(a) * 540,
            radius: spec.kind === 'ninja_barrage' ? 16 : 26,
            damage: dmg,
            color: spec.color,
            life: 0.85,
            maxLife: 0.85,
            pierce: 99,
            hitIds: new Set(),
            kind: spec.kind === 'ninja_barrage' ? 'shuriken' : 'lash',
            spinAngle: a,
            trail: [],
          });
        }
        break;
      }

      case 'meteor_tempest':
      case 'divine_judgment': {
        if (spec.kind === 'divine_judgment') {
          this.enemyProjectiles = [];
          this.hp = Math.min(this.getEffectiveMaxHp(), this.hp + Math.round(this.getEffectiveMaxHp() * 0.25));
          this.shield = Math.min(this.getEffectiveMaxShield(), this.shield + 50);
        }
        const drops = spec.kind === 'divine_judgment' ? 16 : 10;
        for (let i = 0; i < drops; i++) {
          const t = this.enemies[Math.floor(Math.random() * this.enemies.length)];
          const tx = t ? t.x + (Math.random() - 0.5) * 45 : this.px + (Math.random() - 0.5) * 380;
          const ty = t ? t.y + (Math.random() - 0.5) * 45 : this.py + (Math.random() - 0.5) * 380;
          this.pulses.push({ x: tx, y: ty, radius: 12, maxRadius: 110, color: spec.color, life: 0.42, maxLife: 0.42, style: 'star' });
          for (const e of this.enemies) {
            if (Math.hypot(e.x - tx, e.y - ty) <= 110 + e.radius) {
              this.damageEnemy(e, dmg, spec.color, true);
            }
          }
        }
        break;
      }
    }

    return true;
  }

  private updateProjectiles(dt: number) {
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const p = this.playerProjectiles[i];
      p.life -= dt;
      if (p.spinAngle !== undefined) p.spinAngle += dt * 12;

      if (p.kind === 'boomerang') {
        const age = p.maxLife - p.life;
        if (age > p.maxLife * 0.42) {
          p.returnPhase = true;
          const dx = this.px - p.x;
          const dy = this.py - p.y;
          const d = Math.max(1, Math.hypot(dx, dy));
          p.vx = (dx / d) * 540;
          p.vy = (dy / d) * 540;
          if (d < 24) p.life = 0;
        }
      } else if (p.kind === 'rocket') {
        const nearest = this.findNearestEnemy(420, p.x, p.y);
        if (nearest) {
          const desiredA = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          const curSpeed = Math.hypot(p.vx, p.vy);
          const curA = Math.atan2(p.vy, p.vx);
          let diff = desiredA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = curA + Math.max(-5 * dt, Math.min(5 * dt, diff));
          p.vx = Math.cos(nextA) * curSpeed;
          p.vy = Math.sin(nextA) * curSpeed;
        }
      }

      if (p.kind === 'flask') {
        const t = Math.min(1, Math.max(0, 1 - Math.max(0, p.life) / p.maxLife));
        if (p.startX !== undefined && p.startY !== undefined && p.targetX !== undefined && p.targetY !== undefined) {
          p.x = p.startX + (p.targetX - p.startX) * t;
          p.y = p.startY + (p.targetY - p.startY) * t;
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
      } else {
        if (!p.trail) p.trail = [];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      if (p.kind === 'flask' && p.life <= 0) {
        const impactX = p.targetX ?? p.x;
        const impactY = p.targetY ?? p.y;
        const poolR = p.splashRadius ?? 70;
        soundEngine.playFlaskShatter();

        // Initial impact smash damage when bottle shatters
        const shatterDmg = Math.max(1, Math.round(p.damage * 0.45));
        for (const e of this.enemies) {
          if (Math.hypot(e.x - impactX, e.y - impactY) <= poolR * 0.85 + e.radius) {
            this.damageEnemy(e, shatterDmg, '#FB923C', true);
          }
        }

        // Now transform shattered bottle into the bubbling lava puddle
        this.zones.push({
          x: impactX,
          y: impactY,
          radius: poolR,
          damagePerSec: p.damage,
          life: 3.6,
          maxLife: 3.6,
          color: p.color,
          friendly: true,
          tickTimer: 0.12,
        });
        this.pulses.push({
          x: impactX,
          y: impactY,
          radius: 10,
          maxRadius: poolR,
          color: '#FB923C',
          life: 0.3,
          maxLife: 0.3,
        });
        // Glass bottle shards + molten lava splash droplets
        for (let k = 0; k < 14; k++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 55 + Math.random() * 105;
          const isGlassShard = k < 5;
          this.particles.push({
            x: impactX,
            y: impactY,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - (isGlassShard ? 35 : 22),
            size: isGlassShard ? 3 + Math.random() * 1.5 : 3.8 + Math.random() * 2.2,
            color: isGlassShard ? (k % 2 === 0 ? '#E0F2FE' : '#BAE6FD') : k % 2 === 0 ? '#FEF08A' : '#EA580C',
            life: isGlassShard ? 0.36 : 0.48,
            maxLife: isGlassShard ? 0.36 : 0.48,
          });
        }
        this.playerProjectiles.splice(i, 1);
        continue;
      }

      if (p.kind !== 'flask') {
        for (const e of this.enemies) {
          if (p.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) <= e.radius + p.radius) {
            p.hitIds.add(e.id);
            this.damageEnemy(e, p.damage, p.color, true);
            if (p.slowDuration && p.slowDuration > 0) {
              e.slowTimer = Math.max(e.slowTimer, p.slowDuration);
            }

            if (p.splashRadius && p.splashRadius > 0) {
              this.pulses.push({
                x: p.x,
                y: p.y,
                radius: 8,
                maxRadius: p.splashRadius,
                color: p.color,
                life: 0.25,
                maxLife: 0.25,
              });
              for (const other of this.enemies) {
                if (other.id !== e.id && Math.hypot(other.x - p.x, other.y - p.y) <= p.splashRadius) {
                  this.damageEnemy(other, Math.round(p.damage * 0.65), p.color, false);
                }
              }
            }

            p.pierce -= 1;
            if (p.pierce <= 0) {
              p.life = 0;
              break;
            }
          }
        }
      }

      if (p.life <= 0) {
        this.playerProjectiles.splice(i, 1);
      }
    }

    // Enemy projectiles (including curved homing seekers, Mirror Coat reflection, Ice Pillar blocks, & Trick Room slow)
    const mirrorLv = this.shieldLevels.get('forcefield') ?? 0;
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.life -= dt;
      if (ep.homingTime && ep.homingTime > 0) {
        ep.homingTime -= dt;
        const desiredA = Math.atan2(this.py - ep.y, this.px - ep.x);
        const curA = Math.atan2(ep.vy, ep.vx);
        const spd = Math.hypot(ep.vx, ep.vy);
        let diff = desiredA - curA;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxTurn = (ep.homingTurnRate ?? 2.3) * dt;
        const nextA = curA + Math.max(-maxTurn, Math.min(maxTurn, diff));
        ep.vx = Math.cos(nextA) * spd;
        ep.vy = Math.sin(nextA) * spd;
      }

      // Klefki Trick Room Totem bullet time distortion
      let bulletSlow = 1;
      for (const totem of this.gravityTotems) {
        if (Math.hypot(ep.x - totem.x, ep.y - totem.y) <= totem.radius) {
          bulletSlow = Math.min(bulletSlow, totem.isMega ? 0.35 : 0.45);
        }
      }

      ep.x += ep.vx * bulletSlow * dt;
      ep.y += ep.vy * bulletSlow * dt;

      // Mirror Coat Prism intercept & reflect
      let intercepted = false;
      if (mirrorLv > 0) {
        const isMega = mirrorLv >= 6;
        const prismCount = isMega ? 4 : mirrorLv >= 3 ? 3 : 2;
        const orbitR = this.pRadius + 32;
        const spinRate = isMega ? 2.1 : 1.45;
        for (let m = 0; m < prismCount; m++) {
          const ma = this.elapsedSeconds * spinRate + (m / prismCount) * Math.PI * 2;
          const mx = this.px + Math.cos(ma) * orbitR;
          const my = this.py + Math.sin(ma) * orbitR;
          if (Math.hypot(ep.x - mx, ep.y - my) <= ep.radius + 17) {
            const retarget = this.findNearestEnemy(520, mx, my);
            const reflectAngle = retarget
              ? Math.atan2(retarget.y - my, retarget.x - mx)
              : Math.atan2(-ep.vy, -ep.vx);
            const reflectDmg = Math.max(
              Math.round(ep.damage * (isMega ? 2.5 : 1.8)),
              Math.round(this.baseAtk * (1.2 + mirrorLv * 0.28))
            );
            this.playerProjectiles.push({
              x: mx,
              y: my,
              vx: Math.cos(reflectAngle) * 620,
              vy: Math.sin(reflectAngle) * 620,
              radius: isMega ? 10 : 8,
              damage: reflectDmg,
              color: isMega ? '#38BDF8' : '#F472B6',
              life: 0.9,
              maxLife: 0.9,
              pierce: isMega ? 3 : 1,
              hitIds: new Set(),
              kind: 'bolt',
              visualStyle: 'laser',
              trail: [],
            });
            this.pulses.push({
              x: mx,
              y: my,
              radius: 4,
              maxRadius: 24,
              color: '#F472B6',
              life: 0.18,
              maxLife: 0.18,
            });
            soundEngine.playMirrorReflect();
            this.enemyProjectiles.splice(i, 1);
            intercepted = true;
            break;
          }
        }
      }
      if (intercepted) continue;

      // Substitute Decoy Doll bullet absorption
      for (const doll of this.substituteDolls) {
        if (Math.hypot(ep.x - doll.x, ep.y - doll.y) <= ep.radius + doll.radius) {
          doll.hp -= ep.damage;
          doll.hurtTimer = 0.1;
          this.enemyProjectiles.splice(i, 1);
          intercepted = true;
          break;
        }
      }
      if (intercepted) continue;

      // Glacier Iceberg Pillar bullet block & shatter
      for (const pillar of this.icePillars) {
        if (Math.hypot(ep.x - pillar.x, ep.y - pillar.y) <= ep.radius + pillar.radius) {
          pillar.hp -= Math.max(4, Math.round(ep.damage * 0.35));
          pillar.hurtTimer = 0.08;
          for (let k = 0; k < 4; k++) {
            const sa = Math.random() * Math.PI * 2;
            this.particles.push({
              x: ep.x,
              y: ep.y,
              vx: Math.cos(sa) * 75,
              vy: Math.sin(sa) * 75,
              size: 3,
              color: '#E0F2FE',
              life: 0.25,
              maxLife: 0.25,
            });
          }
          soundEngine.playIceShatter();
          this.enemyProjectiles.splice(i, 1);
          intercepted = true;
          break;
        }
      }
      if (intercepted) continue;

      let hitPlayer = false;
      if (Math.hypot(ep.x - this.px, ep.y - this.py) <= ep.radius + this.pRadius - 3) {
        this.damagePlayer(ep.damage, undefined, Boolean(ep.fromBoss));
        ep.life = 0;
        hitPlayer = true;
      }
      if (!hitPlayer && ep.life <= 0 && ep.splitCount && ep.splitCount > 0) {
        const sc = ep.splitCount;
        const baseA = Math.atan2(ep.vy, ep.vx);
        for (let k = 0; k < sc; k++) {
          const sa = baseA + (k / sc) * Math.PI * 2;
          this.enemyProjectiles.push({
            x: ep.x,
            y: ep.y,
            vx: Math.cos(sa) * 265,
            vy: Math.sin(sa) * 265,
            radius: 5.5,
            damage: Math.round(ep.damage * 0.72),
            color: '#F472B6',
            life: 1.7,
            fromBoss: true,
            visualStyle: 'lance',
          });
        }
      }
      if (ep.life <= 0 || ep.x < 0 || ep.x > ARENA_W || ep.y < 0 || ep.y > ARENA_H) {
        this.enemyProjectiles.splice(i, 1);
      }
    }
  }

  private updateZones(dt: number) {
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      z.life -= dt;
      z.tickTimer -= dt;
      if (z.tickTimer <= 0) {
        z.tickTimer = 0.35;
        if (z.friendly) {
          for (const e of this.enemies) {
            if (Math.hypot(e.x - z.x, e.y - z.y) <= z.radius + e.radius) {
              this.damageEnemy(e, Math.round(z.damagePerSec * 0.45), z.color, false);
              e.slowTimer = 0.4;
            }
          }
        } else {
          if (Math.hypot(this.px - z.x, this.py - z.y) <= z.radius + this.pRadius - 4) {
            this.damagePlayer(z.damagePerSec, undefined, true);
          }
        }
      }
      if (z.life <= 0) this.zones.splice(i, 1);
    }
  }

  private updateEnemies(dt: number) {
    const stageNum = this.stage.stageNumber;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hurtTimer > 0) e.hurtTimer -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;

      if (e.trait === 'juggernaut_hp' && e.hp > 0 && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.025 * dt);
      }

      if (e.kind !== 'boss') {
        // Check if Substitute Doll taunts this minion away from the player
        let targetX = this.px;
        let targetY = this.py;
        let tauntedDoll: SubstituteDoll | null = null;
        let bestDollDist = Infinity;
        for (const doll of this.substituteDolls) {
          const dd = Math.hypot(doll.x - e.x, doll.y - e.y);
          if (dd <= doll.tauntRadius && dd < bestDollDist) {
            bestDollDist = dd;
            tauntedDoll = doll;
          }
        }
        if (tauntedDoll) {
          targetX = tauntedDoll.x;
          targetY = tauntedDoll.y;
        }

        const dx = targetX - e.x;
        const dy = targetY - e.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        e.facingX = dx >= 0 ? 1 : -1;
        const speedMult = e.slowTimer > 0 ? 0.55 : 1;

        if (e.kind === 'shooter' && d < 300) {
          e.shootCooldown -= dt;
          if (e.shootCooldown <= 0) {
            e.shootCooldown = Math.max(1.3, 2.35 - stageNum * 0.09);
            const shotSpd = 235 + stageNum * 9;
            this.enemyProjectiles.push({
              x: e.x,
              y: e.y,
              vx: (dx / d) * shotSpd,
              vy: (dy / d) * shotSpd,
              radius: 6.5,
              damage: e.damage,
              color: e.trait === 'berserker_atk' ? '#FB7185' : '#E879F9',
              life: 3.0,
            });
          }
        } else {
          e.x += (dx / d) * e.speed * speedMult * dt;
          e.y += (dy / d) * e.speed * speedMult * dt;

          // High-stage berserker minions unleash fierce ranged shadow bolts while rushing
          if (e.trait === 'berserker_atk' && stageNum >= 4 && d < 320) {
            e.shootCooldown -= dt;
            if (e.shootCooldown <= 0) {
              e.shootCooldown = Math.max(1.6, 2.7 - stageNum * 0.09);
              const shotSpd = 270 + stageNum * 8;
              this.enemyProjectiles.push({
                x: e.x,
                y: e.y,
                vx: (dx / d) * shotSpd,
                vy: (dy / d) * shotSpd,
                radius: 6.5,
                damage: Math.round(e.damage * 0.78),
                color: '#F43F5E',
                life: 2.6,
              });
            }
          }
        }

        // Klefki Trick Room Totem gravity anchor pull
        for (const totem of this.gravityTotems) {
          const tdx = totem.x - e.x;
          const tdy = totem.y - e.y;
          const td = Math.hypot(tdx, tdy);
          if (td > 14 && td <= totem.radius) {
            const pullSpd = totem.isMega ? 68 : 48;
            e.x += (tdx / td) * pullSpd * dt;
            e.y += (tdy / td) * pullSpd * dt;
            e.slowTimer = Math.max(e.slowTimer, 0.35);
          }
        }

        // Substitute Doll contact attack
        if (tauntedDoll && bestDollDist <= tauntedDoll.radius + e.radius + 2 && !tauntedDoll.hitCooldowns.has(e.id)) {
          tauntedDoll.hitCooldowns.set(e.id, 0.55);
          tauntedDoll.hp -= Math.max(4, Math.round(e.damage * 0.65));
          tauntedDoll.hurtTimer = 0.1;
        }
      } else {
        e.facingX = this.px >= e.x ? 1 : -1;
      }

      // Glacier Iceberg Pillar physical obstacle blocking & chill
      for (const pillar of this.icePillars) {
        const pdx = e.x - pillar.x;
        const pdy = e.y - pillar.y;
        const pd = Math.hypot(pdx, pdy);
        const minSep = pillar.radius + e.radius;
        if (pd < minSep) {
          if (e.kind !== 'boss' && pd > 0) {
            e.x = Math.max(40, Math.min(ARENA_W - 40, pillar.x + (pdx / pd) * minSep));
            e.y = Math.max(40, Math.min(ARENA_H - 40, pillar.y + (pdy / pd) * minSep));
          }
          e.slowTimer = Math.max(e.slowTimer, 0.85);
          if (!pillar.contactCooldowns.has(e.id)) {
            pillar.contactCooldowns.set(e.id, 0.45);
            pillar.hp -= Math.max(5, Math.round(e.damage * 0.5));
            pillar.hurtTimer = 0.08;
            this.damageEnemy(e, Math.round(pillar.damage * 0.45), '#7DD3FC', false);
          }
        }
      }

      // Contact damage check
      const distPlayer = Math.hypot(e.x - this.px, e.y - this.py);
      if (distPlayer < e.radius + this.pRadius - 2) {
        this.damagePlayer(e.damage, e);
      }

      if (e.hp <= 0) {
        this.handleEnemyDeath(e);
        this.enemies.splice(i, 1);
      }
    }
  }

  private pickBossSkill(bossEnemy: Enemy, dist: number): BossSkillDef {
    const skills = this.stage.bossSkills;
    const candidates = skills.filter((s) => {
      if (skills.length > 2 && s.type === this.boss!.lastSkillType) return false;
      if (s.type === 'boss_aegis_shield' && this.boss!.shieldHp > 0) return false;
      return true;
    });
    const pool = candidates.length > 0 ? candidates : skills;

    let totalWeight = 0;
    const weighted = pool.map((s) => {
      let w = s.cooldownWeight;
      if (dist > 340 && (s.type === 'blink_ambush' || s.type === 'homing_seekers' || s.type === 'beam_sweep' || s.type === 'chain_dash')) {
        w *= 1.55;
      } else if (dist < 170 && (s.type === 'knockback_nova' || s.type === 'enrage_pulse' || s.type === 'ring_cage' || s.type === 'radial_ring')) {
        w *= 1.5;
      }
      if (this.boss!.enraged && (s.type === 'cross_laser_grid' || s.type === 'bullet_curtain' || s.type === 'blink_ambush')) {
        w *= 1.25;
      }
      totalWeight += w;
      return { skill: s, w };
    });

    let roll = Math.random() * totalWeight;
    for (const item of weighted) {
      roll -= item.w;
      if (roll <= 0) return item.skill;
    }
    return weighted[0].skill;
  }

  private startBossSkill(bossEnemy: Enemy, skill: BossSkillDef, dx: number, dy: number) {
    const boss = this.boss!;
    boss.activeSkill = skill;
    boss.lastSkillType = skill.type;
    boss.state = 'telegraph';
    const speedScale = boss.overdrive ? 1.32 : boss.enraged ? 1.18 : 1;
    boss.stateTimer = skill.telegraphDuration / speedScale;
    boss.aimAngle = Math.atan2(dy, dx);
    boss.targetX = this.px;
    boss.targetY = this.py;
    boss.chainRemaining = skill.type === 'chain_dash' ? (boss.overdrive ? 3 : boss.enraged ? 2 : 1) : 0;
    boss.hazardTargets = [];

    if (skill.type === 'hazard_zones') {
      const count = 4 + Math.floor(this.stage.islandNumber / 2) + (boss.enraged ? 2 : 0) + (boss.overdrive ? 2 : 0);
      // First hazard predicts player movement direction
      boss.hazardTargets.push({
        x: Math.max(80, Math.min(ARENA_W - 80, this.px + this.facingX * 72)),
        y: Math.max(80, Math.min(ARENA_H - 80, this.py + this.facingY * 72)),
      });
      for (let i = 1; i < count; i++) {
        boss.hazardTargets.push({
          x: Math.max(80, Math.min(ARENA_W - 80, this.px + (Math.random() - 0.5) * 340)),
          y: Math.max(80, Math.min(ARENA_H - 80, this.py + (Math.random() - 0.5) * 340)),
        });
      }
    } else if (skill.type === 'blink_ambush') {
      const flankAngle = Math.atan2(this.py - bossEnemy.y, this.px - bossEnemy.x) + (Math.random() < 0.5 ? 2.1 : -2.1);
      const flankDist = 195 + Math.random() * 45;
      boss.blinkX = Math.max(85, Math.min(ARENA_W - 85, this.px + Math.cos(flankAngle) * flankDist));
      boss.blinkY = Math.max(85, Math.min(ARENA_H - 85, this.py + Math.sin(flankAngle) * flankDist));
      boss.aimAngle = Math.atan2(this.py - boss.blinkY, this.px - boss.blinkX);
    } else if (skill.type === 'ring_cage') {
      boss.cageCenterX = Math.max(190, Math.min(ARENA_W - 190, this.px));
      boss.cageCenterY = Math.max(190, Math.min(ARENA_H - 190, this.py));
      boss.cageGapAngle = Math.atan2(this.py - bossEnemy.y, this.px - bossEnemy.x) + (Math.random() - 0.5) * 1.4;
    }

    soundEngine.playBossTelegraph();
  }

  private updateBossAI(dt: number) {
    if (!this.boss) return;
    const boss = this.boss;
    const bossEnemy = this.enemies.find((e) => e.id === boss.enemyId);
    if (!bossEnemy) return;

    this.telegraphs = [];

    // Active Dark Aegis Shield Countdown (if not broken in time, detonates Overload Nova!)
    if (boss.shieldHp > 0) {
      boss.shieldTimer -= dt;
      if (boss.shieldTimer <= 0) {
        boss.shieldHp = 0;
        boss.maxShieldHp = 0;
        const novaDmg = Math.round(this.stage.bossContactDmg * 1.2);
        this.screenShake = 11;
        soundEngine.playBossWarning();
        this.pulses.push({
          x: bossEnemy.x,
          y: bossEnemy.y,
          radius: 25,
          maxRadius: 270,
          color: '#A855F7',
          life: 0.45,
          maxLife: 0.45,
          style: 'star',
        });
        this.floatingTexts.push({
          x: bossEnemy.x,
          y: bossEnemy.y - 52,
          text: 'DARK BARRIER OVERLOAD!',
          color: '#E879F9',
          life: 1.5,
          isBig: true,
        });
        const count = 18 + this.stage.islandNumber;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          this.enemyProjectiles.push({
            x: bossEnemy.x,
            y: bossEnemy.y,
            vx: Math.cos(a) * 290,
            vy: Math.sin(a) * 290,
            radius: 8,
            damage: Math.round(novaDmg * 0.72),
            color: '#E879F9',
            life: 3.4,
            fromBoss: true,
            visualStyle: 'lance',
          });
        }
        if (Math.hypot(this.px - bossEnemy.x, this.py - bossEnemy.y) <= 270 + this.pRadius) {
          this.damagePlayer(novaDmg, undefined, true);
        }
      }
    }

    // Phase 2: Enraged at <= 55% HP
    if (this.stage.hasEnragedPhase && !boss.enraged && bossEnemy.hp <= bossEnemy.maxHp * 0.55) {
      boss.enraged = true;
      bossEnemy.speed *= 1.24;
      bossEnemy.damage = Math.round(bossEnemy.damage * 1.15);
      this.screenShake = 10;
      soundEngine.playBossWarning();
      this.floatingTexts.push({
        x: bossEnemy.x,
        y: bossEnemy.y - 46,
        text: `${this.stage.bossName} ENRAGED!`,
        color: '#EF4444',
        life: 1.8,
        isBig: true,
      });
      this.pulses.push({
        x: bossEnemy.x,
        y: bossEnemy.y,
        radius: 20,
        maxRadius: 270,
        color: '#EF4444',
        life: 0.45,
        maxLife: 0.45,
      });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        this.enemyProjectiles.push({
          x: bossEnemy.x,
          y: bossEnemy.y,
          vx: Math.cos(a) * 260,
          vy: Math.sin(a) * 260,
          radius: 7.5,
          damage: Math.round(this.stage.bossContactDmg * 0.75),
          color: '#F43F5E',
          life: 3.2,
          fromBoss: true,
        });
      }
      const ed = Math.max(1, Math.hypot(this.px - bossEnemy.x, this.py - bossEnemy.y));
      if (ed < 225) {
        this.px = Math.max(40, Math.min(ARENA_W - 40, this.px + ((this.px - bossEnemy.x) / ed) * 115));
        this.py = Math.max(40, Math.min(ARENA_H - 40, this.py + ((this.py - bossEnemy.y) / ed) * 115));
      }
    }

    // Phase 3: Final Overdrive at <= 25% HP (summons elite guards + emergency barrier + faster combos)
    if (this.stage.hasEnragedPhase && !boss.overdrive && bossEnemy.hp <= bossEnemy.maxHp * 0.25) {
      boss.overdrive = true;
      bossEnemy.speed *= 1.14;
      this.screenShake = 12;
      soundEngine.playBossWarning();
      boss.shieldHp = Math.round(bossEnemy.maxHp * 0.1);
      boss.maxShieldHp = boss.shieldHp;
      boss.shieldTimer = 5.0;
      this.floatingTexts.push({
        x: bossEnemy.x,
        y: bossEnemy.y - 54,
        text: `${this.stage.bossName}: FINAL OVERDRIVE!`,
        color: '#FACC15',
        life: 2.0,
        isBig: true,
      });
      this.pulses.push({
        x: bossEnemy.x,
        y: bossEnemy.y,
        radius: 22,
        maxRadius: 310,
        color: '#FACC15',
        life: 0.5,
        maxLife: 0.5,
        style: 'star',
      });
      for (let i = 0; i < 2; i++) {
        if (this.enemies.length < this.stage.maxEnemies + 4) {
          this.spawnWaveEnemy(i === 0 ? 'tank' : 'shooter', { x: bossEnemy.x, y: bossEnemy.y }, undefined, 0.4);
        }
      }
    }

    // Staggered state after breaking Boss Armor Shield
    if (boss.state === 'staggered') {
      boss.staggerTimer -= dt;
      if (boss.staggerTimer <= 0) {
        boss.state = 'chase';
        boss.cooldownTimer = 0.65;
      }
      return;
    }

    const phasePace = boss.overdrive ? 1.55 : boss.enraged ? 1.35 : 1;
    const shieldPace = boss.shieldHp > 0 ? 1.18 : 1;
    const dx = this.px - bossEnemy.x;
    const dy = this.py - bossEnemy.y;
    const dist = Math.max(1, Math.hypot(dx, dy));

    if (boss.state === 'chase') {
      bossEnemy.x += (dx / dist) * bossEnemy.speed * shieldPace * (bossEnemy.slowTimer > 0 ? 0.85 : 1) * dt;
      bossEnemy.y += (dy / dist) * bossEnemy.speed * shieldPace * (bossEnemy.slowTimer > 0 ? 0.85 : 1) * dt;
      boss.cooldownTimer -= dt * phasePace;

      if (boss.cooldownTimer <= 0) {
        const skill = this.pickBossSkill(bossEnemy, dist);
        this.startBossSkill(bossEnemy, skill, dx, dy);
      }
    } else if (boss.state === 'telegraph' && boss.activeSkill) {
      const skill = boss.activeSkill;
      const speedScale = boss.overdrive ? 1.32 : boss.enraged ? 1.18 : 1;
      const total = skill.telegraphDuration / speedScale;
      const progress = Math.min(1, 1 - boss.stateTimer / Math.max(0.01, total));

      // Build unmistakable geometric telegraphs
      if (skill.type === 'dash' || skill.type === 'chain_dash' || skill.type === 'pursuit_rush') {
        const dashDist = 390;
        this.telegraphs.push({
          kind: 'line',
          x: bossEnemy.x,
          y: bossEnemy.y,
          x2: bossEnemy.x + Math.cos(boss.aimAngle) * dashDist,
          y2: bossEnemy.y + Math.sin(boss.aimAngle) * dashDist,
          progress,
          color: '#EF4444',
        });
      } else if (skill.type === 'fan_burst' || skill.type === 'shotgun_spread' || skill.type === 'homing_seekers') {
        this.telegraphs.push({
          kind: 'cone',
          x: bossEnemy.x,
          y: bossEnemy.y,
          radius: 390,
          angle: boss.aimAngle,
          spread: skill.type === 'shotgun_spread' ? 0.95 : skill.type === 'homing_seekers' ? 1.45 : 1.25,
          progress,
          color: skill.type === 'homing_seekers' ? '#EC4899' : '#F97316',
        });
      } else if (skill.type === 'beam_sweep') {
        const sweepStart = boss.aimAngle - 0.9;
        this.telegraphs.push({
          kind: 'beam',
          x: bossEnemy.x,
          y: bossEnemy.y,
          x2: bossEnemy.x + Math.cos(sweepStart) * 660,
          y2: bossEnemy.y + Math.sin(sweepStart) * 660,
          progress,
          color: '#F43F5E',
        });
        if (boss.overdrive) {
          this.telegraphs.push({
            kind: 'beam',
            x: bossEnemy.x,
            y: bossEnemy.y,
            x2: bossEnemy.x + Math.cos(sweepStart + Math.PI) * 660,
            y2: bossEnemy.y + Math.sin(sweepStart + Math.PI) * 660,
            progress,
            color: '#F43F5E',
          });
        }
      } else if (skill.type === 'cross_laser_grid') {
        const baseRot = boss.enraged ? Math.PI / 4 : 0;
        for (let b = 0; b < 4; b++) {
          const ba = boss.aimAngle + baseRot + (b / 4) * Math.PI * 2;
          this.telegraphs.push({
            kind: 'beam',
            x: bossEnemy.x,
            y: bossEnemy.y,
            x2: bossEnemy.x + Math.cos(ba) * 760,
            y2: bossEnemy.y + Math.sin(ba) * 760,
            progress,
            color: '#F43F5E',
          });
        }
      } else if (skill.type === 'hazard_zones') {
        for (const hz of boss.hazardTargets) {
          this.telegraphs.push({
            kind: 'circle',
            x: hz.x,
            y: hz.y,
            radius: 82,
            progress,
            color: '#EF4444',
          });
        }
      } else if (skill.type === 'blink_ambush') {
        this.telegraphs.push({
          kind: 'line',
          x: bossEnemy.x,
          y: bossEnemy.y,
          x2: boss.blinkX,
          y2: boss.blinkY,
          progress,
          color: '#A855F7',
        });
        this.telegraphs.push({
          kind: 'circle',
          x: boss.blinkX,
          y: boss.blinkY,
          radius: 155,
          progress,
          color: '#E879F9',
        });
      } else if (skill.type === 'ring_cage') {
        const cageR = 205;
        this.telegraphs.push({
          kind: 'circle',
          x: boss.cageCenterX,
          y: boss.cageCenterY,
          radius: cageR,
          progress,
          color: '#FB7185',
        });
        // Clear safe-escape direction wedge so the player knows which angle has the exit gap!
        this.telegraphs.push({
          kind: 'cone',
          x: boss.cageCenterX,
          y: boss.cageCenterY,
          radius: cageR + 28,
          angle: boss.cageGapAngle,
          spread: 0.7,
          progress,
          color: '#34D399',
        });
      } else {
        this.telegraphs.push({
          kind: 'circle',
          x: bossEnemy.x,
          y: bossEnemy.y,
          radius:
            skill.type === 'knockback_nova' || skill.type === 'enrage_pulse'
              ? 235
              : skill.type === 'boss_aegis_shield'
                ? 110
                : 135,
          progress,
          color: skill.type === 'boss_aegis_shield' ? '#A855F7' : '#F59E0B',
        });
      }

      boss.stateTimer -= dt;
      if (boss.stateTimer <= 0) {
        boss.state = 'executing';
        boss.spiralStep = 0;
        boss.curtainStep = 0;
        if (skill.type === 'beam_sweep' || skill.type === 'cross_laser_grid') {
          boss.stateTimer = 1.45;
        } else if (skill.type === 'spiral_storm' || skill.type === 'bullet_curtain') {
          boss.stateTimer = 1.65;
        } else if (skill.type === 'dash' || skill.type === 'chain_dash' || skill.type === 'pursuit_rush') {
          boss.stateTimer = 0.42;
        } else {
          boss.stateTimer = 0.36;
          this.executeInstantBossSkill(bossEnemy, skill);
        }
      }
    } else if (boss.state === 'executing' && boss.activeSkill) {
      const skill = boss.activeSkill;
      boss.stateTimer -= dt;

      if (skill.type === 'dash' || skill.type === 'chain_dash' || skill.type === 'pursuit_rush') {
        const dashSpeed = skill.type === 'pursuit_rush' ? 590 : 780;
        if (skill.type === 'pursuit_rush') {
          // Slight homing curve during pursuit rush
          const desiredA = Math.atan2(this.py - bossEnemy.y, this.px - bossEnemy.x);
          let diff = desiredA - boss.aimAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          boss.aimAngle += Math.max(-1.6 * dt, Math.min(1.6 * dt, diff));
        }
        bossEnemy.x = Math.max(60, Math.min(ARENA_W - 60, bossEnemy.x + Math.cos(boss.aimAngle) * dashSpeed * dt));
        bossEnemy.y = Math.max(60, Math.min(ARENA_H - 60, bossEnemy.y + Math.sin(boss.aimAngle) * dashSpeed * dt));
      } else if (skill.type === 'spiral_storm') {
        boss.spiralStep += dt;
        if (boss.spiralStep >= 0.09) {
          boss.spiralStep = 0;
          const arms = boss.overdrive ? 5 : boss.enraged ? 4 : 3;
          const base = this.elapsedSeconds * 4.8;
          for (let k = 0; k < arms; k++) {
            const a = base + (k / arms) * Math.PI * 2;
            this.enemyProjectiles.push({
              x: bossEnemy.x,
              y: bossEnemy.y,
              vx: Math.cos(a) * 280,
              vy: Math.sin(a) * 280,
              radius: 7.5,
              damage: Math.round(this.stage.bossContactDmg * 0.78),
              color: this.stage.bossSecondary,
              life: 3.4,
              fromBoss: true,
            });
          }
        }
      } else if (skill.type === 'bullet_curtain') {
        boss.curtainStep += dt;
        if (boss.curtainStep >= 0.11) {
          boss.curtainStep = 0;
          const streams = boss.overdrive ? 4 : 3;
          const baseCw = this.elapsedSeconds * 3.8;
          const baseCcw = -this.elapsedSeconds * 3.1;
          for (let k = 0; k < streams; k++) {
            const a1 = baseCw + (k / streams) * Math.PI * 2;
            const a2 = baseCcw + (k / streams) * Math.PI * 2;
            this.enemyProjectiles.push({
              x: bossEnemy.x,
              y: bossEnemy.y,
              vx: Math.cos(a1) * 295,
              vy: Math.sin(a1) * 295,
              radius: 7.5,
              damage: Math.round(this.stage.bossContactDmg * 0.76),
              color: '#F43F5E',
              life: 3.5,
              fromBoss: true,
              visualStyle: 'lance',
            });
            this.enemyProjectiles.push({
              x: bossEnemy.x,
              y: bossEnemy.y,
              vx: Math.cos(a2) * 215,
              vy: Math.sin(a2) * 215,
              radius: 7,
              damage: Math.round(this.stage.bossContactDmg * 0.72),
              color: '#A855F7',
              life: 4.0,
              fromBoss: true,
            });
          }
        }
      } else if (skill.type === 'beam_sweep') {
        const sweepProgress = 1 - Math.max(0, boss.stateTimer) / 1.45;
        const beamAngle = boss.aimAngle - 0.9 + sweepProgress * 1.8;
        const beamAngles = boss.overdrive ? [beamAngle, beamAngle + Math.PI] : [beamAngle];
        for (const ba of beamAngles) {
          const bx2 = bossEnemy.x + Math.cos(ba) * 680;
          const by2 = bossEnemy.y + Math.sin(ba) * 680;
          this.telegraphs.push({
            kind: 'beam',
            x: bossEnemy.x,
            y: bossEnemy.y,
            x2: bx2,
            y2: by2,
            progress: 1,
            color: '#FFFFFF',
          });
          if (this.pointToSegmentDist(this.px, this.py, bossEnemy.x, bossEnemy.y, bx2, by2) < this.pRadius + 13) {
            this.damagePlayer(Math.round(this.stage.bossContactDmg * 0.95), undefined, true);
          }
        }
      } else if (skill.type === 'cross_laser_grid') {
        const sweepProgress = 1 - Math.max(0, boss.stateTimer) / 1.45;
        const rotDir = boss.enraged ? 0.9 : 0.65;
        const baseRot = (boss.enraged ? Math.PI / 4 : 0) + sweepProgress * rotDir;
        for (let b = 0; b < 4; b++) {
          const ba = boss.aimAngle + baseRot + (b / 4) * Math.PI * 2;
          const bx2 = bossEnemy.x + Math.cos(ba) * 760;
          const by2 = bossEnemy.y + Math.sin(ba) * 760;
          this.telegraphs.push({
            kind: 'beam',
            x: bossEnemy.x,
            y: bossEnemy.y,
            x2: bx2,
            y2: by2,
            progress: 1,
            color: '#FFFFFF',
          });
          if (this.pointToSegmentDist(this.px, this.py, bossEnemy.x, bossEnemy.y, bx2, by2) < this.pRadius + 13) {
            this.damagePlayer(Math.round(this.stage.bossContactDmg * 0.92), undefined, true);
          }
        }
      }

      if (boss.stateTimer <= 0) {
        if ((skill.type === 'dash' || skill.type === 'chain_dash' || skill.type === 'pursuit_rush') && boss.enraged) {
          // Slam shockwave on dash finish when Enraged!
          for (let k = 0; k < 6; k++) {
            const sa = (k / 6) * Math.PI * 2;
            this.enemyProjectiles.push({
              x: bossEnemy.x,
              y: bossEnemy.y,
              vx: Math.cos(sa) * 235,
              vy: Math.sin(sa) * 235,
              radius: 6.5,
              damage: Math.round(this.stage.bossContactDmg * 0.68),
              color: '#FB923C',
              life: 2.4,
              fromBoss: true,
            });
          }
        }

        if (skill.type === 'chain_dash' && boss.chainRemaining > 0) {
          boss.chainRemaining -= 1;
          boss.state = 'telegraph';
          boss.stateTimer = boss.overdrive ? 0.34 : 0.42;
          boss.aimAngle = Math.atan2(this.py - bossEnemy.y, this.px - bossEnemy.x);
          soundEngine.playBossTelegraph();
        } else if (
          boss.enraged &&
          !boss.comboPending &&
          (skill.type === 'blink_ambush' || skill.type === 'pursuit_rush' || skill.type === 'ring_cage')
        ) {
          // Enraged Combo Follow-Up Attack!
          boss.comboPending = true;
          boss.state = 'telegraph';
          boss.activeSkill = { type: 'fan_burst', label: 'Combo Follow-Up Volley', telegraphDuration: 0.48, cooldownWeight: 1 };
          boss.stateTimer = 0.45;
          boss.aimAngle = Math.atan2(this.py - bossEnemy.y, this.px - bossEnemy.x);
          soundEngine.playBossTelegraph();
        } else {
          boss.comboPending = false;
          boss.state = 'chase';
          boss.activeSkill = null;
          const baseCd = Math.max(0.65, 1.85 - this.stage.islandNumber * 0.1);
          boss.cooldownTimer = boss.overdrive ? baseCd * 0.65 : boss.enraged ? baseCd * 0.8 : baseCd;
        }
      }
    }
  }

  private executeInstantBossSkill(bossEnemy: Enemy, skill: BossSkillDef) {
    const boss = this.boss!;
    const bulletDmg = Math.round(this.stage.bossContactDmg * 0.82);

    if (skill.type === 'fan_burst' || skill.type === 'shotgun_spread') {
      const count = skill.type === 'shotgun_spread' ? (boss.enraged ? 11 : 9) : boss.enraged ? 9 : 7;
      const spread = skill.type === 'shotgun_spread' ? 0.95 : 1.2;
      for (let i = 0; i < count; i++) {
        const a = boss.aimAngle + (i - (count - 1) / 2) * (spread / (count - 1));
        const spd = skill.type === 'shotgun_spread' ? 325 + (i % 2) * 55 : 295;
        this.enemyProjectiles.push({
          x: bossEnemy.x,
          y: bossEnemy.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          radius: 7.5,
          damage: bulletDmg,
          color: '#FB923C',
          life: 3.3,
          fromBoss: true,
          visualStyle: 'lance',
        });
      }
    } else if (skill.type === 'radial_ring') {
      const count = 14 + Math.floor(this.stage.islandNumber / 2) * 2;
      const waves = boss.enraged ? 2 : 1;
      for (let w = 0; w < waves; w++) {
        const offset = w * (Math.PI / count);
        const spd = w === 0 ? 265 : 195;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + offset;
          this.enemyProjectiles.push({
            x: bossEnemy.x,
            y: bossEnemy.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            radius: 7.5,
            damage: bulletDmg,
            color: w === 0 ? this.stage.bossSecondary : '#FACC15',
            life: 3.6,
            fromBoss: true,
          });
        }
      }
    } else if (skill.type === 'hazard_zones') {
      for (const hz of boss.hazardTargets) {
        this.zones.push({
          x: hz.x,
          y: hz.y,
          radius: 82,
          damagePerSec: bulletDmg,
          life: 4.4,
          maxLife: 4.4,
          color: '#EF4444',
          friendly: false,
          tickTimer: 0.05,
        });
      }
    } else if (skill.type === 'minion_summon') {
      const count = 3 + Math.floor(this.stage.islandNumber / 3) + (boss.enraged ? 1 : 0);
      for (let i = 0; i < count; i++) {
        if (this.enemies.length >= this.stage.maxEnemies + 4) break;
        const kind = i % 3 === 0 ? 'tank' : i % 2 === 0 ? 'charger' : 'shooter';
        this.spawnWaveEnemy(kind, { x: bossEnemy.x, y: bossEnemy.y }, undefined, 0.25);
      }
    } else if (skill.type === 'enrage_pulse' || skill.type === 'knockback_nova') {
      const rad = 235;
      this.pulses.push({
        x: bossEnemy.x,
        y: bossEnemy.y,
        radius: 25,
        maxRadius: rad,
        color: '#EF4444',
        life: 0.42,
        maxLife: 0.42,
        style: 'star',
      });
      const dx = this.px - bossEnemy.x;
      const dy = this.py - bossEnemy.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      if (d <= rad + this.pRadius) {
        this.damagePlayer(Math.round(this.stage.bossContactDmg * 1.18), undefined, true);
        this.px = Math.max(40, Math.min(ARENA_W - 40, this.px + (dx / d) * 125));
        this.py = Math.max(40, Math.min(ARENA_H - 40, this.py + (dy / d) * 125));
      }
      // Also emit 8 shockwave projectiles outward
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.enemyProjectiles.push({
          x: bossEnemy.x,
          y: bossEnemy.y,
          vx: Math.cos(a) * 255,
          vy: Math.sin(a) * 255,
          radius: 7,
          damage: Math.round(bulletDmg * 0.85),
          color: '#FB7185',
          life: 2.8,
          fromBoss: true,
        });
      }
    } else if (skill.type === 'homing_seekers') {
      const count = boss.overdrive ? 7 : boss.enraged ? 6 : 4;
      for (let i = 0; i < count; i++) {
        const a = boss.aimAngle + (i - (count - 1) / 2) * 0.34;
        this.enemyProjectiles.push({
          x: bossEnemy.x,
          y: bossEnemy.y,
          vx: Math.cos(a) * 235,
          vy: Math.sin(a) * 235,
          radius: 9,
          damage: bulletDmg,
          color: '#EC4899',
          life: 2.5,
          fromBoss: true,
          homingTime: 1.75,
          homingTurnRate: 2.35,
          splitCount: 3,
          visualStyle: 'seeker',
        });
      }
    } else if (skill.type === 'blink_ambush') {
      // Vanish burst at old position
      this.pulses.push({
        x: bossEnemy.x,
        y: bossEnemy.y,
        radius: 14,
        maxRadius: 110,
        color: '#A855F7',
        life: 0.3,
        maxLife: 0.3,
      });
      // Teleport to ambush coordinates
      bossEnemy.x = boss.blinkX;
      bossEnemy.y = boss.blinkY;
      bossEnemy.facingX = this.px >= bossEnemy.x ? 1 : -1;
      this.screenShake = 8;
      this.pulses.push({
        x: bossEnemy.x,
        y: bossEnemy.y,
        radius: 18,
        maxRadius: 155,
        color: '#E879F9',
        life: 0.38,
        maxLife: 0.38,
        style: 'star',
      });
      if (Math.hypot(this.px - bossEnemy.x, this.py - bossEnemy.y) <= 155 + this.pRadius) {
        this.damagePlayer(Math.round(this.stage.bossContactDmg * 1.1), undefined, true);
      }
      const burstCount = boss.enraged ? 14 : 10;
      for (let i = 0; i < burstCount; i++) {
        const a = (i / burstCount) * Math.PI * 2;
        this.enemyProjectiles.push({
          x: bossEnemy.x,
          y: bossEnemy.y,
          vx: Math.cos(a) * 270,
          vy: Math.sin(a) * 270,
          radius: 7.5,
          damage: bulletDmg,
          color: '#E879F9',
          life: 3.1,
          fromBoss: true,
        });
      }
    } else if (skill.type === 'ring_cage') {
      const cageR = 205;
      const totalOrbs = boss.enraged ? 16 : 13;
      const cx = boss.cageCenterX;
      const cy = boss.cageCenterY;
      for (let i = 0; i < totalOrbs; i++) {
        const a = (i / totalOrbs) * Math.PI * 2;
        let diff = a - boss.cageGapAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        // Leave clear safe escape corridor around cageGapAngle
        if (Math.abs(diff) < 0.34) continue;

        const ox = cx + Math.cos(a) * cageR;
        const oy = cy + Math.sin(a) * cageR;
        this.enemyProjectiles.push({
          x: ox,
          y: oy,
          vx: -Math.cos(a) * 125,
          vy: -Math.sin(a) * 125,
          radius: 8,
          damage: bulletDmg,
          color: '#FB7185',
          life: 2.1,
          fromBoss: true,
        });
      }
      // Also fire 3 aimed spears from boss toward the player
      const aimA = Math.atan2(this.py - bossEnemy.y, this.px - bossEnemy.x);
      for (let s = -1; s <= 1; s++) {
        const sa = aimA + s * 0.2;
        this.enemyProjectiles.push({
          x: bossEnemy.x,
          y: bossEnemy.y,
          vx: Math.cos(sa) * 310,
          vy: Math.sin(sa) * 310,
          radius: 7.5,
          damage: bulletDmg,
          color: '#FACC15',
          life: 3.0,
          fromBoss: true,
          visualStyle: 'lance',
        });
      }
    } else if (skill.type === 'boss_aegis_shield') {
      const barrierHp = Math.round(bossEnemy.maxHp * (boss.overdrive ? 0.16 : 0.13));
      boss.shieldHp = barrierHp;
      boss.maxShieldHp = barrierHp;
      boss.shieldTimer = 5.5;
      this.pulses.push({
        x: bossEnemy.x,
        y: bossEnemy.y,
        radius: 22,
        maxRadius: 140,
        color: '#A855F7',
        life: 0.4,
        maxLife: 0.4,
      });
      this.floatingTexts.push({
        x: bossEnemy.x,
        y: bossEnemy.y - 48,
        text: 'DARK AEGIS! BREAK SHIELD!',
        color: '#C084FC',
        life: 1.5,
        isBig: true,
      });
    }
  }

  private pointToSegmentDist(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
    const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
  }

  private damageEnemy(e: Enemy, amount: number, color: string, playSfx: boolean) {
    let adjusted =
      e.defenseReduction > 0
        ? Math.max(1, Math.round(amount * (1 - e.defenseReduction)))
        : amount;

    if (e.kind === 'boss' && this.boss) {
      if (this.boss.state === 'staggered') {
        adjusted = Math.round(adjusted * 1.4);
      }
      if (this.boss.shieldHp > 0) {
        const absorbed = Math.min(this.boss.shieldHp, adjusted);
        this.boss.shieldHp -= absorbed;
        adjusted -= absorbed;
        if (this.boss.shieldHp <= 0) {
          // Player broke the boss shield! Trigger Stagger!
          this.boss.shieldHp = 0;
          this.boss.maxShieldHp = 0;
          this.boss.shieldTimer = 0;
          this.boss.state = 'staggered';
          this.boss.staggerTimer = 2.2;
          this.boss.activeSkill = null;
          this.telegraphs = [];
          this.screenShake = 8;
          soundEngine.playBossShieldBreak();
          this.pulses.push({
            x: e.x,
            y: e.y,
            radius: 20,
            maxRadius: 190,
            color: '#FACC15',
            life: 0.42,
            maxLife: 0.42,
            style: 'star',
          });
          this.floatingTexts.push({
            x: e.x,
            y: e.y - 54,
            text: 'SHIELD BROKEN! STAGGERED!',
            color: '#FACC15',
            life: 1.6,
            isBig: true,
          });
        }
        if (adjusted <= 0) {
          e.hurtTimer = 0.06;
          if (playSfx) soundEngine.playHit();
          if (this.floatingTexts.length < 40) {
            this.floatingTexts.push({
              x: e.x + (Math.random() - 0.5) * 16,
              y: e.y - e.radius - 4,
              text: `${absorbed}`,
              color: '#C084FC',
              life: 0.5,
            });
          }
          return;
        }
      }
    }

    e.hp -= adjusted;
    e.hurtTimer = 0.08;
    if (playSfx) soundEngine.playHit();

    if (this.floatingTexts.length < 40) {
      this.floatingTexts.push({
        x: e.x + (Math.random() - 0.5) * 14,
        y: e.y - e.radius - 4,
        text: `${adjusted}`,
        color:
          e.kind === 'boss' && this.boss?.state === 'staggered'
            ? '#FACC15'
            : e.trait === 'iron_defense'
              ? '#7DD3FC'
              : color,
        life: 0.55,
      });
    }
  }

  private damagePlayer(rawAmount: number, attacker?: Enemy, fromBossSkill = false) {
    if (this.invulnTimer > 0 || this.ended) return;
    const isBossAttack = attacker?.kind === 'boss' || fromBossSkill;
    const titanLv = this.shieldLevels.get('titan_armor') ?? 0;
    const thornLv = this.shieldLevels.get('thorn_spire') ?? 0;
    const counterLv = this.shieldLevels.get('repulsor_pulse') ?? 0;
    const titanMit = titanLv >= 6 ? 0.35 : titanLv * 0.055;
    const thornMit = thornLv >= 6 ? 0.24 : thornLv * 0.04;
    const counterMit = counterLv > 0 ? (counterLv >= 6 ? 0.32 : 0.1 + counterLv * 0.035) : 0;
    const mitigation = Math.min(0.75, titanMit + thornMit + counterMit + this.baseDefenseMitigation);
    let dmg = Math.max(1, Math.round(rawAmount * (1 - mitigation)));

    this.invulnTimer = isBossAttack ? 0.28 : 0.45;
    this.hurtTimer = 0.2;
    this.screenShake = attacker?.kind === 'boss' ? 9 : 5;
    soundEngine.playPlayerDamage();

    // Wobbuffet Counter Stance reactive slam when hit!
    if (counterLv > 0 && this.counterReadyTimer <= 0) {
      this.triggerWobbuffetCounter(counterLv, rawAmount, attacker);
    }

    // Anti-facetank Boss Slam knockback if player tries to walk straight into the Boss
    if (attacker?.kind === 'boss') {
      const kdx = this.px - attacker.x;
      const kdy = this.py - attacker.y;
      const kd = Math.max(1, Math.hypot(kdx, kdy));
      this.px = Math.max(40, Math.min(ARENA_W - 40, this.px + (kdx / kd) * 115));
      this.py = Math.max(40, Math.min(ARENA_H - 40, this.py + (kdy / kd) * 115));
      this.floatingTexts.push({
        x: this.px,
        y: this.py - 32,
        text: `BOSS SLAM! -${dmg}`,
        color: '#F43F5E',
        life: 0.9,
        isBig: true,
      });
    }

    if ((titanLv > 0 || thornLv > 0) && attacker) {
      this.titanReflectTimer = 0.22;
      const reflectScale = attacker.kind === 'boss' ? 0.25 : 0.6 + titanLv * 0.35 + thornLv * 0.4;
      this.damageEnemy(attacker, Math.round(dmg * reflectScale), thornLv > 0 ? '#4ADE80' : '#94A3B8', false);
    }

    if (this.shield > 0) {
      this.aegisFlashTimer = 0.24;
      const prevShield = this.shield;
      const absorbed = Math.min(this.shield, dmg);
      this.shield -= absorbed;
      dmg -= absorbed;
      if (prevShield > 0 && this.shield <= 0) {
        soundEngine.playShieldBreak();
      } else {
        soundEngine.playShieldBlock();
      }
      // Emergency Substitute Doll deploys if Shield shatters
      const dollLv = this.shieldLevels.get('aegis_bubble') ?? 0;
      if (prevShield > 0 && this.shield <= 0 && dollLv > 0 && this.emergencyDollCooldown <= 0) {
        this.emergencyDollCooldown = 7.5;
        this.spawnSubstituteDoll(dollLv);
      }
    }

    if (dmg > 0) {
      this.hp = Math.max(0, this.hp - dmg);
    }

    if (this.hp <= 0) {
      this.finishRun(false);
    }
  }

  private handleEnemyDeath(e: Enemy) {
    this.kills += 1;
    const floralLv = this.shieldLevels.get('vampiric_siphon') ?? 0;
    const maxBlossoms = floralLv >= 6 ? 3 : 2;
    if (floralLv > 0 && e.trait !== 'normal' && Math.random() < 0.22 && this.healingBlossoms.length < maxBlossoms) {
      const isMega = floralLv >= 6;
      this.healingBlossoms.push({
        id: this.nextSubEntityId++,
        x: e.x,
        y: e.y,
        life: 10,
        maxLife: 10,
        healHp: isMega ? 20 : 6 + floralLv * 2,
        healShield: isMega ? 14 : 4 + Math.floor(floralLv * 1.5),
        isMega,
        bobOffset: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < (e.kind === 'boss' ? 28 : 6); i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * (e.kind === 'boss' ? 240 : 110);
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: e.kind === 'boss' ? 6 : 3.5,
        color: e.color,
        life: 0.45,
        maxLife: 0.45,
      });
    }

    if (e.kind === 'boss') {
      this.finishRun(true);
      return;
    }

    // Drop XP, Point Crystal, Heal Berry & rare Magnet Logo (< 10% drop chance)
    this.pickups.push({ x: e.x, y: e.y, kind: 'xp', value: e.xpValue, magnetized: false });
    if (Math.random() < 0.22 || e.kind === 'tank') {
      this.pickups.push({
        x: e.x + (Math.random() - 0.5) * 16,
        y: e.y + (Math.random() - 0.5) * 16,
        kind: 'point',
        value: e.pointValue,
        magnetized: false,
      });
    }
    if (Math.random() < 0.035) {
      this.pickups.push({ x: e.x, y: e.y, kind: 'heal', value: 25, magnetized: false });
    }
    const activeMagnets = this.pickups.reduce((n, p) => n + (p.kind === 'magnet' ? 1 : 0), 0);
    const magnetChance = e.kind === 'tank' || e.trait !== 'normal' ? 0.055 : 0.015;
    if (activeMagnets < 2 && Math.random() < magnetChance) {
      this.pickups.push({
        x: e.x + (Math.random() - 0.5) * 18,
        y: e.y + (Math.random() - 0.5) * 18,
        kind: 'magnet',
        value: 1,
        magnetized: false,
      });
    }
  }

  private updatePickups(dt: number) {
    const rad = this.getEffectivePickupRadius();
    const magnetLv = this.shieldLevels.get('magnet_overclock') ?? 0;
    const bonusPointsMult = magnetLv >= 6 ? 1.25 : 1 + magnetLv * 0.03;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      const dx = this.px - pk.x;
      const dy = this.py - pk.y;
      const d = Math.hypot(dx, dy);

      if (d <= rad) pk.magnetized = true;
      if (pk.magnetized && d > 1) {
        const pullSpeed = pk.superMagnet ? 880 : 480;
        pk.x += (dx / d) * pullSpeed * dt;
        pk.y += (dy / d) * pullSpeed * dt;
      }

      if (d <= this.pRadius + 14) {
        if (pk.kind === 'xp') {
          soundEngine.playPickup('xp');
          this.xp += pk.value;
          if (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.playerLevel += 1;
            this.xpToNext = Math.round(this.xpToNext * 1.18 + 14);
            const choices = this.generateLevelUpChoices();
            if (choices.length > 0) {
              this.paused = true;
              soundEngine.playLevelUp();
              this.onLevelUp(choices);
            } else {
              // All 11 slots are Lv.6 Mega! Reward bonus points & heal
              this.runPoints += Math.round(25 * this.pointMultiplier);
              this.hp = this.getEffectiveMaxHp();
            }
          }
        } else if (pk.kind === 'point') {
          soundEngine.playPickup('point');
          this.runPoints += Math.round(pk.value * this.pointMultiplier * bonusPointsMult);
        } else if (pk.kind === 'heal') {
          soundEngine.playPickup('heal');
          const maxHp = this.getEffectiveMaxHp();
          this.hp = Math.min(maxHp, this.hp + Math.round(maxHp * 0.22));
          this.floatingTexts.push({
            x: this.px,
            y: this.py - 28,
            text: '+HP',
            color: '#34D399',
            life: 0.7,
          });
        } else if (pk.kind === 'magnet') {
          soundEngine.playMagnetSweep();
          let pulledCount = 0;
          for (const other of this.pickups) {
            if (other !== pk) {
              other.magnetized = true;
              other.superMagnet = true;
              pulledCount++;
            }
          }
          this.pulses.push({
            x: this.px,
            y: this.py,
            radius: 20,
            maxRadius: 165,
            color: '#34D399',
            life: 0.42,
            maxLife: 0.42,
            style: 'repulsor',
          });
          this.floatingTexts.push({
            x: this.px,
            y: this.py - 34,
            text: pulledCount > 0 ? `MEGA MAGNET! (${pulledCount})` : 'MEGA MAGNET!',
            color: '#34D399',
            life: 1.15,
            isBig: true,
          });
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateMiniProtectors(dt: number) {
    for (let i = this.miniProtectors.length - 1; i >= 0; i--) {
      const m = this.miniProtectors[i];
      if (m.hurtTimer > 0) m.hurtTimer = Math.max(0, m.hurtTimer - dt);
      if (m.contactInvuln > 0) m.contactInvuln = Math.max(0, m.contactInvuln - dt);

      for (const [eid, cd] of m.hitCooldowns.entries()) {
        if (cd - dt <= 0) m.hitCooldowns.delete(eid);
        else m.hitCooldowns.set(eid, cd - dt);
      }

      // Randomize roaming waypoint around the main Pokémon
      m.wanderTimer -= dt;
      if (m.wanderTimer <= 0) {
        m.wanderTimer = 1.0 + Math.random() * 1.4;
        m.wanderAngle = Math.random() * Math.PI * 2;
        m.wanderRadius = 44 + Math.random() * 76;
      }

      const wanderX = Math.max(40, Math.min(ARENA_W - 40, this.px + Math.cos(m.wanderAngle) * m.wanderRadius));
      const wanderY = Math.max(40, Math.min(ARENA_H - 40, this.py + Math.sin(m.wanderAngle) * m.wanderRadius));

      // Attack nearest enemy near the protector or main Pokémon; otherwise wander randomly around main Pokémon
      const distFromPlayer = Math.hypot(m.x - this.px, m.y - this.py);
      const nearestThreat =
        distFromPlayer > 280
          ? null
          : this.findNearestEnemy(230, m.x, m.y) ?? this.findNearestEnemy(210, this.px, this.py);

      const tx = nearestThreat ? nearestThreat.x : wanderX;
      const ty = nearestThreat ? nearestThreat.y : wanderY;
      const dx = tx - m.x;
      const dy = ty - m.y;
      const d = Math.hypot(dx, dy);
      const moveSpd = distFromPlayer > 280 ? 330 : nearestThreat ? (m.isMega ? 295 : 250) : 145;
      if (d > 4) {
        m.x = Math.max(40, Math.min(ARENA_W - 40, m.x + (dx / d) * Math.min(d, moveSpd * dt)));
        m.y = Math.max(40, Math.min(ARENA_H - 40, m.y + (dy / d) * Math.min(d, moveSpd * dt)));
        m.facingX = dx >= 0 ? 1 : -1;
      } else if (!nearestThreat) {
        m.wanderTimer = Math.min(m.wanderTimer, 0.15);
      }

      // Block incoming enemy projectiles near this mini protector (costs 1 HP)
      for (let pIdx = this.enemyProjectiles.length - 1; pIdx >= 0; pIdx--) {
        const ep = this.enemyProjectiles[pIdx];
        if (Math.hypot(ep.x - m.x, ep.y - m.y) <= m.radius + ep.radius + 10) {
          m.hurtTimer = 0.14;
          m.hp -= 1;
          this.particles.push({
            x: ep.x,
            y: ep.y,
            vx: (Math.random() - 0.5) * 60,
            vy: (Math.random() - 0.5) * 60,
            size: 3.5,
            color: m.isMega ? '#FBBF24' : '#4ADE80',
            life: 0.25,
            maxLife: 0.25,
          });
          this.enemyProjectiles.splice(pIdx, 1);
          if (m.hp <= 0) break;
        }
      }

      // Attack & knock back touching enemies (costs 1 HP per contact exchange with brief i-frame)
      if (m.hp > 0) {
        for (const e of this.enemies) {
          if (m.hitCooldowns.has(e.id)) continue;
          const edx = e.x - m.x;
          const edy = e.y - m.y;
          const ed = Math.hypot(edx, edy);
          if (ed <= m.radius + e.radius + 4) {
            this.damageEnemy(e, m.damage, m.isMega ? '#FBBF24' : '#4ADE80', false);
            m.hitCooldowns.set(e.id, m.isMega ? 0.28 : 0.38);
            m.hurtTimer = 0.12;
            if (m.contactInvuln <= 0) {
              m.hp -= 1;
              m.contactInvuln = 0.45;
            }
            if (e.kind !== 'boss' && ed > 0) {
              e.x = Math.max(40, Math.min(ARENA_W - 40, e.x + (edx / ed) * 36));
              e.y = Math.max(40, Math.min(ARENA_H - 40, e.y + (edy / ed) * 36));
            }
            if (m.hp <= 0) break;
          }
        }
      }

      if (m.hp <= 0) {
        for (let k = 0; k < 5; k++) {
          const a = Math.random() * Math.PI * 2;
          this.particles.push({
            x: m.x,
            y: m.y,
            vx: Math.cos(a) * 70,
            vy: Math.sin(a) * 70,
            size: 3.5,
            color: m.isMega ? '#FBBF24' : '#4ADE80',
            life: 0.32,
            maxLife: 0.32,
          });
        }
        this.miniProtectors.splice(i, 1);
      }
    }
  }

  private updateVisuals(dt: number) {
    for (let i = this.swordSlashes.length - 1; i >= 0; i--) {
      this.swordSlashes[i].life -= dt;
      this.swordSlashes[i].x = this.px;
      this.swordSlashes[i].y = this.py;
      if (this.swordSlashes[i].life <= 0) this.swordSlashes.splice(i, 1);
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      this.bolts[i].life -= dt;
      if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
    }
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const pu = this.pulses[i];
      pu.life -= dt;
      const t = 1 - Math.max(0, pu.life) / pu.maxLife;
      pu.radius = pu.maxRadius * t;
      if (pu.life <= 0) this.pulses.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 28 * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  public finishRun(victory: boolean) {
    if (this.ended) return;
    this.ended = true;
    this.paused = true;
    if (victory) soundEngine.playVictory();
    else soundEngine.playGameOver();

    const extractorMult = 1 + this.equipment.point_extractor * 0.15;
    const bossBonus = victory ? Math.round(this.stage.bossRewardPoints * extractorMult) : 0;
    const basePoints = victory
      ? this.runPoints
      : Math.round(this.runPoints * 0.5 + this.kills * 0.5 * this.stage.pointMultiplier);
    const total = basePoints + bossBonus;

    const snap = this.getHudSnapshot();
    this.onRunEnd({
      victory,
      stageNumber: this.stage.stageNumber,
      stageName: this.stage.name,
      pokemonId: this.pokemon.id,
      pokemonName: this.pokemon.name,
      durationSeconds: Math.round(this.elapsedSeconds),
      kills: this.kills,
      bossDefeated: victory,
      basePointsEarned: basePoints,
      bossBonusPoints: bossBonus,
      extractorBonusPoints: Math.round(total - total / extractorMult),
      totalPointsEarned: total,
      newStageUnlocked: null, // Computed in App state against account
      playerLevelReached: this.playerLevel,
      loadout: {
        signature: snap.signatureSlot,
        weapons: snap.weaponSlots,
        shields: snap.shieldSlots,
      },
    });
  }

  public getHudSnapshot(): HudSnapshot {
    const bossEnemy = this.boss ? this.enemies.find((e) => e.id === this.boss!.enemyId) : undefined;
    const sig = this.pokemon.signature;

    const signatureSlot: LoadoutSlotState = {
      id: sig.id,
      kind: 'signature',
      name: sig.name,
      megaName: sig.megaName,
      level: this.signatureLevel,
      color: sig.color,
      megaColor: sig.megaColor,
    };

    const weaponSlots: LoadoutSlotState[] = Array.from(this.weaponLevels.entries()).map(([id, lv]) => {
      const def = SHARED_WEAPONS.find((w) => w.id === id)!;
      return {
        id,
        kind: 'weapon',
        name: def.name,
        megaName: def.megaName,
        level: lv,
        color: def.color,
        megaColor: def.megaColor,
      };
    });

    const shieldSlots: LoadoutSlotState[] = Array.from(this.shieldLevels.entries()).map(([id, lv]) => {
      const def = SHIELD_ITEMS.find((s) => s.id === id)!;
      return {
        id,
        kind: 'shield',
        name: def.name,
        megaName: def.megaName,
        level: lv,
        color: def.color,
        megaColor: def.megaColor,
      };
    });

    return {
      stageNumber: this.stage.stageNumber,
      stageName: this.stage.name,
      elapsedSeconds: this.elapsedSeconds,
      waveDuration: this.stage.waveDuration,
      hp: Math.ceil(this.hp),
      maxHp: this.getEffectiveMaxHp(),
      shield: Math.ceil(this.shield),
      maxShield: this.getEffectiveMaxShield(),
      xp: this.xp,
      xpToNext: this.xpToNext,
      playerLevel: this.playerLevel,
      runPoints: this.runPoints,
      kills: this.kills,
      bossActive: Boolean(bossEnemy),
      bossName: this.stage.bossName,
      bossTitle: this.stage.bossTitle,
      bossHp: bossEnemy ? Math.max(0, Math.ceil(bossEnemy.hp)) : 0,
      bossMaxHp: this.stage.bossHp,
      bossShield: this.boss ? Math.max(0, Math.ceil(this.boss.shieldHp)) : 0,
      bossMaxShield: this.boss ? this.boss.maxShieldHp : 0,
      bossEnraged: Boolean(this.boss?.enraged),
      bossStaggered: this.boss?.state === 'staggered',
      bossWarningText: this.bossWarningTimer > 0 ? `BOSS INCOMING: ${this.stage.bossName}` : null,
      bossActiveSkillText:
        this.boss?.state === 'staggered'
          ? 'STAGGERED! (+40% DMG)'
          : (this.boss?.state === 'telegraph' || this.boss?.state === 'executing') && this.boss.activeSkill
            ? this.boss.activeSkill.label
            : null,
      hordeWaveActive: !this.bossSpawned && this.hordeSurgeTimer > 0,
      hordeWaveNumber: this.nextHordeWaveIdx,
      hordeTotalWaves: SurvivorEngine.HORDE_WAVE_SCHEDULE.length,
      waveAlertText: !this.bossSpawned && this.hordeWarningTimer > 0 ? this.hordeWaveTitle : null,
      signatureSlot,
      weaponSlots,
      shieldSlots,
      specialName: this.pokemon.specialAttack.name,
      specialColor: this.pokemon.specialAttack.color,
      specialCooldown: this.specialCooldown,
      specialMaxCooldown: this.specialMaxCooldown,
    };
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number) {
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake * 1.4 : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake * 1.4 : 0;
    const camX = Math.max(0, Math.min(ARENA_W - width, this.px - width / 2)) + shakeX;
    const camY = Math.max(0, Math.min(ARENA_H - height, this.py - height / 2)) + shakeY;

    drawArenaBackground(ctx, width, height, camX, camY, ARENA_W, ARENA_H, this.stage);

    // 1. Ground zones
    for (const z of this.zones) {
      drawGroundZone(
        ctx,
        z.x,
        z.y,
        z.radius,
        z.color,
        z.friendly,
        z.life,
        z.maxLife,
        camX,
        camY,
        this.elapsedSeconds
      );
    }

    // 2. Boss Telegraphs (unmistakable geometric indicators)
    for (const t of this.telegraphs) {
      ctx.save();
      if (t.kind === 'line' || t.kind === 'beam') {
        ctx.beginPath();
        ctx.moveTo(t.x - camX, t.y - camY);
        ctx.lineTo((t.x2 ?? t.x) - camX, (t.y2 ?? t.y) - camY);
        const isLiveBeam = t.kind === 'beam' && t.progress >= 1;
        ctx.strokeStyle = isLiveBeam ? '#FFFFFF' : `${t.color}66`;
        ctx.lineWidth = isLiveBeam ? 20 : 34;
        ctx.lineCap = 'round';
        ctx.stroke();
        if (isLiveBeam) {
          ctx.strokeStyle = '#F43F5E';
          ctx.lineWidth = 34;
          ctx.globalAlpha = 0.4;
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else {
          ctx.strokeStyle = t.color;
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 8]);
          ctx.stroke();
        }
      } else if (t.kind === 'circle') {
        const rad = t.radius ?? 80;
        ctx.beginPath();
        ctx.arc(t.x - camX, t.y - camY, rad, 0, Math.PI * 2);
        ctx.fillStyle = `${t.color}24`;
        ctx.fill();
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(t.x - camX, t.y - camY, rad * t.progress, 0, Math.PI * 2);
        ctx.fillStyle = `${t.color}42`;
        ctx.fill();
      } else if (t.kind === 'cone') {
        const rad = t.radius ?? 320;
        const a = t.angle ?? 0;
        const sp = t.spread ?? 1;
        const isSafeGap = t.color === '#34D399';
        ctx.beginPath();
        ctx.moveTo(t.x - camX, t.y - camY);
        ctx.arc(t.x - camX, t.y - camY, rad, a - sp / 2, a + sp / 2);
        ctx.closePath();
        ctx.fillStyle = isSafeGap
          ? `rgba(52, 211, 153, ${0.18 + t.progress * 0.2})`
          : `${t.color}${Math.round((0.14 + t.progress * 0.22) * 255)
              .toString(16)
              .padStart(2, '0')}`;
        ctx.fill();
        ctx.strokeStyle = t.color;
        ctx.lineWidth = isSafeGap ? 2.6 : 2;
        if (isSafeGap) ctx.setLineDash([6, 4]);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Pickups (+ glowing magnet pull tethers & rare Magnet Logo drop)
    const magnetLv = this.shieldLevels.get('magnet_overclock') ?? 0;
    for (const pk of this.pickups) {
      const sx = pk.x - camX;
      const sy = pk.y - camY;
      if (pk.magnetized && (magnetLv > 0 || pk.superMagnet)) {
        ctx.save();
        ctx.strokeStyle = pk.superMagnet
          ? 'rgba(52, 211, 153, 0.48)'
          : magnetLv >= 6
            ? 'rgba(52, 211, 153, 0.35)'
            : 'rgba(16, 185, 129, 0.22)';
        ctx.lineWidth = pk.superMagnet ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(this.px - camX, this.py - camY);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      if (pk.kind === 'xp') {
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (pk.kind === 'point') {
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 7);
        ctx.lineTo(sx + 6, sy);
        ctx.lineTo(sx, sy + 7);
        ctx.lineTo(sx - 6, sy);
        ctx.closePath();
        ctx.fill();
      } else if (pk.kind === 'heal') {
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.arc(sx, sy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(sx - 3.5, sy - 1.2, 7, 2.4);
        ctx.fillRect(sx - 1.2, sy - 3.5, 2.4, 7);
      } else if (pk.kind === 'magnet') {
        const bob = Math.sin(this.elapsedSeconds * 5 + pk.x) * 2.5;
        const pulseR = 15 + Math.sin(this.elapsedSeconds * 6) * 2.2;
        ctx.translate(sx, sy + bob);

        // Glowing emerald aura halo
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // U-Shaped Horseshoe Magnet Logo
        ctx.lineCap = 'butt';
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, -1, 6.5, Math.PI, 0, false);
        ctx.stroke();

        // Magnet legs (left & right)
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-9, -1, 5, 5.5);
        ctx.fillRect(4, -1, 5, 5.5);

        // Silver/cyan magnetic pole tips
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-9, 3.5, 5, 4);
        ctx.fillRect(4, 3.5, 5, 4);

        // Subtle dark outline highlight on arch
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, -1, 8.8, Math.PI * 1.15, Math.PI * 1.85, false);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Shock Pulses
    for (const pu of this.pulses) {
      drawShockPulse(
        ctx,
        pu.x,
        pu.y,
        pu.radius,
        pu.maxRadius,
        pu.color,
        pu.life,
        pu.maxLife,
        camX,
        camY,
        pu.style
      );
    }

    // 1b. Klefki Trick Room Gravity Totems (ground warp zone + key ring beacon)
    if (this.gravityTotems.length > 0) {
      drawGravityTotems(ctx, this.gravityTotems, camX, camY, this.elapsedSeconds);
    }

    // 1c. Comfey Healing Blossoms
    if (this.healingBlossoms.length > 0) {
      drawHealingBlossoms(ctx, this.healingBlossoms, camX, camY, this.elapsedSeconds);
    }

    // 5. Enemies (+ Boss Shield Barrier & Stagger Halo)
    for (const e of this.enemies) {
      drawEnemyEntity(
        ctx,
        e.x - camX,
        e.y - camY,
        e.radius,
        e.color,
        e.kind,
        e.hp / e.maxHp,
        e.hurtTimer,
        Boolean(this.boss?.enraged),
        this.elapsedSeconds,
        e.secondaryColor,
        this.stage.stageNumber,
        e.spriteId,
        e.trait,
        e.facingX,
        e.kind === 'boss' ? this.boss?.shieldHp ?? 0 : 0,
        e.kind === 'boss' ? this.boss?.maxShieldHp ?? 0 : 0,
        e.kind === 'boss' && this.boss?.state === 'staggered',
        e.kind === 'boss' && Boolean(this.boss?.overdrive)
      );
    }

    // 5a. Glacier Iceberg Pillars & Substitute Decoy Dolls
    if (this.icePillars.length > 0) {
      drawIcePillars(ctx, this.icePillars, camX, camY, this.elapsedSeconds);
    }
    if (this.substituteDolls.length > 0) {
      drawSubstituteDolls(ctx, this.substituteDolls, camX, camY, this.elapsedSeconds);
    }

    // 5b. Arena Bombs (Voltorb Cluster & Frost)
    for (const b of this.bombs) {
      drawArenaBomb(
        ctx,
        {
          x: b.x,
          y: b.y,
          fuse: b.fuse,
          maxFuse: b.maxFuse,
          blastRadius: b.blastRadius,
          kind: b.kind,
          isMega: b.isMega,
        },
        camX,
        camY,
        this.elapsedSeconds
      );
    }

    // 6. Player Pokémon + Living Defense Systems
    drawPlayerPokemon(
      ctx,
      {
        x: this.px,
        y: this.py,
        radius: this.pRadius,
        facingX: this.facingX,
        facingY: this.facingY,
        hurtTimer: this.hurtTimer,
        shield: this.shield,
        maxShield: this.getEffectiveMaxShield(),
        bobPhase: this.bobPhase,
        isMoving: this.isMoving,
        attackPulse: this.attackPulse,
        magmaThrowTimer: this.magmaThrowTimer,
        magmaThrowAngle: this.magmaThrowAngle,
        defenses: {
          forcefieldLv: this.shieldLevels.get('forcefield') ?? 0,
          aegisLv: this.shieldLevels.get('aegis_bubble') ?? 0,
          repulsorLv: this.shieldLevels.get('repulsor_pulse') ?? 0,
          titanLv: this.shieldLevels.get('titan_armor') ?? 0,
          magnetLv,
          miniGuardianLv: this.shieldLevels.get('mini_guardian') ?? 0,
          thornSpireLv: this.shieldLevels.get('thorn_spire') ?? 0,
          chronoFrostLv: this.shieldLevels.get('chrono_frost_aura') ?? 0,
          vampiricLv: this.shieldLevels.get('vampiric_siphon') ?? 0,
          guardianMineLv: this.shieldLevels.get('guardian_mine') ?? 0,
          aegisFlashTimer: this.aegisFlashTimer,
          titanReflectTimer: this.titanReflectTimer,
          counterFlashTimer: this.counterFlashTimer,
          counterFlashAngle: this.counterFlashAngle,
          tailwindTimer: this.tailwindTimer,
        },
      },
      this.pokemon,
      camX,
      camY,
      this.elapsedSeconds
    );

    // 6b. Helper Companion Pokémon (Mini Attacker, Mini Guardian & Snorunt Cryo Buddy)
    drawHelperBuddies(
      ctx,
      this.px,
      this.py,
      camX,
      camY,
      this.weaponLevels.get('mini_attacker') ?? 0,
      this.shieldLevels.get('mini_guardian') ?? 0,
      this.weaponLevels.get('frost_nova_orb') ?? 0,
      this.elapsedSeconds
    );

    // 6c. Spawned Ferro-Seed Mini Protector Pokémon
    if (this.miniProtectors.length > 0) {
      drawMiniProtectors(
        ctx,
        this.miniProtectors.map((m) => ({
          x: m.x,
          y: m.y,
          radius: m.radius,
          isMega: m.isMega,
          facingX: m.facingX,
          hurtTimer: m.hurtTimer,
          hp: m.hp,
          maxHp: m.maxHp,
        })),
        camX,
        camY,
        this.elapsedSeconds
      );
    }

    // 6d. Close-Range Sacred Sword Slashes
    if (this.swordSlashes.length > 0) {
      drawSwordSlashes(ctx, this.swordSlashes, camX, camY);
    }

    // 7. Orbital Shurikens
    drawOrbitalBlades(
      ctx,
      this.px,
      this.py,
      camX,
      camY,
      this.weaponLevels.get('orbital_blades') ?? 0,
      this.orbitalAngle
    );

    // 8. Projectiles
    for (const p of this.playerProjectiles) {
      drawPlayerProjectile(
        ctx,
        {
          x: p.x,
          y: p.y,
          vx: p.vx,
          vy: p.vy,
          radius: p.radius,
          color: p.color,
          life: p.life,
          maxLife: p.maxLife,
          kind: p.kind,
          visualStyle: p.visualStyle,
          spinAngle: p.spinAngle,
          startX: p.startX,
          startY: p.startY,
          targetX: p.targetX,
          targetY: p.targetY,
          splashRadius: p.splashRadius,
          trail: p.trail ?? [],
        },
        camX,
        camY,
        this.elapsedSeconds
      );
    }

    for (const ep of this.enemyProjectiles) {
      const sx = ep.x - camX;
      const sy = ep.y - camY;
      if (ep.visualStyle === 'seeker') {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(this.elapsedSeconds * 8);
        ctx.fillStyle = ep.color;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const r = k % 2 === 0 ? ep.radius * 1.4 : ep.radius * 0.65;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (ep.visualStyle === 'lance') {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(Math.atan2(ep.vy, ep.vx));
        ctx.fillStyle = ep.color;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ep.radius * 1.65, 0);
        ctx.lineTo(-ep.radius * 1.1, -ep.radius * 0.72);
        ctx.lineTo(-ep.radius * 0.6, 0);
        ctx.lineTo(-ep.radius * 1.1, ep.radius * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = ep.color;
        ctx.beginPath();
        ctx.arc(sx, sy, ep.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // 9. Lightning Bolts
    for (const b of this.bolts) {
      drawLightningBolt(ctx, b.points, b.color, b.width, b.life, camX, camY, b.isSkyStrike);
    }

    // 10. Particles & Floating Damage Numbers
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - camX - pt.size / 2, pt.y - camY - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.font = ft.isBig ? '700 16px Outfit, sans-serif' : '700 12px "JetBrains Mono", monospace';
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x - camX, ft.y - camY);
    }
  }
}
