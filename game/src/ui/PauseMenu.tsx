import { useGameStore } from '@/state/gameStore';
import { SettingsPanel } from './SettingsPanel';
import { useState } from 'react';
import { clearSave } from '@/state/persist';
import { useInventoryStore } from '@/state/inventoryStore';
import { useNotebookStore } from '@/state/notebookStore';
import { useMonetizationStore } from '@/state/monetizationStore';

export function PauseMenu() {
  const isPaused = useGameStore((s) => s.isPaused);
  const setPaused = useGameStore((s) => s.setPaused);
  const setStoreOpen = useGameStore((s) => s.setStoreOpen);
  const resetGame = useGameStore((s) => s.resetGame);
  const sceneId = useGameStore((s) => s.sceneId);
  const notebookOpen = useGameStore((s) => s.notebookOpen);
  const storeOpen = useGameStore((s) => s.storeOpen);
  const [showSettings, setShowSettings] = useState(false);
  const setScene = useGameStore((s) => s.setScene);

  if (!isPaused || sceneId === 'main_menu' || notebookOpen || storeOpen) return null;

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/80 p-4">
      <div className="w-[min(92vw,440px)] rounded-xl border border-noir-fog bg-noir-shadow p-4 sm:p-6">
        {showSettings ? (
          <SettingsPanel onClose={() => setShowSettings(false)} />
        ) : (
          <div className="grid gap-2">
            <h2 className="mb-2 text-center font-display text-2xl tracking-widest text-noir-amber">PAUSED</h2>
            <button onClick={() => setPaused(false)} className="menu-btn">Resume</button>
            <button onClick={() => setShowSettings(true)} className="menu-btn">Settings</button>
            <button onClick={() => setStoreOpen(true)} className="menu-btn">Store / Detective’s Edition</button>
            <button
              onClick={() => {
                if (confirm('Reset all progress?')) {
                  clearSave();
                  resetGame();
                  useInventoryStore.getState().reset();
                  useNotebookStore.getState().reset();
                  useMonetizationStore.getState().reset();
                  setScene('main_menu');
                  setPaused(false);
                }
              }}
              className="menu-btn !text-noir-blood"
            >
              Reset Game
            </button>
            <button
              onClick={() => {
                setScene('main_menu');
                setPaused(false);
              }}
              className="menu-btn"
            >
              Quit to Menu
            </button>
          </div>
        )}
      </div>
      <style>{`
        .menu-btn { padding: 8px 12px; border: 1px solid var(--color-noir-fog); border-radius: 8px; font-family: var(--font-display); letter-spacing: .15em; text-align: left; }
        .menu-btn:hover { border-color: var(--color-noir-amber); }
      `}</style>
    </div>
  );
}
