/**
 * Lightweight scene-id check. Lives in its own module so PhaserGame can
 * import it without dragging in three.js + postprocessing.
 */
const HAS_3D = new Set(['ch0_apartment', 'ch1_inn']);
export function has3DRoom(sceneId: string): boolean {
  return HAS_3D.has(sceneId);
}
