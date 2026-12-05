import { AccountProfile, EquipmentLevels, PokemonStatUpgrades, SaveStore } from '../types/game';

const STORAGE_KEY = 'pokemon_survivor_arena_save_v1';
export const MAX_ACCOUNT_SLOTS = 5;

export function createDefaultEquipment(): EquipmentLevels {
  return {
    power_core: 0,
    nano_vest: 0,
    aegis_plating: 0,
    turbo_boots: 0,
    point_extractor: 0,
  };
}

export function createAccountProfile(name: string): AccountProfile {
  const now = new Date().toISOString();
  return {
    id: `acc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim().slice(0, 24) || 'Trainer',
    createdAt: now,
    lastPlayedAt: now,
    lastSavedAt: now,
    points: 0,
    unlockedPokemon: ['pikachu'],
    selectedPokemonId: 'pikachu',
    equipmentLevels: createDefaultEquipment(),
    pokemonUpgrades: {},
    highestUnlockedStage: 1,
    lastPlayedStage: 1,
    clearedStages: [],
    careerStats: {
      totalRuns: 0,
      totalBossesDefeated: 0,
      totalPointsEarned: 0,
      totalKills: 0,
      fastestClearSeconds: null,
    },
  };
}

function sanitizePokemonUpgrades(raw: unknown): Record<string, PokemonStatUpgrades> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, PokemonStatUpgrades> = {};
  for (const [pid, val] of Object.entries(raw as Record<string, Partial<PokemonStatUpgrades>>)) {
    if (!val || typeof val !== 'object') continue;
    result[pid] = {
      hp: Math.max(0, Math.min(10, Number(val.hp) || 0)),
      atk: Math.max(0, Math.min(10, Number(val.atk) || 0)),
      def: Math.max(0, Math.min(10, Number(val.def) || 0)),
      spd: Math.max(0, Math.min(10, Number(val.spd) || 0)),
      special: Math.max(0, Math.min(10, Number(val.special) || 0)),
    };
  }
  return result;
}

function sanitizeAccount(raw: Partial<AccountProfile>, fallbackIndex: number): AccountProfile {
  const now = new Date().toISOString();
  const eq = raw.equipmentLevels ?? createDefaultEquipment();
  const unlocked = Array.isArray(raw.unlockedPokemon) && raw.unlockedPokemon.length > 0
    ? Array.from(new Set(['pikachu', ...raw.unlockedPokemon]))
    : ['pikachu'];
  const selected = raw.selectedPokemonId && unlocked.includes(raw.selectedPokemonId)
    ? raw.selectedPokemonId
    : 'pikachu';

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `acc_${Date.now()}_${fallbackIndex}`,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 24) : `Account ${fallbackIndex + 1}`,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : now,
    lastPlayedAt: typeof raw.lastPlayedAt === 'string' ? raw.lastPlayedAt : now,
    lastSavedAt: typeof raw.lastSavedAt === 'string' ? raw.lastSavedAt : now,
    points: typeof raw.points === 'number' && Number.isFinite(raw.points) ? Math.max(0, Math.floor(raw.points)) : 0,
    unlockedPokemon: unlocked,
    selectedPokemonId: selected,
    equipmentLevels: {
      power_core: Math.max(0, Math.min(15, Number(eq.power_core) || 0)),
      nano_vest: Math.max(0, Math.min(15, Number(eq.nano_vest) || 0)),
      aegis_plating: Math.max(0, Math.min(15, Number(eq.aegis_plating) || 0)),
      turbo_boots: Math.max(0, Math.min(15, Number(eq.turbo_boots) || 0)),
      point_extractor: Math.max(0, Math.min(15, Number(eq.point_extractor) || 0)),
    },
    pokemonUpgrades: sanitizePokemonUpgrades(raw.pokemonUpgrades),
    highestUnlockedStage: Math.max(1, Math.min(30, Number(raw.highestUnlockedStage) || 1)),
    lastPlayedStage: Math.max(
      1,
      Math.min(
        Math.max(1, Math.min(30, Number(raw.highestUnlockedStage) || 1)),
        Number(raw.lastPlayedStage) || Math.max(1, Math.min(30, Number(raw.highestUnlockedStage) || 1))
      )
    ),
    clearedStages: Array.isArray(raw.clearedStages)
      ? Array.from(new Set(raw.clearedStages.filter((n) => typeof n === 'number' && n >= 1 && n <= 30))).sort((a, b) => a - b)
      : [],
    careerStats: {
      totalRuns: Math.max(0, Number(raw.careerStats?.totalRuns) || 0),
      totalBossesDefeated: Math.max(0, Number(raw.careerStats?.totalBossesDefeated) || 0),
      totalPointsEarned: Math.max(0, Number(raw.careerStats?.totalPointsEarned) || 0),
      totalKills: Math.max(0, Number(raw.careerStats?.totalKills) || 0),
      fastestClearSeconds:
        typeof raw.careerStats?.fastestClearSeconds === 'number' && raw.careerStats.fastestClearSeconds > 0
          ? raw.careerStats.fastestClearSeconds
          : null,
    },
  };
}

export function createInitialStore(): SaveStore {
  const starter = createAccountProfile('Account 1');
  return {
    version: 1,
    activeAccountId: starter.id,
    accounts: [starter],
    soundMuted: false,
  };
}

export function loadSaveStore(): SaveStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialStore();
      persistSaveStore(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<SaveStore>;
    if (!parsed || !Array.isArray(parsed.accounts) || parsed.accounts.length === 0) {
      const initial = createInitialStore();
      persistSaveStore(initial);
      return initial;
    }
    const sanitizedAccounts = parsed.accounts
      .slice(0, MAX_ACCOUNT_SLOTS)
      .map((acc, idx) => sanitizeAccount(acc, idx));

    const activeExists = sanitizedAccounts.some((a) => a.id === parsed.activeAccountId);
    return {
      version: 1,
      activeAccountId: activeExists ? (parsed.activeAccountId as string) : sanitizedAccounts[0].id,
      accounts: sanitizedAccounts,
      soundMuted: Boolean(parsed.soundMuted),
    };
  } catch {
    const initial = createInitialStore();
    return initial;
  }
}

export function persistSaveStore(store: SaveStore): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function exportSaveStoreJson(store: SaveStore): string {
  return JSON.stringify(store, null, 2);
}

export function importSaveStoreJson(jsonString: string): { store: SaveStore | null; error: string | null } {
  try {
    const parsed = JSON.parse(jsonString) as Partial<SaveStore>;
    if (!parsed || typeof parsed !== 'object') {
      return { store: null, error: 'Invalid save JSON object.' };
    }

    // Support either full SaveStore or single AccountProfile import
    if (Array.isArray(parsed.accounts) && parsed.accounts.length > 0) {
      const sanitizedAccounts = parsed.accounts
        .slice(0, MAX_ACCOUNT_SLOTS)
        .map((acc, idx) => sanitizeAccount(acc, idx));
      const activeExists = sanitizedAccounts.some((a) => a.id === parsed.activeAccountId);
      const nextStore: SaveStore = {
        version: 1,
        activeAccountId: activeExists ? (parsed.activeAccountId as string) : sanitizedAccounts[0].id,
        accounts: sanitizedAccounts,
        soundMuted: Boolean(parsed.soundMuted),
      };
      persistSaveStore(nextStore);
      return { store: nextStore, error: null };
    }

    // Fallback: single account object
    if ('name' in parsed && ('points' in parsed || 'unlockedPokemon' in parsed)) {
      const importedAccount = sanitizeAccount(parsed as Partial<AccountProfile>, 0);
      const nextStore: SaveStore = {
        version: 1,
        activeAccountId: importedAccount.id,
        accounts: [importedAccount],
        soundMuted: false,
      };
      persistSaveStore(nextStore);
      return { store: nextStore, error: null };
    }

    return { store: null, error: 'Save JSON does not contain valid account data.' };
  } catch {
    return { store: null, error: 'Could not parse JSON. Verify the save text and try again.' };
  }
}

export function formatRelativeTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    if (diffMs < 45000) return 'Just now';
    if (diffMs < 3600000) return `${Math.floor(diffMs / 60000)}m ago`;
    if (diffMs < 86400000) return `${Math.floor(diffMs / 3600000)}h ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return 'Unknown';
  }
}
