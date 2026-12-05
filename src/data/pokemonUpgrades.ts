import {
  EquipmentLevels,
  PokemonDef,
  PokemonStatKey,
  PokemonStatTrainingDef,
  PokemonStatUpgrades,
} from '../types/game';

export const DEFAULT_POKEMON_STAT_UPGRADES: PokemonStatUpgrades = {
  hp: 0,
  atk: 0,
  def: 0,
  spd: 0,
  special: 0,
};

export const POKEMON_STAT_TRAINING_DEFS: PokemonStatTrainingDef[] = [
  {
    key: 'hp',
    label: 'HP Vitality',
    shortDesc: 'Meningkatkan Max HP dasar Pokémon untuk bertahan lebih lama.',
    bonusPerLevelLabel: '+8% Max HP / Lv',
    maxLevel: 10,
    baseCost: 200,
    costMultiplier: 1.44,
    color: '#10B981',
  },
  {
    key: 'atk',
    label: 'Attack Power',
    shortDesc: 'Meningkatkan damage dasar seluruh senjata dan serangan utama.',
    bonusPerLevelLabel: '+7% Attack / Lv',
    maxLevel: 10,
    baseCost: 220,
    costMultiplier: 1.46,
    color: '#F59E0B',
  },
  {
    key: 'def',
    label: 'Defense Armor',
    shortDesc: 'Mengurangi damage masuk dan menambah Shield awal per ronde.',
    bonusPerLevelLabel: '+2.5% DEF & +6 Shield / Lv',
    maxLevel: 10,
    baseCost: 210,
    costMultiplier: 1.44,
    color: '#38BDF8',
  },
  {
    key: 'spd',
    label: 'Speed Agility',
    shortDesc: 'Meningkatkan kecepatan gerak untuk menghindari serangan boss.',
    bonusPerLevelLabel: '+3% Move Speed / Lv',
    maxLevel: 10,
    baseCost: 180,
    costMultiplier: 1.4,
    color: '#34D399',
  },
  {
    key: 'special',
    label: 'Special Mastery',
    shortDesc: 'Memperkuat damage Special Attack (10s) & Signature serta percepat cooldown.',
    bonusPerLevelLabel: '+10% Special & -0.3s CD / Lv',
    maxLevel: 10,
    baseCost: 250,
    costMultiplier: 1.46,
    color: '#A855F7',
  },
];

export function getPokemonStatUpgradesFor(
  map: Record<string, PokemonStatUpgrades> | undefined,
  pokemonId: string
): PokemonStatUpgrades {
  const existing = map?.[pokemonId];
  return {
    hp: existing?.hp ?? 0,
    atk: existing?.atk ?? 0,
    def: existing?.def ?? 0,
    spd: existing?.spd ?? 0,
    special: existing?.special ?? 0,
  };
}

export function getPokemonStatUpgradeCost(statKey: PokemonStatKey, currentLevel: number): number {
  const def = POKEMON_STAT_TRAINING_DEFS.find((d) => d.key === statKey);
  if (!def || currentLevel >= def.maxLevel) return 0;
  return Math.round(def.baseCost * Math.pow(def.costMultiplier, currentLevel));
}

export function computeEffectivePokemonStats(
  pokemon: PokemonDef,
  equipment: EquipmentLevels,
  upgrades: PokemonStatUpgrades
) {
  const hpMult = (1 + equipment.nano_vest * 0.15) * (1 + upgrades.hp * 0.08);
  const atkMult = (1 + equipment.power_core * 0.12) * (1 + upgrades.atk * 0.07);
  const spdMult = (1 + equipment.turbo_boots * 0.04) * (1 + upgrades.spd * 0.03);
  const defensePct = Math.round((upgrades.def * 2.5 + equipment.aegis_plating * 2.0) * 10) / 10;
  const shield = equipment.nano_vest * 12 + equipment.aegis_plating * 6 + upgrades.def * 6;
  const specialBonusPct = upgrades.special * 10;
  const specialCooldown = Math.max(7.0, Number((10 - upgrades.special * 0.3).toFixed(1)));

  return {
    hp: Math.round(pokemon.baseHp * hpMult),
    shield,
    atk: Math.round(pokemon.baseAtk * atkMult),
    defensePct,
    speed: Math.round(pokemon.baseSpeed * spdMult),
    specialBonusPct,
    specialCooldown,
    pointBonusPct: equipment.point_extractor * 15,
  };
}
