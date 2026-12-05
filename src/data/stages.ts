import { BossSkillDef, ElementType, IslandDef, StageDef } from '../types/game';

interface IslandBlueprint {
  islandNumber: number;
  name: string;
  subtitle: string;
  biomeType: IslandDef['biomeType'];
  arenaBg: string;
  arenaGrid: string;
  arenaAccent: string;
  primaryColor: string;
  secondaryColor: string;
  bossType: ElementType;
  bossSpriteId: string;
  bossName: string;
  bossTitle: string;
  subBoss1Name: string;
  subBoss1Title: string;
  subBoss2Name: string;
  subBoss2Title: string;
  minionSet: {
    swarmer: string;
    charger: string;
    shooter: string;
    tank: string;
  };
  minionThemeLabel: string;
  levelNames: [string, string, string];
  skills: BossSkillDef[];
}

const ISLAND_BLUEPRINTS: IslandBlueprint[] = [
  {
    islandNumber: 1,
    name: 'Viridian Venom Isle',
    subtitle: 'Toxic Jungle Archipelago',
    biomeType: 'jungle',
    arenaBg: '#0C1A14',
    arenaGrid: 'rgba(168, 85, 247, 0.08)',
    arenaAccent: '#A855F7',
    primaryColor: '#10B981',
    secondaryColor: '#9333EA',
    bossType: 'Grass',
    bossSpriteId: 'boss_scolipede',
    bossName: 'Shadow Scolipede',
    bossTitle: 'Venom Syndicate Overlord',
    subBoss1Name: 'Rogue Beedrill',
    subBoss1Title: 'Swarm Scout Captain',
    subBoss2Name: 'Venom Ariados',
    subBoss2Title: 'Canopy Trap Warden',
    minionSet: { swarmer: 'weedle', charger: 'beedrill', shooter: 'venonat', tank: 'ariados' },
    minionThemeLabel: 'Weedle · Beedrill · Venonat · Ariados',
    levelNames: ['Viridian Landing', 'Spore Canopy', 'Venom Throne'],
    skills: [
      { type: 'dash', label: 'Venom Rollout Blitz', telegraphDuration: 0.78, cooldownWeight: 1 },
      { type: 'fan_burst', label: 'Poison Barb Volley', telegraphDuration: 0.74, cooldownWeight: 1 },
      { type: 'ring_cage', label: 'Venom Trap Cage', telegraphDuration: 0.92, cooldownWeight: 0.95 },
      { type: 'homing_seekers', label: 'Toxic Seeker Spores', telegraphDuration: 0.78, cooldownWeight: 0.9 },
      { type: 'hazard_zones', label: 'Acid Spore Fissures', telegraphDuration: 0.88, cooldownWeight: 0.85 },
      { type: 'minion_summon', label: 'Call Swarm Drones', telegraphDuration: 0.8, cooldownWeight: 0.75 },
    ],
  },
  {
    islandNumber: 2,
    name: 'Cerulean Abyss Atoll',
    subtitle: 'Sunken Coral Reef',
    biomeType: 'ocean',
    arenaBg: '#091624',
    arenaGrid: 'rgba(56, 189, 248, 0.09)',
    arenaAccent: '#38BDF8',
    primaryColor: '#0284C7',
    secondaryColor: '#EF4444',
    bossType: 'Water',
    bossSpriteId: 'boss_sharpedo',
    bossName: 'Mega Sharpedo',
    bossTitle: 'Abyssal Fang Terror',
    subBoss1Name: 'Frenzy Crawdaunt',
    subBoss1Title: 'Tidal Raider',
    subBoss2Name: 'Abyssal Cloyster',
    subBoss2Title: 'Iron Shell Bastion',
    minionSet: { swarmer: 'carvanha', charger: 'crawdaunt', shooter: 'tentacool', tank: 'cloyster' },
    minionThemeLabel: 'Carvanha · Crawdaunt · Tentacool · Cloyster',
    levelNames: ['Coral Shoals', 'Trench Gate', 'Abyssal Maelstrom'],
    skills: [
      { type: 'chain_dash', label: 'Crunch Torpedo Blitz', telegraphDuration: 0.72, cooldownWeight: 1.1 },
      { type: 'fan_burst', label: 'Dark Hydro Slash', telegraphDuration: 0.7, cooldownWeight: 1.05 },
      { type: 'homing_seekers', label: 'Depth Charge Seekers', telegraphDuration: 0.76, cooldownWeight: 1 },
      { type: 'blink_ambush', label: 'Abyssal Dive Ambush', telegraphDuration: 0.82, cooldownWeight: 0.95 },
      { type: 'bullet_curtain', label: 'Whirlpool Dual Curtain', telegraphDuration: 0.78, cooldownWeight: 0.9 },
      { type: 'minion_summon', label: 'Summon Frenzy Pack', telegraphDuration: 0.8, cooldownWeight: 0.75 },
    ],
  },
  {
    islandNumber: 3,
    name: 'Lavender Phantom Isle',
    subtitle: 'Cursed Mist Necropolis',
    biomeType: 'crypt',
    arenaBg: '#140E21',
    arenaGrid: 'rgba(167, 139, 250, 0.09)',
    arenaAccent: '#A78BFA',
    primaryColor: '#7C3AED',
    secondaryColor: '#F43F5E',
    bossType: 'Ghost',
    bossSpriteId: 'boss_dusknoir',
    bossName: 'Dusknoir Reaper',
    bossTitle: 'Wicked Soul Harvester',
    subBoss1Name: 'Phantom Haunter',
    subBoss1Title: 'Shadow Stalker',
    subBoss2Name: 'Cursed Spiritomb',
    subBoss2Title: 'Keystone Jailer',
    minionSet: { swarmer: 'gastly', charger: 'haunter', shooter: 'misdreavus', tank: 'spiritomb' },
    minionThemeLabel: 'Gastly · Haunter · Misdreavus · Spiritomb',
    levelNames: ['Foggy Pier', 'Graveyard Spire', 'Reaper Sanctum'],
    skills: [
      { type: 'blink_ambush', label: 'Phantom Warp Ambush', telegraphDuration: 0.76, cooldownWeight: 1.1 },
      { type: 'ring_cage', label: 'Soul Prison Ring', telegraphDuration: 0.88, cooldownWeight: 1.05 },
      { type: 'hazard_zones', label: 'Cursed Grave Sigils', telegraphDuration: 0.86, cooldownWeight: 1 },
      { type: 'boss_aegis_shield', label: 'Spectral Ward Barrier', telegraphDuration: 0.7, cooldownWeight: 0.85 },
      { type: 'radial_ring', label: 'Hex Soul Ring', telegraphDuration: 0.76, cooldownWeight: 0.95 },
      { type: 'minion_summon', label: 'Raise Spectral Horde', telegraphDuration: 0.8, cooldownWeight: 0.8 },
    ],
  },
  {
    islandNumber: 4,
    name: 'Mt. Ember Caldera',
    subtitle: 'Obsidian Hellfire Island',
    biomeType: 'volcano',
    arenaBg: '#1E100E',
    arenaGrid: 'rgba(251, 146, 60, 0.1)',
    arenaAccent: '#FB923C',
    primaryColor: '#EA580C',
    secondaryColor: '#EF4444',
    bossType: 'Fire',
    bossSpriteId: 'boss_houndoom',
    bossName: 'Shadow Houndoom',
    bossTitle: 'Infernal Cerberus',
    subBoss1Name: 'Blaze Magmar',
    subBoss1Title: 'Cinder Bombardier',
    subBoss2Name: 'Molten Torkoal',
    subBoss2Title: 'Eruption Tortoise',
    minionSet: { swarmer: 'houndour', charger: 'magby', shooter: 'magmar', tank: 'torkoal' },
    minionThemeLabel: 'Houndour · Magby · Magmar · Torkoal',
    levelNames: ['Ash Beach', 'Magma Fissure', 'Inferno Crater'],
    skills: [
      { type: 'cross_laser_grid', label: 'Hellfire Cross Beams', telegraphDuration: 0.88, cooldownWeight: 1.1 },
      { type: 'hazard_zones', label: 'Infernal Eruptions', telegraphDuration: 0.82, cooldownWeight: 1.05 },
      { type: 'shotgun_spread', label: 'Dark Flame Barrage', telegraphDuration: 0.7, cooldownWeight: 1.05 },
      { type: 'chain_dash', label: 'Snarl Fang Blitz', telegraphDuration: 0.7, cooldownWeight: 0.95 },
      { type: 'homing_seekers', label: 'Cinder Hound Seekers', telegraphDuration: 0.74, cooldownWeight: 0.95 },
      { type: 'bullet_curtain', label: 'Pyre Vortex Curtain', telegraphDuration: 0.78, cooldownWeight: 0.85 },
      { type: 'minion_summon', label: 'Summon Hellhound Pack', telegraphDuration: 0.8, cooldownWeight: 0.8 },
    ],
  },
  {
    islandNumber: 5,
    name: 'Volt Reactor Isle',
    subtitle: 'Rogue Cyber Powerhouse',
    biomeType: 'reactor',
    arenaBg: '#111622',
    arenaGrid: 'rgba(250, 204, 21, 0.09)',
    arenaAccent: '#FACC15',
    primaryColor: '#EAB308',
    secondaryColor: '#DC2626',
    bossType: 'Electric',
    bossSpriteId: 'boss_electivire',
    bossName: 'Dark Electivire',
    bossTitle: 'Blackout Overload Tyrant',
    subBoss1Name: 'Rogue Electrode',
    subBoss1Title: 'Detonator Dynamo',
    subBoss2Name: 'Hyper Magnezone',
    subBoss2Title: 'Magnetic Core Sentinel',
    minionSet: { swarmer: 'voltorb', charger: 'electrode', shooter: 'magneton', tank: 'magnezone' },
    minionThemeLabel: 'Voltorb · Electrode · Magneton · Magnezone',
    levelNames: ['Dynamo Docks', 'Tesla Grid', 'Blackout Core'],
    skills: [
      { type: 'cross_laser_grid', label: 'Tesla Cross Overload', telegraphDuration: 0.84, cooldownWeight: 1.15 },
      { type: 'chain_dash', label: 'Wild Charge Chain', telegraphDuration: 0.68, cooldownWeight: 1.05 },
      { type: 'boss_aegis_shield', label: 'Capacitor Storm Shield', telegraphDuration: 0.7, cooldownWeight: 0.9 },
      { type: 'beam_sweep', label: 'Blackout Plasma Sweep', telegraphDuration: 0.84, cooldownWeight: 1 },
      { type: 'ring_cage', label: 'Magnetic Shock Cage', telegraphDuration: 0.84, cooldownWeight: 0.95 },
      { type: 'enrage_pulse', label: 'Short-Circuit Nova', telegraphDuration: 0.78, cooldownWeight: 0.9 },
      { type: 'minion_summon', label: 'Deploy Rogue Drones', telegraphDuration: 0.75, cooldownWeight: 0.8 },
    ],
  },
  {
    islandNumber: 6,
    name: 'Sky Pillar Stormpeak',
    subtitle: 'Floating Wyvern Spire',
    biomeType: 'sky',
    arenaBg: '#0E1B24',
    arenaGrid: 'rgba(244, 63, 94, 0.09)',
    arenaAccent: '#FB7185',
    primaryColor: '#312E81',
    secondaryColor: '#E11D48',
    bossType: 'Dragon',
    bossSpriteId: 'boss_hydreigon',
    bossName: 'Hydreigon Tyrant',
    bossTitle: 'Three-Headed Calamity',
    subBoss1Name: 'Savage Zweilous',
    subBoss1Title: 'Twin-Fang Marauder',
    subBoss2Name: 'Gargoyle Druddigon',
    subBoss2Title: 'Dragon Gatekeeper',
    minionSet: { swarmer: 'deino', charger: 'zweilous', shooter: 'noibat', tank: 'druddigon' },
    minionThemeLabel: 'Deino · Zweilous · Noibat · Druddigon',
    levelNames: ['Cloud Stratum', 'Wyvern Ridge', 'Hydra Apex'],
    skills: [
      { type: 'bullet_curtain', label: 'Tri-Head Draco Curtain', telegraphDuration: 0.75, cooldownWeight: 1.15 },
      { type: 'homing_seekers', label: 'Dark Dragon Seekers', telegraphDuration: 0.72, cooldownWeight: 1.1 },
      { type: 'cross_laser_grid', label: 'Tri-Beam Wyvern Cross', telegraphDuration: 0.82, cooldownWeight: 1.05 },
      { type: 'chain_dash', label: 'Brutal Swing Blitz', telegraphDuration: 0.65, cooldownWeight: 1 },
      { type: 'spiral_storm', label: 'Draco Meteor Spiral', telegraphDuration: 0.74, cooldownWeight: 1 },
      { type: 'minion_summon', label: 'Summon Wyvern Raiders', telegraphDuration: 0.78, cooldownWeight: 0.8 },
    ],
  },
  {
    islandNumber: 7,
    name: 'Crimson Iron Bastion',
    subtitle: 'Armored Warship Island',
    biomeType: 'fortress',
    arenaBg: '#131820',
    arenaGrid: 'rgba(225, 29, 72, 0.09)',
    arenaAccent: '#E11D48',
    primaryColor: '#991B1B',
    secondaryColor: '#CBD5E1',
    bossType: 'Steel',
    bossSpriteId: 'boss_bisharp',
    bossName: 'Bisharp Warlord',
    bossTitle: 'Ruthless Blade Shogun',
    subBoss1Name: 'Blade Klang',
    subBoss1Title: 'Gear Siege Captain',
    subBoss2Name: 'Crimson Skarmory',
    subBoss2Title: 'Steel Wing Knight',
    minionSet: { swarmer: 'pawniard', charger: 'aron', shooter: 'klang', tank: 'skarmory' },
    minionThemeLabel: 'Pawniard · Aron · Klang · Skarmory',
    levelNames: ['Steel Harbor', 'Foundry Rampart', 'Shogun Keep'],
    skills: [
      { type: 'boss_aegis_shield', label: 'Shogun Iron Bulwark', telegraphDuration: 0.68, cooldownWeight: 1.05 },
      { type: 'blink_ambush', label: 'Iaido Shadow Flash', telegraphDuration: 0.72, cooldownWeight: 1.1 },
      { type: 'ring_cage', label: 'Guillotine Blade Cage', telegraphDuration: 0.82, cooldownWeight: 1.05 },
      { type: 'pursuit_rush', label: 'Execution Rush', telegraphDuration: 0.68, cooldownWeight: 1.05 },
      { type: 'shotgun_spread', label: 'Steel Blade Scatter', telegraphDuration: 0.66, cooldownWeight: 1 },
      { type: 'knockback_nova', label: 'Iron Head Shockwave', telegraphDuration: 0.75, cooldownWeight: 0.95 },
      { type: 'minion_summon', label: 'Deploy Iron Cohort', telegraphDuration: 0.75, cooldownWeight: 0.85 },
    ],
  },
  {
    islandNumber: 8,
    name: 'Distortion Void Isle',
    subtitle: 'Inverted Antimatter Shard',
    biomeType: 'void',
    arenaBg: '#150C1E',
    arenaGrid: 'rgba(244, 63, 94, 0.1)',
    arenaAccent: '#F43F5E',
    primaryColor: '#334155',
    secondaryColor: '#F43F5E',
    bossType: 'Ghost',
    bossSpriteId: 'boss_giratina',
    bossName: 'Giratina Origin',
    bossTitle: 'Renegade Antimatter Devil',
    subBoss1Name: 'Cursed Banette',
    subBoss1Title: 'Grudge Puppeteer',
    subBoss2Name: 'Venom Drapion',
    subBoss2Title: 'Rift Scorpion King',
    minionSet: { swarmer: 'shuppet', charger: 'sableye', shooter: 'banette', tank: 'drapion' },
    minionThemeLabel: 'Shuppet · Sableye · Banette · Drapion',
    levelNames: ['Fractured Edge', 'Gravity Spiral', 'Antimatter Abyss'],
    skills: [
      { type: 'blink_ambush', label: 'Shadow Force Warp', telegraphDuration: 0.68, cooldownWeight: 1.15 },
      { type: 'cross_laser_grid', label: 'Antimatter Cross Grid', telegraphDuration: 0.78, cooldownWeight: 1.1 },
      { type: 'bullet_curtain', label: 'Distortion Void Curtain', telegraphDuration: 0.72, cooldownWeight: 1.1 },
      { type: 'boss_aegis_shield', label: 'Abyssal Distortion Shell', telegraphDuration: 0.68, cooldownWeight: 0.95 },
      { type: 'beam_sweep', label: 'Rift Hyper Sweep', telegraphDuration: 0.76, cooldownWeight: 1 },
      { type: 'hazard_zones', label: 'Rift Collapse Zones', telegraphDuration: 0.78, cooldownWeight: 1 },
      { type: 'chain_dash', label: 'Dimension Shift Ambush', telegraphDuration: 0.6, cooldownWeight: 0.95 },
      { type: 'minion_summon', label: 'Summon Void Stalkers', telegraphDuration: 0.75, cooldownWeight: 0.85 },
    ],
  },
  {
    islandNumber: 9,
    name: 'Lunar Eclipse Isle',
    subtitle: 'Corrupted Psychic Citadel',
    biomeType: 'lunar',
    arenaBg: '#0D1026',
    arenaGrid: 'rgba(192, 132, 252, 0.1)',
    arenaAccent: '#C084FC',
    primaryColor: '#4C1D95',
    secondaryColor: '#E879F9',
    bossType: 'Psychic',
    bossSpriteId: 'boss_dark_mewtwo',
    bossName: 'Shadow Armored Mewtwo',
    bossTitle: 'Corrupted Psychic Overlord',
    subBoss1Name: 'Overturn Malamar',
    subBoss1Title: 'Hypno Strategist',
    subBoss2Name: 'Eclipse Bronzong',
    subBoss2Title: 'Astral Bell Colossus',
    minionSet: { swarmer: 'inkay', charger: 'malamar', shooter: 'elgyem', tank: 'bronzong' },
    minionThemeLabel: 'Inkay · Malamar · Elgyem · Bronzong',
    levelNames: ['Moonlit Spire', 'Psi Laboratory', 'Eclipse Throne'],
    skills: [
      { type: 'boss_aegis_shield', label: 'Psionic Exo-Barrier', telegraphDuration: 0.65, cooldownWeight: 1.05 },
      { type: 'ring_cage', label: 'Telekinetic Prison Ring', telegraphDuration: 0.76, cooldownWeight: 1.1 },
      { type: 'homing_seekers', label: 'Mind Seeker Psystrikes', telegraphDuration: 0.68, cooldownWeight: 1.1 },
      { type: 'cross_laser_grid', label: 'Psi-Beam Matrix', telegraphDuration: 0.76, cooldownWeight: 1.1 },
      { type: 'bullet_curtain', label: 'Miracle Eye Curtain', telegraphDuration: 0.7, cooldownWeight: 1.05 },
      { type: 'blink_ambush', label: 'Teleport Mind Crush', telegraphDuration: 0.66, cooldownWeight: 1 },
      { type: 'hazard_zones', label: 'Psychic Rift Collapses', telegraphDuration: 0.76, cooldownWeight: 0.95 },
      { type: 'minion_summon', label: 'Summon Hypno Thralls', telegraphDuration: 0.75, cooldownWeight: 0.85 },
    ],
  },
  {
    islandNumber: 10,
    name: 'Origin Nightmare Isle',
    subtitle: 'Celestial Dark Apex',
    biomeType: 'origin',
    arenaBg: '#160B18',
    arenaGrid: 'rgba(244, 63, 94, 0.12)',
    arenaAccent: '#F43F5E',
    primaryColor: '#0F172A',
    secondaryColor: '#F43F5E',
    bossType: 'Mythic',
    bossSpriteId: 'boss_shadow_arceus',
    bossName: 'Shadow Arceus',
    bossTitle: 'Fallen Calamity Deity',
    subBoss1Name: 'Nightmare Darkrai',
    subBoss1Title: 'Void Dream Herald',
    subBoss2Name: 'Shadow Tyranitar',
    subBoss2Title: 'Armageddon Titan',
    minionSet: { swarmer: 'murkrow', charger: 'weavile', shooter: 'darkrai_shade', tank: 'tyranitar_dark' },
    minionThemeLabel: 'Murkrow · Weavile · Darkrai Shade · Shadow Tyranitar',
    levelNames: ['Dusk Stairway', 'Calamity Altar', 'Hall of Nightmare'],
    skills: [
      { type: 'cross_laser_grid', label: 'Judgment Eclipse Matrix', telegraphDuration: 0.72, cooldownWeight: 1.15 },
      { type: 'boss_aegis_shield', label: 'Multitype Dark Aegis', telegraphDuration: 0.62, cooldownWeight: 1.1 },
      { type: 'blink_ambush', label: 'Omnipresent Deity Blink', telegraphDuration: 0.62, cooldownWeight: 1.1 },
      { type: 'bullet_curtain', label: 'Calamity Omni Curtain', telegraphDuration: 0.66, cooldownWeight: 1.1 },
      { type: 'ring_cage', label: 'Celestial Doom Cage', telegraphDuration: 0.74, cooldownWeight: 1.05 },
      { type: 'homing_seekers', label: 'Judgment Seeker Spears', telegraphDuration: 0.66, cooldownWeight: 1.05 },
      { type: 'hazard_zones', label: 'Doomsday Meteor Pillars', telegraphDuration: 0.74, cooldownWeight: 1 },
      { type: 'chain_dash', label: 'Abyssal God Blitz', telegraphDuration: 0.58, cooldownWeight: 1 },
      { type: 'minion_summon', label: 'Summon Nightmare Legions', telegraphDuration: 0.72, cooldownWeight: 0.9 },
    ],
  },
];

export const ISLANDS: IslandDef[] = ISLAND_BLUEPRINTS.map((bp) => {
  const startStage = (bp.islandNumber - 1) * 3 + 1;
  return {
    islandNumber: bp.islandNumber,
    name: bp.name,
    subtitle: bp.subtitle,
    biomeType: bp.biomeType,
    primaryColor: bp.primaryColor,
    secondaryColor: bp.secondaryColor,
    bossSpriteId: bp.bossSpriteId,
    bossName: bp.bossName,
    bossTitle: bp.bossTitle,
    stageNumbers: [startStage, startStage + 1, startStage + 2],
  };
});

export const STAGES: StageDef[] = ISLAND_BLUEPRINTS.flatMap((bp) => {
  const levels: Array<1 | 2 | 3> = [1, 2, 3];
  return levels.map((lvlIdx) => {
    const stageNumber = (bp.islandNumber - 1) * 3 + lvlIdx;
    const isl = bp.islandNumber;
    const isIslandBoss = lvlIdx === 3;
    const subFactor = lvlIdx === 1 ? 0.88 : lvlIdx === 2 ? 1.08 : 1.38;

    // Exponentially rewarding difficulty curve across 30 levels (1..30)
    const enemyHpScale = Number((1.05 * Math.pow(1.135, stageNumber - 1)).toFixed(2));
    const enemyDmgScale = Number((1.08 * Math.pow(1.078, stageNumber - 1)).toFixed(2));
    const enemySpeedScale = Number((1.02 + (stageNumber - 1) * 0.017).toFixed(2));
    const maxEnemies = Math.min(132, Math.round(48 + stageNumber * 2.8));
    const spawnBatchMax = stageNumber <= 4 ? 2 : stageNumber <= 12 ? 3 : stageNumber <= 22 ? 4 : 5;
    const eliteChance = Number(Math.min(0.68, 0.1 + (stageNumber - 1) * 0.02).toFixed(2));
    const pointMultiplier = Number((1.0 * Math.pow(1.135, stageNumber - 1)).toFixed(2));

    const bossHp = Math.round(16500 * Math.pow(1.102, stageNumber - 1) * subFactor);
    const bossSpeed = Math.round(142 + stageNumber * 2.8 + (isIslandBoss ? 14 : 0));
    const bossContactDmg = Math.round((44 + stageNumber * 4.2) * (isIslandBoss ? 1.24 : 1.0));
    const bossRewardPoints = Math.round(520 * Math.pow(1.15, stageNumber - 1) * (isIslandBoss ? 1.45 : 1.0));

    const bossSpriteId =
      lvlIdx === 1
        ? bp.minionSet.charger
        : lvlIdx === 2
          ? bp.minionSet.tank
          : bp.bossSpriteId;
    const bossName =
      lvlIdx === 1 ? bp.subBoss1Name : lvlIdx === 2 ? bp.subBoss2Name : bp.bossName;
    const bossTitle =
      lvlIdx === 1 ? bp.subBoss1Title : lvlIdx === 2 ? bp.subBoss2Title : bp.bossTitle;

    const skillSliceCount = lvlIdx === 1 ? Math.min(4, bp.skills.length) : lvlIdx === 2 ? Math.min(5, bp.skills.length) : bp.skills.length;

    return {
      stageNumber,
      islandNumber: isl,
      islandName: bp.name,
      islandLevelIndex: lvlIdx,
      name: bp.levelNames[lvlIdx - 1],
      biome: `${bp.name} · Lv.${isl}-${lvlIdx}`,
      arenaBg: bp.arenaBg,
      arenaGrid: bp.arenaGrid,
      arenaAccent: bp.arenaAccent,
      waveDuration: 240,
      enemyHpScale,
      enemyDmgScale,
      enemySpeedScale,
      maxEnemies,
      spawnBatchMax,
      eliteChance,
      pointMultiplier,
      bossSpriteId,
      bossName,
      bossTitle,
      bossType: bp.bossType,
      bossColor: bp.primaryColor,
      bossSecondary: bp.secondaryColor,
      bossHp,
      bossSpeed,
      bossContactDmg,
      bossRewardPoints,
      bossSkills: bp.skills.slice(0, skillSliceCount),
      minionSet: bp.minionSet,
      minionThemeLabel: bp.minionThemeLabel,
      hasEnragedPhase: true,
      recommendedPower: Math.max(0, Math.round((stageNumber - 1) * 1.5)),
    };
  });
});

export function getStageByNumber(stageNumber: number): StageDef {
  return STAGES.find((s) => s.stageNumber === stageNumber) ?? STAGES[0];
}

export function getIslandByNumber(islandNumber: number): IslandDef {
  return ISLANDS.find((i) => i.islandNumber === islandNumber) ?? ISLANDS[0];
}
