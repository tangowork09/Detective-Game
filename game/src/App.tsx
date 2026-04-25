import { lazy, Suspense, useEffect } from 'react';
import { PhaserGame } from './scenes/PhaserGame';
import { HUD } from './ui/HUD';
import { Inventory } from './ui/Inventory';
import { Notebook } from './ui/Notebook';
import { DialogueBox } from './ui/DialogueBox';
import { PauseMenu } from './ui/PauseMenu';
import { StoreModal } from './ui/StoreModal';
import { ResolveEmpty } from './ui/ResolveEmpty';
import { ToastHost } from './ui/ToastHost';
import { HintMenu } from './ui/HintMenu';
import { MainMenu } from './ui/MainMenu';
import { ExamineView } from './ui/ExamineView';
import { ChapterTitleCard } from './ui/ChapterTitleCard';
import { SceneTransition } from './ui/SceneTransition';
import { PuzzleHost } from './puzzles/PuzzleHost';
import { AccessibilityProvider } from './ui/AccessibilityProvider';
import { useGameStore } from './state/gameStore';
import { EventBus } from './core/EventBus';

const ChapterAmbience = lazy(() => import('./three/ChapterAmbience').then((m) => ({ default: m.ChapterAmbience })));
const Scene3D = lazy(() => import('./three/Scene3D').then((m) => ({ default: m.Scene3D })));

const SCENE_TO_MOOD: Record<string, 'apartment' | 'inn' | 'library' | 'cannery' | 'gala' | 'lighthouse' | 'vault' | 'eclipse' | 'epilogue'> = {
  ch0_apartment: 'apartment',
  ch1_inn: 'inn',
  ch2_library: 'library',
  ch3_cannery: 'cannery',
  ch4_gala: 'gala',
  ch5_lighthouse: 'lighthouse',
  ch6_vault: 'vault',
  ch7_eclipse: 'eclipse',
  ch8_epilogue: 'epilogue',
};

function GlobalShortcuts() {
  const toggleNotebook = useGameStore((s) => s.toggleNotebook);
  const togglePause = useGameStore((s) => s.togglePause);
  const setNotebookOpen = useGameStore((s) => s.setNotebookOpen);
  const sceneId = useGameStore((s) => s.sceneId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sceneId === 'main_menu') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Tab') {
        e.preventDefault();
        toggleNotebook();
      }
      if (e.key === 'Escape') {
        setNotebookOpen(false);
        togglePause();
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        EventBus.emit('hint:requested', { level: Number(e.key) as 1 | 2 | 3 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleNotebook, togglePause, setNotebookOpen, sceneId]);

  return null;
}

function AmbienceLayer() {
  const sceneId = useGameStore((s) => s.sceneId);
  const mood = SCENE_TO_MOOD[sceneId];
  if (!mood) return null;
  return (
    <Suspense fallback={null}>
      <ChapterAmbience mood={mood} />
    </Suspense>
  );
}

export default function App() {
  return (
    <AccessibilityProvider>
      <div className="relative h-full w-full">
        <PhaserGame />
        <Suspense fallback={null}>
          <Scene3D />
        </Suspense>
        <AmbienceLayer />
        <MainMenu />
        <HUD />
        <Inventory />
        <SceneTransition />
        <ChapterTitleCard />
        <DialogueBox />
        <Notebook />
        <ExamineView />
        <PuzzleHost />
        <PauseMenu />
        <StoreModal />
        <ResolveEmpty />
        <ToastHost />
        <HintMenu />
        <GlobalShortcuts />
      </div>
    </AccessibilityProvider>
  );
}
