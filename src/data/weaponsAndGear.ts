import { EquipmentDef, EquipmentId, SharedWeaponDef, SharedWeaponId, ShieldItemDef, ShieldItemId } from '../types/game';

export const SHARED_WEAPONS: SharedWeaponDef[] = [
  {
    id: 'boomerang',
    name: 'Poké-Boomerang',
    megaName: 'Hyper Master Boomerang',
    description: 'Throws returning boomerang discs that slice enemies both ways.',
    megaDescription: 'Launches 4 piercing Master Discs that orbit briefly at apex.',
    color: '#F43F5E',
    megaColor: '#A855F7',
    baseDamage: 24,
    baseCooldown: 1.45,
  },
  {
    id: 'rockets',
    name: 'Homing Rocket Pod',
    megaName: 'Swarm Salvo Overdrive',
    description: 'Fires heat-seeking micro missiles that track priority foes.',
    megaDescription: 'Unleashes 6 explosive cluster warheads with heavy splash damage.',
    color: '#FB923C',
    megaColor: '#FACC15',
    baseDamage: 22,
    baseCooldown: 1.5,
  },
  {
    id: 'orbital_blades',
    name: 'Orbital Shuriken Ring',
    megaName: 'Infinity Shuriken Halo',
    description: 'Spinning shurikens whirl on their own axis while orbiting around you.',
    megaDescription: '6 high-speed plasma shurikens with expanded radius and heavy knockback.',
    color: '#38BDF8',
    megaColor: '#22D3EE',
    baseDamage: 16,
    baseCooldown: 0.1, // continuous orbit
  },
  {
    id: 'sky_thunder',
    name: 'Sacred Sword Slash',
    megaName: 'Excalibur Nova Blade',
    description: 'Delivers fast close-range sweeping sword slashes that cleave nearby enemies.',
    megaDescription: 'Massive 360° twin greatsword cross-slashes with shockwave knockback.',
    color: '#FACC15',
    megaColor: '#60A5FA',
    baseDamage: 36,
    baseCooldown: 0.95,
  },
  {
    id: 'magma_flask',
    name: 'Magma Flask',
    megaName: 'Volcanic Blight Caldera',
    description: 'Lobs volatile flasks that shatter into bubbling, lively magma pools.',
    megaDescription: 'Huge simmering lava calderas that erupt with embers and melt swarms.',
    color: '#EA580C',
    megaColor: '#EF4444',
    baseDamage: 18,
    baseCooldown: 1.9,
  },
  {
    id: 'twin_laser',
    name: 'Twin Laser Repeater',
    megaName: 'Prism Hyperbeam Array',
    description: 'Rapidly fires twin piercing laser bolts toward the nearest threat.',
    megaDescription: 'Quad prism hyperbeams with extreme velocity and critical pierce.',
    color: '#34D399',
    megaColor: '#E879F9',
    baseDamage: 19,
    baseCooldown: 0.72,
  },
  {
    id: 'cluster_bomb',
    name: 'Voltorb Bomb Drop',
    megaName: 'Electrode Mega Cluster',
    description: 'Drops pulsing Poké-bombs that detonate in high-damage blasts on proximity or fuse.',
    megaDescription: 'Drops giant cluster bombs that split into 4 secondary shockwave mines.',
    color: '#EF4444',
    megaColor: '#FACC15',
    baseDamage: 48,
    baseCooldown: 1.75,
  },
  {
    id: 'mini_attacker',
    name: 'Pichu Attack Buddy',
    megaName: 'Striker Pichu Squad',
    description: 'Mini partner Pichu orbits beside you & fires homing sparks (+1 Pichu per level).',
    megaDescription: 'Commands 6 hyper-charged Pichu companions firing twin piercing spark bolts.',
    color: '#FDE047',
    megaColor: '#F97316',
    baseDamage: 15,
    baseCooldown: 0.52,
  },
  {
    id: 'plasma_whip',
    name: 'Solar Vine Cleave',
    megaName: 'Giga Crescent Cleaver',
    description: 'Sweeps wide crescent energy slashes that carve through dense swarms.',
    megaDescription: 'Unleashes 360° giant solar crescents with massive reach and knockback.',
    color: '#A3E635',
    megaColor: '#22C55E',
    baseDamage: 28,
    baseCooldown: 1.25,
  },
  {
    id: 'frost_nova_orb',
    name: 'Snorunt Cryo Buddy',
    megaName: 'Cryo Snorunt Legion',
    description: 'Mini cryo Pokémon hovers beside you & shoots chilling ice bolts (+1 buddy per level).',
    megaDescription: 'Commands 6 cryo companions firing twin piercing ice lances that chill packs.',
    color: '#67E8F9',
    megaColor: '#38BDF8',
    baseDamage: 17,
    baseCooldown: 0.68,
  },
];

export const SHIELD_ITEMS: ShieldItemDef[] = [
  {
    id: 'forcefield',
    name: 'Mirror Coat Prism',
    megaName: 'Prismatic Mirror Ward',
    description: 'Conjures floating Mirror Coat prisms that intercept & reflect enemy shots back + Max Shield.',
    megaDescription: '4 crystalline mirrors bounce shots back at 2.5x damage + unleash counter-lasers.',
    color: '#F472B6',
    megaColor: '#38BDF8',
  },
  {
    id: 'aegis_bubble',
    name: 'Substitute Decoy Doll',
    megaName: 'Shadow Clone Sanctuary',
    description: 'Deploys Substitute plush decoys that taunt mobs away, absorb hits & boost Max Shield.',
    megaDescription: 'Up to 3 tanky decoys lure crowds and detonate in dizzying blasts on break.',
    color: '#22C55E',
    megaColor: '#34D399',
  },
  {
    id: 'repulsor_pulse',
    name: 'Wobbuffet Counter Stance',
    megaName: 'Destiny Retaliation',
    description: 'Cuts incoming hit damage & triggers an explosive Counter Slam knocking attackers back.',
    megaDescription: 'Heavy damage cut + massive directional Counter waves that stun attackers.',
    color: '#60A5FA',
    megaColor: '#A855F7',
  },
  {
    id: 'titan_armor',
    name: 'Titan Armor Plating',
    megaName: 'Adamantite Core',
    description: 'Encases you in a large armored barrier shield, cutting damage and boosting Max HP.',
    megaDescription: 'Massive golden bastion shield with +35% mitigation and lethal thorns.',
    color: '#94A3B8',
    megaColor: '#FBBF24',
  },
  {
    id: 'magnet_overclock',
    name: 'Magnet & Overclock Module',
    megaName: 'Chrono-Vacuum Core',
    description: 'Expands pickup magnet radius and accelerates all weapon cooldowns.',
    megaDescription: 'Arena-wide gem pull, +28% haste, and +25% bonus Points.',
    color: '#10B981',
    megaColor: '#34D399',
  },
  {
    id: 'mini_guardian',
    name: 'Togepi Guardian Buddy',
    megaName: 'Twin Sentinel Spirits',
    description: 'Mini guardian Pokémon hovers nearby, zapping enemy bullets & healing Shield.',
    megaDescription: '2 Sentinel buddies rapidly erase enemy shots and restore HP + Shield.',
    color: '#F472B6',
    megaColor: '#FDE047',
  },
  {
    id: 'thorn_spire',
    name: 'Ferro-Seed Guard',
    megaName: 'Iron Seed Legion',
    description: 'Spawns a mini Ferro-Seed (10 HP, max 8) every 3s that roams around you & attacks nearest foes.',
    megaDescription: 'Summons golden Ferro-Seeds (10 HP, max 8) every 3s with heavy slams & shot blocking.',
    color: '#4ADE80',
    megaColor: '#FBBF24',
  },
  {
    id: 'chrono_frost_aura',
    name: 'Glacier Iceberg Wall',
    megaName: 'Glacial Fortress Pillars',
    description: 'Erects physical crystal Iceberg Pillars that block enemy paths & shatter incoming shots.',
    megaDescription: '18 giant ice monoliths form a full 360° fortress ring around you with lethal frost shatters.',
    color: '#7DD3FC',
    megaColor: '#E0F2FE',
  },
  {
    id: 'vampiric_siphon',
    name: 'Comfey Floral Rescue',
    megaName: 'Aromatherapy Life Bloom',
    description: 'Blooms healing flower wreaths on the field that restore HP/Shield & grant a Dodge Speed burst.',
    megaDescription: 'Rapidly drops Mega Blossoms granting full sustain + high-speed Tailwind dashes.',
    color: '#FB7185',
    megaColor: '#4ADE80',
  },
  {
    id: 'guardian_mine',
    name: 'Klefki Trick Room Totem',
    megaName: 'Chrono Gravity Beacon',
    description: 'Plants a floating Key Totem creating a warp zone that slows enemy bullets & pulls mobs away.',
    megaDescription: 'Dual Trick Room totems cut enemy bullet speed by 65%, anchor mobs & boost Max Shield.',
    color: '#A78BFA',
    megaColor: '#FACC15',
  },
];

export const PERMANENT_EQUIPMENT: EquipmentDef[] = [
  {
    id: 'power_core',
    name: 'Power Core',
    shortDesc: 'Amplifies base attack power for all Pokémon across every stage.',
    bonusPerLevelLabel: '+12% Base ATK',
    maxLevel: 15,
    baseCost: 300,
    costMultiplier: 1.48,
  },
  {
    id: 'nano_vest',
    name: 'Nano-Weave Vest',
    shortDesc: 'Reinforces starting Max HP and adds baseline Shield barrier.',
    bonusPerLevelLabel: '+15% HP & +12 Shield',
    maxLevel: 15,
    baseCost: 280,
    costMultiplier: 1.45,
  },
  {
    id: 'aegis_plating',
    name: 'Aegis Armor Plate',
    shortDesc: 'Hardens outer defense to cut incoming damage across all stages.',
    bonusPerLevelLabel: '+2% Defense & +6 Shield',
    maxLevel: 15,
    baseCost: 310,
    costMultiplier: 1.46,
  },
  {
    id: 'turbo_boots',
    name: 'Turbo Boots',
    shortDesc: 'Increases movement speed for dodging telegraphs and expands gem magnet.',
    bonusPerLevelLabel: '+4% Speed & +12% Magnet',
    maxLevel: 15,
    baseCost: 260,
    costMultiplier: 1.44,
  },
  {
    id: 'point_extractor',
    name: 'Point Extractor',
    shortDesc: 'Multiplies Points earned from crystals, kills, and Boss bounties.',
    bonusPerLevelLabel: '+15% Points Earned',
    maxLevel: 15,
    baseCost: 360,
    costMultiplier: 1.5,
  },
];

export function getEquipmentCost(eqId: EquipmentId, currentLevel: number): number {
  const def = PERMANENT_EQUIPMENT.find((e) => e.id === eqId)!;
  if (currentLevel >= def.maxLevel) return 0;
  return Math.round((def.baseCost * Math.pow(def.costMultiplier, currentLevel)) / 10) * 10;
}

export interface PoolItemEffectDetail {
  role: string;
  effects: string[];
}

export const WEAPON_EFFECT_DETAILS: Record<SharedWeaponId, PoolItemEffectDetail> = {
  boomerang: {
    role: 'Serangan Piercing Bolak-Balik',
    effects: [
      'Melempar cakram bumerang ke arah musuh terdekat lalu kembali ke arahmu.',
      'Menembus banyak musuh sekaligus saat pergi maupun saat kembali.',
      'Naik level menambah jumlah cakram (+24% power & cooldown lebih cepat).',
    ],
  },
  rockets: {
    role: 'Rudal Homing & Ledakan Area',
    effects: [
      'Menembakkan roket pencari target (homing) yang otomatis mengejar musuh.',
      'Meledak saat mengenai target dan memberi splash damage ke kerumunan sekitar.',
      'Efektif untuk mencicil HP boss maupun gerombolan dari jarak aman.',
    ],
  },
  orbital_blades: {
    role: 'Shuriken Pertahanan Jarak Dekat',
    effects: [
      'Shuriken berputar pada porosnya sekaligus mengitari Pokémon utama terus-menerus.',
      'Melindungi dari musuh yang mencoba mendekat dari segala arah.',
      'Naik level menambah jumlah shuriken (hingga 6) serta memperluas radius putaran.',
    ],
  },
  sky_thunder: {
    role: 'Tebasan Pedang Jarak Dekat & Knockback',
    effects: [
      'Melancarkan tebasan pedang cepat ke arah musuh di jarak dekat.',
      'Menghasilkan damage tinggi dan mendorong mundur (knockback) musuh di area tebasan.',
      'Sangat kuat untuk membuka jalan saat terkepung wave serbuan.',
    ],
  },
  magma_flask: {
    role: 'Area Bakar & Slow Berkelanjutan',
    effects: [
      'Melempar botol magma yang pecah menjadi genangan lava aktif di tanah.',
      'Memberikan burn damage berkelanjutan dan efek slow kepada musuh di atas lava.',
      'Naik level memperbesar luas genangan lava dan intensitas damage.',
    ],
  },
  twin_laser: {
    role: 'Tembakan Laser Cepat Beruntun',
    effects: [
      'Menembakkan dua sinar laser paralel berkecepatan sangat tinggi ke musuh terdekat.',
      'Mampu menembus beberapa target dalam satu garis lurus.',
      'Cooldown singkat sehingga sangat konsisten untuk DPS target tunggal & boss.',
    ],
  },
  cluster_bomb: {
    role: 'Bom Area Damage Tinggi',
    effects: [
      'Menjatuhkan bom Voltorb yang meledak saat tersentuh musuh atau sumbu habis.',
      'Menghasilkan ledakan AoE besar untuk membersihkan kerumunan musuh tebal.',
      'Pada Lv.6 Mega, ledakan utama memecah menjadi ranjau kejutan tambahan.',
    ],
  },
  mini_attacker: {
    role: 'Rekan Pichu Penembak Otomatis',
    effects: [
      'Memanggil mini Pokémon Pichu yang mengorbit dan menembak spark homing.',
      'Setiap naik 1 level menambah +1 Pichu (maksimal 6 Pichu di Lv.6 Mega).',
      'Menembak target terdekat secara mandiri tanpa perlu diarahkan.',
    ],
  },
  plasma_whip: {
    role: 'Gelombang Sabit Penembus Kerumunan',
    effects: [
      'Melepas tebasan energi sabit lebar yang menembus banyak musuh sekaligus.',
      'Jangkauan lebar sangat efektif menyapu barisan depan horde wave.',
      'Naik level menambah jumlah gelombang tebasan dan lebar area serangan.',
    ],
  },
  frost_nova_orb: {
    role: 'Rekan Snorunt Penembak Cryo Slow',
    effects: [
      'Memanggil mini Pokémon Snorunt yang melayang dan menembakkan peluru es cryo.',
      'Setiap naik 1 level menambah +1 Snorunt (maksimal 6 rekan di Lv.6 Mega).',
      'Peluru es menembus musuh dan memberikan efek slow untuk memperlambat pergerakan.',
    ],
  },
};

export const SHIELD_EFFECT_DETAILS: Record<ShieldItemId, PoolItemEffectDetail> = {
  forcefield: {
    role: 'Pemantul Peluru Mirror Coat & Max Shield',
    effects: [
      'Memanggil kristal Mirror Coat yang melayang & mencegat proyektil musuh.',
      'Peluru yang terkena cermin langsung dipantulkan balik menjadi serangan balasan ke musuh!',
      'Menambah +14 Max Shield per level; di Lv.6 Mega memanggil 4 cermin dengan pantulan 2.5x damage.',
    ],
  },
  aegis_bubble: {
    role: 'Boneka Umpan Substitute & Max Shield',
    effects: [
      'Menjatuhkan boneka Substitute di arena yang memancing (taunt) musuh agar menyerang boneka, bukan kamu.',
      'Boneka menyerap tabrakan & tembakan musuh, lalu meledak mendorong musuh saat hancur.',
      'Menambah +20 Max Shield per level dan memanggil boneka darurat jika Shield pecah.',
    ],
  },
  repulsor_pulse: {
    role: 'Stance Counter Penahan & Pemukul Balik',
    effects: [
      'Mengurangi damage serangan masuk (10% + 4% per level, hingga 32% di Lv.6 Mega).',
      'Saat terkena serangan atau saat stance siap, bayangan Wobbuffet melepaskan Counter Slam ke arah penyerang!',
      'Gelombang Counter memberi damage besar, mendorong mundur, dan memperlambat musuh.',
    ],
  },
  titan_armor: {
    role: 'Perisai Besar, Pengurang Damage & Max HP',
    effects: [
      'Membungkus karakter dengan perisai oktagonal besar yang kokoh.',
      'Menambah +10% Max HP dan mengurangi damage masuk (+5.5% per level, 35% di Mega).',
      'Memantulkan sebagian damage (thorns) ke musuh yang menyerang secara langsung.',
    ],
  },
  magnet_overclock: {
    role: 'Magnet EXP, Cooldown Haste & Bonus Point',
    effects: [
      'Memperluas jangkauan hisap kristal EXP, Point, dan Berry secara drastis.',
      'Mempercepat cooldown seluruh senjata (-4.5% per level hingga -28% di Mega).',
      'Memberikan tambahan perolehan Point selama run berlangsung.',
    ],
  },
  mini_guardian: {
    role: 'Rekan Togepi Penghancur Peluru & Healer',
    effects: [
      'Menghancurkan proyektil musuh yang mengarah ke karakter dengan sambaran cepat.',
      'Memulihkan HP dan Shield secara berkala serta menambah +12 Max Shield per level.',
      'Pada Lv.6 Mega, memanggil 2 Togepi Sentinel yang menyambar hingga 3 peluru sekaligus.',
    ],
  },
  thorn_spire: {
    role: 'Pemanggil Pasukan Pelindung Ferro-Seed',
    effects: [
      'Memanggil 1 Ferro-Seed kecil setiap 3 detik (maksimal 8 aktif, masing-masing 10 HP).',
      'Ferro-Seed berjalan acak di sekitarmu, mengejar musuh terdekat, dan memblokir peluru musuh.',
      'Juga menambah +8% Max HP, pengurangan damage, dan efek pantulan serangan.',
    ],
  },
  chrono_frost_aura: {
    role: 'Benteng Pilar Es Penahan Serangan',
    effects: [
      'Membangun 3–5 pilar es fisik (Iceberg Pillars) di sekitar medan tempur untuk menahan musuh & peluru.',
      'Pada Lv.6 Mega, memanggil 18 Giant Ice Monolith membentuk benteng penuh 360° mengelilingi Pokémon dengan daya tahan & damage besar.',
      'Saat pilar es pecah atau mencair, memicu ledakan es yang membekukan & memperlambat musuh di dekatnya.',
    ],
  },
  vampiric_siphon: {
    role: 'Bunga Penyembuh Comfey & Burst Speed',
    effects: [
      'Menumbuhkan karangan bunga penyembuh (Comfey Blossom) di arena yang mudah diambil.',
      'Menyentuh bunga langsung memulihkan HP + Shield dan memberi dorongan kecepatan lari (+22% Speed) untuk menghindar!',
      'Pada Lv.6 Mega, bunga muncul lebih sering dengan pemulihan besar dan Tailwind ekstra cepat.',
    ],
  },
  guardian_mine: {
    role: 'Totem Trick Room Pelambat Peluru Musuh',
    effects: [
      'Menancapkan Klefki Totem yang menciptakan zona distorsi Trick Room di arena.',
      'Semua proyektil musuh (termasuk skill Boss) yang masuk ke zona melambat drastis hingga 55–65%!',
      'Menarik musuh agresif menjauh ke arah totem dan menambah +12 Max Shield per level.',
    ],
  },
};
