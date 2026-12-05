import { useEffect, useState } from 'react';
import { AccountModal } from './components/AccountModal';
import { ArenaView } from './components/ArenaView';
import { HubView } from './components/HubView';
import { getPokemonById } from './data/pokemonRoster';
import { getPokemonStatUpgradeCost, getPokemonStatUpgradesFor } from './data/pokemonUpgrades';
import { getEquipmentCost } from './data/weaponsAndGear';
import { AccountProfile, EquipmentId, PokemonStatKey, RunSummary, SaveStore } from './types/game';
import { soundEngine } from './utils/audio';
import {
  createAccountProfile,
  loadSaveStore,
  MAX_ACCOUNT_SLOTS,
  persistSaveStore,
} from './utils/storage';

export default function App() {
  const [store, setStore] = useState<SaveStore>(() => {
    const loaded = loadSaveStore();
    soundEngine.setMuted(loaded.soundMuted);
    return loaded;
  });

  const [inArena, setInArena] = useState(false);
  const [selectedStage, setSelectedStage] = useState<number>(() => {
    const active = store.accounts.find((a) => a.id === store.activeAccountId) ?? store.accounts[0];
    return active?.lastPlayedStage ?? 1;
  });
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const activeAccount: AccountProfile =
    store.accounts.find((a) => a.id === store.activeAccountId) ?? store.accounts[0];

  // Keep selected stage synced & clamped to active account on switch
  useEffect(() => {
    setSelectedStage((prev) => Math.max(1, Math.min(prev, activeAccount.highestUnlockedStage)));
  }, [activeAccount.id, activeAccount.highestUnlockedStage]);

  const commitStore = (updater: (prev: SaveStore) => SaveStore, notice = 'Saved Locally') => {
    setStore((prev) => {
      const next = updater(prev);
      persistSaveStore(next);
      return next;
    });
    setSavedNotice(notice);
    setTimeout(() => {
      setSavedNotice((cur) => (cur === notice ? null : cur));
    }, 2600);
  };

  const updateActiveAccount = (
    updater: (acc: AccountProfile) => AccountProfile,
    notice = 'Saved Locally'
  ) => {
    const now = new Date().toISOString();
    commitStore(
      (prev) => ({
        ...prev,
        accounts: prev.accounts.map((acc) =>
          acc.id === prev.activeAccountId
            ? { ...updater(acc), lastSavedAt: now, lastPlayedAt: now }
            : acc
        ),
      }),
      notice
    );
  };

  const handleManualSave = () => {
    updateActiveAccount((acc) => acc, 'Saved Locally · Verified');
    soundEngine.playUiClick();
  };

  const handleToggleMute = () => {
    const nextMuted = !store.soundMuted;
    soundEngine.setMuted(nextMuted);
    commitStore((prev) => ({ ...prev, soundMuted: nextMuted }), nextMuted ? 'Audio Muted' : 'Audio On');
  };

  const handleSelectPokemon = (pokemonId: string) => {
    soundEngine.playPokemonCry(getPokemonById(pokemonId).dexNumber);
    updateActiveAccount((acc) => ({
      ...acc,
      selectedPokemonId: pokemonId,
    }));
  };

  const handleUnlockPokemon = (pokemonId: string, cost: number) => {
    if (activeAccount.points < cost || activeAccount.unlockedPokemon.includes(pokemonId)) return;
    soundEngine.playLevelUp();
    updateActiveAccount(
      (acc) => ({
        ...acc,
        points: acc.points - cost,
        unlockedPokemon: [...acc.unlockedPokemon, pokemonId],
        selectedPokemonId: pokemonId,
      }),
      'Unlocked & Saved Locally'
    );
  };

  const handleUpgradeEquipment = (eqId: EquipmentId) => {
    const currentLv = activeAccount.equipmentLevels[eqId];
    const cost = getEquipmentCost(eqId, currentLv);
    if (cost <= 0 || activeAccount.points < cost) return;
    soundEngine.playUiClick();
    updateActiveAccount(
      (acc) => ({
        ...acc,
        points: acc.points - cost,
        equipmentLevels: {
          ...acc.equipmentLevels,
          [eqId]: currentLv + 1,
        },
      }),
      'Upgraded & Saved Locally'
    );
  };

  const handleUpgradePokemonStat = (pokemonId: string, statKey: PokemonStatKey) => {
    const curStats = getPokemonStatUpgradesFor(activeAccount.pokemonUpgrades, pokemonId);
    const currentLv = curStats[statKey];
    const cost = getPokemonStatUpgradeCost(statKey, currentLv);
    if (cost <= 0 || activeAccount.points < cost) return;
    soundEngine.playLevelUp();
    updateActiveAccount(
      (acc) => {
        const prevMap = acc.pokemonUpgrades ?? {};
        const prevStats = getPokemonStatUpgradesFor(prevMap, pokemonId);
        return {
          ...acc,
          points: acc.points - cost,
          pokemonUpgrades: {
            ...prevMap,
            [pokemonId]: {
              ...prevStats,
              [statKey]: currentLv + 1,
            },
          },
        };
      },
      'Pokémon Stat Upgraded & Saved'
    );
  };

  const handleCompleteRun = (summary: RunSummary) => {
    let unlockedNext: number | null = null;
    updateActiveAccount((acc) => {
      const nextCleared = summary.victory
        ? Array.from(new Set([...acc.clearedStages, summary.stageNumber])).sort((a, b) => a - b)
        : acc.clearedStages;

      let nextHighest = acc.highestUnlockedStage;
      if (summary.victory && summary.stageNumber === acc.highestUnlockedStage && acc.highestUnlockedStage < 30) {
        nextHighest = acc.highestUnlockedStage + 1;
        unlockedNext = nextHighest;
      }

      const prevFastest = acc.careerStats.fastestClearSeconds;
      const nextFastest =
        summary.victory && (prevFastest === null || summary.durationSeconds < prevFastest)
          ? summary.durationSeconds
          : prevFastest;

      return {
        ...acc,
        points: acc.points + summary.totalPointsEarned,
        highestUnlockedStage: nextHighest,
        lastPlayedStage: summary.stageNumber,
        clearedStages: nextCleared,
        careerStats: {
          totalRuns: acc.careerStats.totalRuns + 1,
          totalBossesDefeated: acc.careerStats.totalBossesDefeated + (summary.bossDefeated ? 1 : 0),
          totalPointsEarned: acc.careerStats.totalPointsEarned + summary.totalPointsEarned,
          totalKills: acc.careerStats.totalKills + summary.kills,
          fastestClearSeconds: nextFastest,
        },
      };
    }, 'Run Saved Locally');

    if (unlockedNext !== null) {
      summary.newStageUnlocked = unlockedNext;
      setSelectedStage(unlockedNext);
    }
  };

  const handleSelectAccount = (accountId: string) => {
    soundEngine.playUiClick();
    const target = store.accounts.find((a) => a.id === accountId);
    if (target) {
      setSelectedStage(target.lastPlayedStage ?? target.highestUnlockedStage);
    }
    commitStore(
      (prev) => ({
        ...prev,
        activeAccountId: accountId,
      }),
      'Switched Account'
    );
  };

  const handleCreateAccount = (name: string) => {
    if (store.accounts.length >= MAX_ACCOUNT_SLOTS) return;
    soundEngine.playUiClick();
    const created = createAccountProfile(name);
    setSelectedStage(1);
    commitStore(
      (prev) => ({
        ...prev,
        activeAccountId: created.id,
        accounts: [...prev.accounts, created],
      }),
      'Account Created & Saved'
    );
  };

  const handleRenameAccount = (accountId: string, newName: string) => {
    const now = new Date().toISOString();
    commitStore((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === accountId ? { ...a, name: newName.slice(0, 24), lastSavedAt: now } : a
      ),
    }));
  };

  const handleDeleteAccount = (accountId: string) => {
    if (store.accounts.length <= 1) return;
    commitStore((prev) => {
      const remaining = prev.accounts.filter((a) => a.id !== accountId);
      const nextActive = prev.activeAccountId === accountId ? remaining[0].id : prev.activeAccountId;
      return {
        ...prev,
        activeAccountId: nextActive,
        accounts: remaining,
      };
    }, 'Account Deleted');
  };

  const handleImportStore = (nextStore: SaveStore) => {
    soundEngine.setMuted(nextStore.soundMuted);
    setStore(nextStore);
    setSavedNotice('Imported & Saved Locally');
  };

  return (
    <>
      {inArena ? (
        <ArenaView
          pokemonId={activeAccount.selectedPokemonId}
          stageNumber={selectedStage}
          equipment={activeAccount.equipmentLevels}
          pokemonUpgrades={getPokemonStatUpgradesFor(activeAccount.pokemonUpgrades, activeAccount.selectedPokemonId)}
          soundMuted={store.soundMuted}
          onToggleMute={handleToggleMute}
          onCompleteRun={handleCompleteRun}
          onStageChange={(nextStage) => {
            setSelectedStage(nextStage);
            updateActiveAccount((acc) => ({ ...acc, lastPlayedStage: nextStage }), 'Saved Locally');
          }}
          onExitToHub={() => setInArena(false)}
        />
      ) : (
        <HubView
          account={activeAccount}
          selectedStage={selectedStage}
          soundMuted={store.soundMuted}
          savedNotice={savedNotice}
          onSelectStage={(n) => {
            soundEngine.playUiClick();
            setSelectedStage(n);
          }}
          onStartRun={() => {
            soundEngine.playUiClick();
            updateActiveAccount((acc) => ({ ...acc, lastPlayedStage: selectedStage }), 'Saved Locally');
            setInArena(true);
          }}
          onSelectPokemon={handleSelectPokemon}
          onUnlockPokemon={handleUnlockPokemon}
          onUpgradeEquipment={handleUpgradeEquipment}
          onUpgradePokemonStat={handleUpgradePokemonStat}
          onOpenAccountModal={() => {
            soundEngine.playUiClick();
            setAccountModalOpen(true);
          }}
          onManualSave={handleManualSave}
          onToggleMute={handleToggleMute}
        />
      )}

      {accountModalOpen && (
        <AccountModal
          store={store}
          onClose={() => setAccountModalOpen(false)}
          onSelectAccount={handleSelectAccount}
          onCreateAccount={handleCreateAccount}
          onRenameAccount={handleRenameAccount}
          onDeleteAccount={handleDeleteAccount}
          onManualSave={handleManualSave}
          onImportStore={handleImportStore}
        />
      )}
    </>
  );
}
