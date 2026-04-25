import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { BootScene } from './BootScene';
import { PreloadScene } from './PreloadScene';
import { ChapterRouter } from './ChapterRouter';
import { Ch0_Apartment } from './Ch0_Apartment';
import { Ch1_InnRoom } from './Ch1_InnRoom';
import { Ch2_Library } from './Ch2_Library';
import { Ch3_Cannery } from './Ch3_Cannery';
import { Ch4_Gala } from './Ch4_Gala';
import { Ch5_Lighthouse } from './Ch5_Lighthouse';
import { Ch6_Vault } from './Ch6_Vault';
import { Ch7_Eclipse } from './Ch7_Eclipse';
import { Ch8_Epilogue } from './Ch8_Epilogue';
import { useGameStore } from '@/state/gameStore';
import { has3DRoom } from '@/three/has3DRoom';

export function PhaserGame() {
  const sceneId = useGameStore((s) => s.sceneId);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (gameRef.current) return;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      backgroundColor: '#0b1418',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      input: { activePointers: 3 },
      physics: { default: 'arcade' },
      scene: [
        BootScene,
        PreloadScene,
        ChapterRouter,
        Ch0_Apartment,
        Ch1_InnRoom,
        Ch2_Library,
        Ch3_Cannery,
        Ch4_Gala,
        Ch5_Lighthouse,
        Ch6_Vault,
        Ch7_Eclipse,
        Ch8_Epilogue,
      ],
      banner: false,
      audio: { disableWebAudio: true, noAudio: true },
    });
    gameRef.current = game;

    const onResize = () => {
      game.scale.resize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  if (sceneId === 'main_menu') return null;

  // When a 3D room owns the visuals, hide the Phaser canvas (events still emit).
  const hidden = has3DRoom(sceneId);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      aria-label="Game canvas"
      role="application"
      style={hidden ? { opacity: 0, pointerEvents: 'none' } : undefined}
    />
  );
}
