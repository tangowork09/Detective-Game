import type { CorkboardEdge } from '@/core/types';

/**
 * Valid corkboard connections. Drawing one of these correctly fires the
 * `corkboard:linked` event and may unlock further clues / dialogue / puzzles.
 */
export const CORKBOARD_EDGES: CorkboardEdge[] = [
  // CH 0
  { from: 'letter_clara', to: 'train_ticket', reveal: 'You connect the letter to the ticket. The road begins in Hollow Bay.' },
  { from: 'letter_clara', to: 'photo_lighthouse', reveal: 'The photo predates the letter by years. She\'s been thinking about that place.' },

  // CH 1
  { from: 'matchbook_cannery', to: 'vivian', reveal: 'Vivian put the matchbook under your door deliberately.', unlocks: { dialogue: 'vivian_admit_v2' } },
  { from: 'reassembled_photo', to: 'pike', reveal: 'Pike knew Clara. Personally.', unlocks: { clue: 'vivian_admission' } },
  { from: 'library_receipt', to: 'letter_clara', reveal: 'Box 137 — the same number Clara underlined.' },

  // CH 2
  { from: 'genealogy_book', to: 'microfiche_1887', reveal: 'Same seven names, ninety-four years apart. The Society is a bloodline.' },
  { from: 'cipher_wheel', to: 'coded_letter', reveal: 'Wheel + letter = a name in plaintext. The cannery. Locker 7.', unlocks: { clue: 'decoded_message' } },
  { from: 'decoded_message', to: 'reed', reveal: '"Don\'t trust the badge." Reed is in the genealogy. Aldritch line.', unlocks: { clue: 'reed_offers_help' } },

  // CH 3
  { from: 'cleaned_tape', to: 'pike', reveal: '"Look for the keeper of the light." Clara named her two weeks ago.' },
  { from: 'society_medallion', to: 'parking_ticket', reveal: 'Mayor was at the cannery the night Clara hid the tape.' },
  { from: 'parking_ticket', to: 'mayor', reveal: 'You think it\'s him. You\'re wrong.' },

  // CH 4
  { from: 'guestbook_clara', to: 'mayor', reveal: 'Clara was here. Recently. Voluntarily.' },
  { from: 'resignation_letter', to: 'mayor', reveal: 'He left the Society. He\'s the wrong target.', unlocks: { clue: 'mayor_warning' } },
  { from: 'chess_position', to: 'genealogy_book', reveal: 'Mate-in-2 = Knight f6, Queen h7. F-6-H-7 — the safe combo.' },

  // CH 5
  { from: 'pike_logbook', to: 'cleaned_tape', reveal: 'Forty years of dates match every disappearance. She is the killer.' },
  { from: 'constellation_chart', to: 'music_box', reveal: 'The star chart and the melody share the same seven beats.' },

  // CH 6
  { from: 'carved_names', to: 'pike_logbook', reveal: 'Pike\'s entries match the wall name-for-name. Forty years, no exception.' },
  { from: 'iron_box', to: 'clara_journal', reveal: 'Clara is at the old chapel. Tonight.' },

  // CH 7 — bonus optional ending-A unlock
  { from: 'matchbook_cannery', to: 'founding_cipher', reveal: 'The original Society key was inside the matchbook the whole time.', unlocks: { clue: 'pike_confession' } },
];

export function edgesForChapter(chapter: string): CorkboardEdge[] {
  void chapter;
  return CORKBOARD_EDGES;
}

export const REQUIRED_EDGES: Record<string, CorkboardEdge[]> = {
  ch0_apartment: [CORKBOARD_EDGES[0]!],
  ch1_inn: [CORKBOARD_EDGES[2]!, CORKBOARD_EDGES[3]!],
  ch2_library: [CORKBOARD_EDGES[5]!, CORKBOARD_EDGES[6]!],
  ch3_cannery: [CORKBOARD_EDGES[8]!, CORKBOARD_EDGES[10]!],
  ch4_gala: [CORKBOARD_EDGES[12]!],
  ch5_lighthouse: [CORKBOARD_EDGES[14]!],
  ch6_vault: [CORKBOARD_EDGES[16]!, CORKBOARD_EDGES[17]!],
  ch7_eclipse: [],
};
