import type { CombineRecipe, Item, ItemId } from '@/core/types';

export const ITEMS: Record<ItemId, Item> = {
  letter_clara: { id: 'letter_clara', name: "Clara's Letter", icon: 'icons/letter.svg', description: 'Postmarked Hollow Bay.' },
  pipe_wrench: { id: 'pipe_wrench', name: 'Pipe Wrench', icon: 'icons/wrench.svg', description: 'Heavier than it looks.' },
  matchbook_cannery: { id: 'matchbook_cannery', name: 'Matchbook', icon: 'icons/matchbook.svg', description: '"The Cannery."' },
  torn_photo_a: { id: 'torn_photo_a', name: 'Photo Half (A)', icon: 'icons/photo_a.svg', description: 'Jagged tear.', combinable: true },
  torn_photo_b: { id: 'torn_photo_b', name: 'Photo Half (B)', icon: 'icons/photo_b.svg', description: 'Jagged tear.', combinable: true },
  reassembled_photo: { id: 'reassembled_photo', name: 'Reassembled Photo', icon: 'icons/photo_full.svg', description: 'Six figures. One circled.' },
  inn_room_key: { id: 'inn_room_key', name: 'Inn Key (Room 12)', icon: 'icons/key.svg', description: 'Brass. Salt-stained.' },
  library_receipt: { id: 'library_receipt', name: 'Library Receipt', icon: 'icons/receipt.svg', description: 'Deposit box 137.' },
  cipher_wheel: { id: 'cipher_wheel', name: 'Brass Cipher Wheel', icon: 'icons/wheel.svg', description: 'Two concentric rings of letters.' },
  coded_letter: { id: 'coded_letter', name: "Clara's Coded Letter", icon: 'icons/letter.svg', description: 'Caesar shift, unknown key.' },
  decoded_letter: { id: 'decoded_letter', name: 'Decoded Message', icon: 'icons/letter.svg', description: '"Cannery. Locker 7. Don\'t trust the badge."' },
  cassette_tape: { id: 'cassette_tape', name: 'Cassette Tape', icon: 'icons/tape.svg', description: "Clara's voice. Distorted." },
  cleaned_tape: { id: 'cleaned_tape', name: 'Restored Recording', icon: 'icons/tape.svg', description: '"Look for the keeper of the light."' },
  society_medallion: { id: 'society_medallion', name: 'Society Medallion', icon: 'icons/medallion.svg', description: 'Seven-pointed star, 1887.' },
  parking_ticket: { id: 'parking_ticket', name: 'Parking Ticket', icon: 'icons/ticket.svg', description: 'Mayor\'s license plate, 11pm.' },
  servers_uniform: { id: 'servers_uniform', name: "Server's Uniform", icon: 'icons/uniform.svg', description: 'Vivian got it.' },
  mayors_safe_note: { id: 'mayors_safe_note', name: "Mayor's Resignation", icon: 'icons/letter.svg', description: '1985 letter. He left.' },
  star_chart: { id: 'star_chart', name: 'Star Chart', icon: 'icons/chart.svg', description: 'Constellation traced.' },
  music_box_key: { id: 'music_box_key', name: 'Music Box Wind-Key', icon: 'icons/key.svg', description: 'Plays a melody you almost remember.' },
  iron_key: { id: 'iron_key', name: 'Iron Key', icon: 'icons/key.svg', description: "Pike's. Forty years heavy." },
  founding_cipher: { id: 'founding_cipher', name: 'Founding Cipher', icon: 'icons/medallion.svg', description: 'Inside the matchbook all along.' },
};

export const COMBINE_RECIPES: CombineRecipe[] = [
  { inputs: ['torn_photo_a', 'torn_photo_b'], output: 'reassembled_photo', resultClueId: 'reassembled_photo' },
  { inputs: ['cipher_wheel', 'coded_letter'], output: 'decoded_letter', resultClueId: 'decoded_message' },
  { inputs: ['matchbook_cannery', 'cipher_wheel'], output: 'founding_cipher', resultClueId: 'founding_cipher' },
];
