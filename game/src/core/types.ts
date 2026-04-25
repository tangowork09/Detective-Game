/**
 * Shared domain types. SOLID: types live separately from impls so multiple
 * modules can depend on the contract without depending on each other.
 */

export type ChapterId =
  | 'ch0_apartment'
  | 'ch1_inn'
  | 'ch2_library'
  | 'ch3_cannery'
  | 'ch4_gala'
  | 'ch5_lighthouse'
  | 'ch6_vault'
  | 'ch7_eclipse'
  | 'ch8_epilogue';

export type ClueId = string;
export type ItemId = string;
export type CharacterId = string;
export type PuzzleId = string;
export type SceneId = string;
export type DialogueNodeId = string;

export type Difficulty = 'detective' | 'sleuth' | 'phantom';
export type EndingId = 'A_justice' | 'B_mercy' | 'C_ash';

export interface Clue {
  id: ClueId;
  chapter: ChapterId;
  title: string;
  thumbnail: string; // path or data url
  description: string;
  adriansNote: string;
  optional?: boolean;
  category: 'physical' | 'document' | 'audio' | 'photo' | 'memory';
}

export interface Item {
  id: ItemId;
  name: string;
  icon: string;
  description: string;
  combinable?: boolean;
}

export interface CombineRecipe {
  inputs: [ItemId, ItemId];
  output: ItemId;
  resultClueId?: ClueId;
}

export interface Character {
  id: CharacterId;
  name: string;
  role: string;
  portrait: string;
  bio: string;
  initialSuspicion: number; // 0-100
}

export interface CorkboardEdge {
  from: ClueId | CharacterId;
  to: ClueId | CharacterId;
  reveal: string; // shown when correctly linked
  unlocks?: { puzzle?: PuzzleId; dialogue?: DialogueNodeId; clue?: ClueId };
}

export interface ChapterDef {
  id: ChapterId;
  index: number;
  title: string;
  subtitle: string;
  scene: SceneId;
  requiredCorkboardEdges: number;
  signaturePuzzle: PuzzleId;
  next?: ChapterId;
}

export interface DialogueLine {
  speaker: CharacterId | 'adrian' | 'narrator';
  text: string;
}

export interface DialogueChoice {
  label: string;
  next: DialogueNodeId | null;
  requiresClue?: ClueId;
  grantsClue?: ClueId;
}

export interface DialogueNode {
  id: DialogueNodeId;
  lines: DialogueLine[];
  choices?: DialogueChoice[];
}
