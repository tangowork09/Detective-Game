import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EventBus } from '@/core/EventBus';
import { DIALOGUE } from '@/data/dialogue';
import { CHARACTERS } from '@/data/characters';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { TtsService } from '@/audio/TtsService';
import { SfxBank } from '@/audio/SfxBank';
import type { DialogueNode } from '@/core/types';

const CharacterAvatar = lazy(() => import('@/three/CharacterAvatar').then((m) => ({ default: m.CharacterAvatar })));

const SPEAKER_COLORS: Record<string, string> = {
  adrian: '#d9a86c',
  clara: '#e6b3a8',
  vivian: '#c9a16f',
  pike: '#7a9aa0',
  mayor: '#b39271',
  reed: '#a3b6bd',
  fox: '#e6cc7a',
  curator: '#7a3a3a',
  narrator: '#f1e7d3',
};

function speakerHue(id: string): string {
  return SPEAKER_COLORS[id] ?? '#f1e7d3';
}

export function DialogueBox() {
  const [node, setNode] = useState<DialogueNode | null>(null);
  const [lineIx, setLineIx] = useState(0);
  const setPaused = useGameStore((s) => s.setPaused);
  const subtitles = useSettingsStore((s) => s.subtitles);

  useEffect(() => {
    const off = EventBus.on('dialogue:start', ({ nodeId }) => {
      const n = DIALOGUE[nodeId];
      if (!n) return;
      setNode(n);
      setLineIx(0);
      setPaused(true);
    });
    return () => off();
  }, [setPaused]);

  useEffect(() => {
    if (!node) return;
    const line = node.lines[lineIx];
    if (!line) return;
    TtsService.speak(line.speaker, line.text);
    return () => TtsService.stop();
  }, [node, lineIx]);

  if (!node) return null;
  const line = node.lines[lineIx];
  if (!line) return null;
  const speakerName =
    line.speaker === 'narrator'
      ? 'Narrator'
      : line.speaker === 'adrian'
        ? 'Adrian'
        : CHARACTERS[line.speaker]?.name ?? line.speaker;
  const tint = speakerHue(line.speaker);

  const next = () => {
    SfxBank.play('page_turn');
    if (lineIx < node.lines.length - 1) {
      setLineIx((i) => i + 1);
      return;
    }
    if (!node.choices || node.choices.length === 0) {
      EventBus.emit('dialogue:end', { nodeId: node.id });
      TtsService.stop();
      setNode(null);
      setPaused(false);
    }
  };

  const choose = (target: string | null) => {
    SfxBank.play('ui_click');
    EventBus.emit('dialogue:end', { nodeId: node.id });
    if (target && DIALOGUE[target]) {
      setNode(DIALOGUE[target]!);
      setLineIx(0);
    } else {
      TtsService.stop();
      setNode(null);
      setPaused(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="dialogue"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ type: 'spring', stiffness: 240, damping: 26 }}
        className="fixed inset-x-0 bottom-0 z-40 p-2 sm:p-4"
      >
        <div
          role="dialog"
          aria-label="Dialogue"
          className="mx-auto max-w-3xl overflow-hidden rounded-xl border border-noir-fog bg-noir-shadow/95 shadow-2xl backdrop-blur"
          style={{
            boxShadow: `0 -8px 40px ${tint}22, 0 0 0 1px ${tint}33 inset`,
          }}
        >
          {/* speaker bar */}
          <div className="flex items-center gap-3 border-b border-noir-fog/60 bg-gradient-to-r from-noir-bg to-transparent px-4 py-2">
            <SpeakerAvatar speaker={line.speaker} tint={tint} />
            <motion.div
              key={line.speaker}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="font-display text-sm tracking-[0.25em]"
              style={{ color: tint }}
            >
              {speakerName.toUpperCase()}
            </motion.div>
          </div>

          {/* line body */}
          <div className="px-4 py-3">
            {subtitles && (
              <Typewriter key={`${node.id}:${lineIx}`} text={`"${line.text}"`} />
            )}

            {lineIx === node.lines.length - 1 && node.choices ? (
              <div className="mt-4 grid gap-2">
                {node.choices.map((c, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.08 }}
                    whileHover={{ x: 4, borderColor: tint }}
                    onClick={() => choose(c.next)}
                    onHoverStart={() => SfxBank.play('ui_hover')}
                    className="rounded border border-noir-fog px-3 py-2 text-left font-body text-sm hover:bg-noir-fog/30"
                  >
                    {c.label}
                  </motion.button>
                ))}
              </div>
            ) : (
              <div className="mt-3 flex justify-end">
                <motion.button
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={next}
                  className="rounded border border-noir-fog px-3 py-1 font-display text-xs tracking-widest hover:border-noir-amber"
                >
                  CONTINUE ▸
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function Typewriter({ text }: { text: string }) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    setShown('');
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setShown(text.slice(0, i));
      if (i >= text.length) window.clearInterval(id);
    }, 22);
    return () => window.clearInterval(id);
  }, [text]);
  return (
    <p className="min-h-[3.2em] font-handwriting text-2xl leading-snug text-noir-paper">
      {shown}
      {shown.length < text.length && <span className="ml-0.5 inline-block animate-pulse">▍</span>}
    </p>
  );
}

function SpeakerAvatar({ speaker, tint }: { speaker: string; tint: string }) {
  return (
    <motion.div
      key={speaker}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
      className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full"
      style={{
        background: `radial-gradient(circle at 30% 30%, ${tint}33, ${tint}11)`,
        border: `2px solid ${tint}aa`,
        boxShadow: `0 0 24px ${tint}55`,
      }}
    >
      <Suspense fallback={<span className="font-display text-lg" style={{ color: tint }}>{(speaker[0] ?? '?').toUpperCase()}</span>}>
        <CharacterAvatar id={speaker} size={56} speaking />
      </Suspense>
    </motion.div>
  );
}
