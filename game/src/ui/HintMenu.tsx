import { useEffect } from 'react';
import { EventBus } from '@/core/EventBus';
import { useMonetizationStore } from '@/state/monetizationStore';
import { useGameStore } from '@/state/gameStore';

export function HintMenu() {
  const chapter = useGameStore((s) => s.chapterId);
  const spend = useMonetizationStore((s) => s.spendCigarette);

  useEffect(() => {
    const off = EventBus.on('hint:requested', ({ level }) => {
      if (!spend(chapter)) {
        EventBus.emit('toast', { message: 'Out of cigarettes. Watch an ad or pause to grab one.', tone: 'warn' });
        return;
      }
      const lines: Record<1 | 2 | 3, string> = {
        1: 'Adrian glances around the room.',
        2: 'He pulls out his notebook and squints at the last clue.',
        3: 'He exhales slowly. "It’s right there. Look again."',
      };
      EventBus.emit('toast', { message: lines[level], tone: 'info' });
    });
    return () => off();
  }, [chapter, spend]);

  return null;
}
