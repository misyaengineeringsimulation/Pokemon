import React, { useState } from 'react';
import { Check, Copy, Download, Pencil, Plus, Save, Trash2, Upload, User, X } from 'lucide-react';
import { AccountProfile, SaveStore } from '../types/game';
import {
  exportSaveStoreJson,
  formatRelativeTimestamp,
  importSaveStoreJson,
  MAX_ACCOUNT_SLOTS,
} from '../utils/storage';

interface AccountModalProps {
  store: SaveStore;
  onClose: () => void;
  onSelectAccount: (accountId: string) => void;
  onCreateAccount: (name: string) => void;
  onRenameAccount: (accountId: string, newName: string) => void;
  onDeleteAccount: (accountId: string) => void;
  onManualSave: () => void;
  onImportStore: (nextStore: SaveStore) => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  store,
  onClose,
  onSelectAccount,
  onCreateAccount,
  onRenameAccount,
  onDeleteAccount,
  onManualSave,
  onImportStore,
}) => {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [showBackupPanel, setShowBackupPanel] = useState(false);
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (store.accounts.length >= MAX_ACCOUNT_SLOTS) return;
    const trimmed = newName.trim() || `Account ${store.accounts.length + 1}`;
    onCreateAccount(trimmed);
    setNewName('');
    setFeedback({ kind: 'ok', text: `Created local account "${trimmed}" and saved locally.` });
  };

  const handleSaveRename = (acc: AccountProfile) => {
    const trimmed = editingName.trim();
    if (trimmed) {
      onRenameAccount(acc.id, trimmed);
      setFeedback({ kind: 'ok', text: `Renamed account to "${trimmed}".` });
    }
    setEditingId(null);
  };

  const handleCopyExport = async () => {
    try {
      const json = exportSaveStoreJson(store);
      await navigator.clipboard.writeText(json);
      setFeedback({ kind: 'ok', text: 'Save JSON copied to clipboard.' });
    } catch {
      setFeedback({ kind: 'err', text: 'Clipboard copy unavailable. Use Download JSON instead.' });
    }
  };

  const handleDownloadExport = () => {
    const json = exportSaveStoreJson(store);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pokemon-survivor-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ kind: 'ok', text: 'Downloaded backup JSON file.' });
  };

  const handleImportSubmit = () => {
    const res = importSaveStoreJson(importText);
    if (res.error || !res.store) {
      setFeedback({ kind: 'err', text: res.error ?? 'Invalid JSON.' });
      return;
    }
    onImportStore(res.store);
    setImportText('');
    setShowBackupPanel(false);
    setFeedback({ kind: 'ok', text: 'Imported save data and activated profile.' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-2.5 sm:p-4 backdrop-blur-xs">
      <div className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-slate-200 bg-sky-50/70 px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">Local Accounts & Save</h2>
            <p className="text-[11px] sm:text-xs text-slate-500 truncate">
              {store.accounts.length} of {MAX_ACCOUNT_SLOTS} slots · Saved locally
            </p>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => {
                onManualSave();
                setFeedback({ kind: 'ok', text: 'All account progress saved locally.' });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </button>
            <button
              onClick={onClose}
              aria-label="Close Account Manager"
              className="rounded-xl p-1.5 sm:p-2 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-6 space-y-4 sm:space-y-5">
          {feedback && (
            <div
              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                feedback.kind === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-rose-300 bg-rose-50 text-rose-800'
              }`}
            >
              <span>{feedback.text}</span>
              <button onClick={() => setFeedback(null)} className="text-slate-500 hover:text-slate-900">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Profile List */}
          <div className="space-y-2.5">
            {store.accounts.map((acc) => {
              const isActive = acc.id === store.activeAccountId;
              const isEditing = editingId === acc.id;
              return (
                <div
                  key={acc.id}
                  className={`flex flex-col gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    isActive
                      ? 'border-amber-400 bg-amber-50/70'
                      : 'border-slate-200 bg-slate-50/70 hover:border-sky-300'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          maxLength={24}
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename(acc);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="w-48 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm text-slate-900 focus:border-amber-500 focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveRename(acc)}
                          className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-500"
                          aria-label="Confirm rename"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5">
                        <User className={`h-4 w-4 shrink-0 ${isActive ? 'text-amber-600' : 'text-slate-500'}`} />
                        <span className="truncate font-display text-base font-bold text-slate-900">
                          {acc.name}
                        </span>
                        {isActive && (
                          <span className="text-xs font-bold text-amber-700 whitespace-nowrap">
                            Active
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 tabular-nums">
                      <span className="text-amber-700 font-mono font-semibold">{acc.points.toLocaleString()} Pts</span>
                      <span aria-hidden="true">·</span>
                      <span>Stage {acc.highestUnlockedStage}/30</span>
                      <span aria-hidden="true">·</span>
                      <span>{acc.unlockedPokemon.length}/20 Pokémon</span>
                      <span aria-hidden="true">·</span>
                      <span>Saved {formatRelativeTimestamp(acc.lastSavedAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isActive && (
                      <button
                        onClick={() => {
                          onSelectAccount(acc.id);
                          setFeedback({ kind: 'ok', text: `Switched to "${acc.name}".` });
                        }}
                        className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                      >
                        Switch
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setEditingId(acc.id);
                        setEditingName(acc.name);
                      }}
                      title="Rename account"
                      className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {store.accounts.length > 1 && (
                      <button
                        onClick={() => onDeleteAccount(acc.id)}
                        title="Delete account"
                        className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Create New Slot */}
          {store.accounts.length < MAX_ACCOUNT_SLOTS && (
            <form onSubmit={handleCreate} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="New trainer / account name..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={24}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Create Account
              </button>
            </form>
          )}

          {/* Export / Import Safety Net */}
          <div className="border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Save Backup (Export / Import JSON)</h3>
                <p className="text-xs text-slate-500">
                  Back up all local accounts or transfer them to another browser session.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleCopyExport}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy JSON
                </button>
                <button
                  onClick={handleDownloadExport}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  onClick={() => setShowBackupPanel((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import
                </button>
              </div>
            </div>

            {showBackupPanel && (
              <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700">Paste save JSON or choose file:</span>
                  <label className="cursor-pointer text-xs font-semibold text-amber-600 hover:text-amber-700">
                    Load .json file
                    <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="hidden" />
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='{"version":1,"accounts":[...]}'
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs text-slate-800 focus:border-amber-500 focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowBackupPanel(false)}
                    className="rounded-lg px-3 py-1.5 text-xs text-slate-500 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleImportSubmit}
                    disabled={!importText.trim()}
                    className="rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
                  >
                    Restore Save
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
