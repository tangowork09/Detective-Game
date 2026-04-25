import type { Clue, ClueId } from '@/core/types';

export const CLUES: Record<ClueId, Clue> = {
  // CH 0 — Tutorial
  letter_clara: {
    id: 'letter_clara', chapter: 'ch0_apartment', title: "Clara's Letter",
    thumbnail: 'clues/letter.svg',
    description: 'Postmarked yesterday. Hollow Bay.',
    adriansNote: '"They watch the roads." Eclipse in seven days.',
    category: 'document',
  },
  photo_lighthouse: {
    id: 'photo_lighthouse', chapter: 'ch0_apartment', title: 'Photo of Clara',
    thumbnail: 'clues/photo_lighthouse.svg',
    description: 'Taken at the Hollow Bay lighthouse.',
    adriansNote: 'She knows something the photographer doesn\'t.',
    category: 'photo',
  },
  train_ticket: {
    id: 'train_ticket', chapter: 'ch0_apartment', title: 'Train Ticket',
    thumbnail: 'clues/ticket.svg',
    description: 'NYC → Hollow Bay. One way.',
    adriansNote: '8:14 from Penn. Cab\'s outside.',
    category: 'document',
  },
  static_call: {
    id: 'static_call', chapter: 'ch0_apartment', title: 'Whispered Call',
    thumbnail: 'clues/phone.svg',
    description: '"They saw the letter."',
    adriansNote: 'Voice was a woman. Not Clara.', optional: true,
    category: 'audio',
  },

  // CH 1 — Inn
  matchbook_cannery: {
    id: 'matchbook_cannery', chapter: 'ch1_inn', title: 'Matchbook — The Cannery',
    thumbnail: 'clues/matchbook.svg',
    description: 'Faded address scrawled inside.',
    adriansNote: 'Vivian gave me this. On purpose.',
    category: 'physical',
  },
  torn_photo_pieces: {
    id: 'torn_photo_pieces', chapter: 'ch1_inn', title: 'Torn Photo Pieces',
    thumbnail: 'clues/torn_photo.svg',
    description: 'Behind the painting. Someone tore this for a reason.',
    adriansNote: 'Six faces. One circled.',
    category: 'photo',
  },
  reassembled_photo: {
    id: 'reassembled_photo', chapter: 'ch1_inn', title: 'Reassembled Photo',
    thumbnail: 'clues/reassembled_photo.svg',
    description: 'Clara with five others. The lighthouse keeper is one of them.',
    adriansNote: 'Pike. The circle is around the old woman with the lamp.',
    category: 'photo',
  },
  library_receipt: {
    id: 'library_receipt', chapter: 'ch1_inn', title: 'Library Receipt',
    thumbnail: 'clues/receipt.svg',
    description: 'Deposit box at Hollow Bay Public Library.',
    adriansNote: 'Box 137. Same number as her bookmark in Moby Dick.',
    category: 'document',
  },
  vivian_admission: {
    id: 'vivian_admission', chapter: 'ch1_inn', title: "Vivian's Admission",
    thumbnail: 'clues/note.svg',
    description: '"Clara was looking into the families. The seven."',
    adriansNote: 'She knows more. She\'s scared.',
    category: 'memory',
  },

  // CH 2 — Library
  microfiche_1887: {
    id: 'microfiche_1887', chapter: 'ch2_library', title: '1887 Newspaper Clipping',
    thumbnail: 'clues/microfiche.svg',
    description: '"WRECK OFF HOLLOW POINT — Seven Survivors Found Town."',
    adriansNote: 'Same seven family names that founded the Society.',
    category: 'document',
  },
  genealogy_book: {
    id: 'genealogy_book', chapter: 'ch2_library', title: 'Family Genealogy',
    thumbnail: 'clues/book.svg',
    description: 'Seven family trees. All ending at heirs alive today.',
    adriansNote: 'Holloway, Pike, Kade, Reed, Bryce, Aldritch, Sterling.',
    category: 'document',
  },
  coded_letter: {
    id: 'coded_letter', chapter: 'ch2_library', title: "Clara's Coded Letter",
    thumbnail: 'clues/coded_letter.svg',
    description: 'Hidden in Moby Dick, page 137. Caesar shift.',
    adriansNote: 'Whatever this says, she didn\'t want them to read it.',
    category: 'document',
  },
  cipher_wheel: {
    id: 'cipher_wheel', chapter: 'ch2_library', title: 'Brass Cipher Wheel',
    thumbnail: 'clues/cipher_wheel.svg',
    description: 'Hidden inside a globe in the librarian\'s office.',
    adriansNote: 'The key is somewhere on these rings.',
    category: 'physical',
  },
  decoded_message: {
    id: 'decoded_message', chapter: 'ch2_library', title: 'Decoded Message',
    thumbnail: 'clues/decoded.svg',
    description: '"THE CANNERY LOCKER 7 — DON\'T TRUST THE BADGE"',
    adriansNote: '"Don\'t trust the badge." Reed?',
    category: 'document',
  },
  reed_offers_help: {
    id: 'reed_offers_help', chapter: 'ch2_library', title: "Reed's Offer",
    thumbnail: 'clues/badge.svg',
    description: 'Detective Reed: "I want her found too. Don\'t shut me out."',
    adriansNote: 'He sounded sincere. Which means nothing.', optional: true,
    category: 'memory',
  },

  // CH 3 — Cannery
  tape_recording: {
    id: 'tape_recording', chapter: 'ch3_cannery', title: 'Cassette Tape',
    thumbnail: 'clues/tape.svg',
    description: 'In Locker 7. Audio is heavily distorted.',
    adriansNote: 'Clean it up. She named someone.',
    category: 'audio',
  },
  cleaned_tape: {
    id: 'cleaned_tape', chapter: 'ch3_cannery', title: "Clara's Voice",
    thumbnail: 'clues/tape.svg',
    description: '"…it isn\'t the mayor. Look for the keeper of the light."',
    adriansNote: 'Pike. She told me before I knew to listen.',
    category: 'audio',
  },
  society_medallion: {
    id: 'society_medallion', chapter: 'ch3_cannery', title: 'Society Medallion',
    thumbnail: 'clues/medallion.svg',
    description: 'Brass disc, seven-pointed star, 1887.',
    adriansNote: 'One of seven. Whose was it?',
    category: 'physical',
  },
  parking_ticket: {
    id: 'parking_ticket', chapter: 'ch3_cannery', title: 'Mayor\'s Parking Ticket',
    thumbnail: 'clues/ticket.svg',
    description: 'Issued 11pm at Holloway Manor.',
    adriansNote: 'He was here the night Clara went underground.',
    category: 'document',
  },
  fox_witness: {
    id: 'fox_witness', chapter: 'ch3_cannery', title: "Fox's Story",
    thumbnail: 'clues/note.svg',
    description: '"Lighthouse lady. Big coat. Carries a lamp even in daylight."',
    adriansNote: 'Kid for hire. Cheap and sharp.', optional: true,
    category: 'memory',
  },

  // CH 4 — Gala
  chess_position: {
    id: 'chess_position', chapter: 'ch4_gala', title: 'Mayor\'s Chess Game',
    thumbnail: 'clues/chess.svg',
    description: 'Mid-game on his desk. Mate-in-2 is marked.',
    adriansNote: 'Knight to f6, queen to h7. Numbers for a safe.',
    category: 'physical',
  },
  guestbook_clara: {
    id: 'guestbook_clara', chapter: 'ch4_gala', title: 'Guestbook Entry',
    thumbnail: 'clues/book.svg',
    description: 'Clara Vale. Signed last week.',
    adriansNote: 'She was here. Recently. Voluntarily.',
    category: 'document',
  },
  resignation_letter: {
    id: 'resignation_letter', chapter: 'ch4_gala', title: 'Mayor\'s Resignation',
    thumbnail: 'clues/letter.svg',
    description: 'From the Society. Dated 1985.',
    adriansNote: 'He left. Two years ago. Then why was he at the cannery?',
    category: 'document',
  },
  mayor_warning: {
    id: 'mayor_warning', chapter: 'ch4_gala', title: "Mayor's Warning",
    thumbnail: 'clues/note.svg',
    description: '"You\'re looking the wrong way. Find Pike."',
    adriansNote: 'He didn\'t call security. He warned me.',
    category: 'memory',
  },
  reed_at_gala: {
    id: 'reed_at_gala', chapter: 'ch4_gala', title: 'Reed at the Gala',
    thumbnail: 'clues/badge.svg',
    description: 'In a tuxedo. Off-duty. Watching the mayor.',
    adriansNote: 'Same side as me, maybe.', optional: true,
    category: 'memory',
  },

  // CH 5 — Lighthouse
  pike_logbook: {
    id: 'pike_logbook', chapter: 'ch5_lighthouse', title: "Pike's Logbook",
    thumbnail: 'clues/book.svg',
    description: 'Forty years of entries. Eclipses circled.',
    adriansNote: 'Every disappearance lines up. Every single one.',
    category: 'document',
  },
  music_box: {
    id: 'music_box', chapter: 'ch5_lighthouse', title: 'Music Box Melody',
    thumbnail: 'clues/musicbox.svg',
    description: 'Plays a tune Clara hummed in childhood.',
    adriansNote: 'The order of notes opens the floor below.',
    category: 'physical',
  },
  constellation_chart: {
    id: 'constellation_chart', chapter: 'ch5_lighthouse', title: 'Star Chart',
    thumbnail: 'clues/chart.svg',
    description: 'Markings trace a hidden constellation.',
    adriansNote: 'Combo for the safe is on the back.',
    category: 'document',
  },
  hidden_door: {
    id: 'hidden_door', chapter: 'ch5_lighthouse', title: 'Hidden Door',
    thumbnail: 'clues/key.svg',
    description: 'Behind the lens. Revealed by the beam.',
    adriansNote: 'Down. Always down.',
    category: 'physical',
  },

  // CH 6 — Vault
  carved_names: {
    id: 'carved_names', chapter: 'ch6_vault', title: 'Names in Stone',
    thumbnail: 'clues/wall.svg',
    description: 'Every victim. Going back a hundred years.',
    adriansNote: 'They counted. They remembered. They kept doing it.',
    category: 'physical',
  },
  iron_box: {
    id: 'iron_box', chapter: 'ch6_vault', title: 'Iron Box',
    thumbnail: 'clues/box.svg',
    description: 'Combination derived from the date of the first wreck.',
    adriansNote: 'Clara hid her last journal in here.',
    category: 'physical',
  },
  clara_journal: {
    id: 'clara_journal', chapter: 'ch6_vault', title: "Clara's Journal",
    thumbnail: 'clues/book.svg',
    description: '"If you\'re reading this — old chapel on the cliff. Hurry."',
    adriansNote: 'She\'s alive. For now.',
    category: 'document',
  },
  clara_call: {
    id: 'clara_call', chapter: 'ch6_vault', title: "Clara on the Phone",
    thumbnail: 'clues/phone.svg',
    description: '"Adrian. Please come. She\'s coming for me tonight."',
    adriansNote: 'I\'m almost there.',
    category: 'audio',
  },

  // CH 7 — Eclipse
  pike_confession: {
    id: 'pike_confession', chapter: 'ch7_eclipse', title: "Pike's Confession",
    thumbnail: 'clues/note.svg',
    description: '"Forty years. The light keeps the town safe."',
    adriansNote: 'She believes it. That\'s the worst part.',
    category: 'memory',
  },
  founding_cipher: {
    id: 'founding_cipher', chapter: 'ch7_eclipse', title: 'Founding Cipher',
    thumbnail: 'clues/cipher_wheel.svg',
    description: 'The original Society key. From the matchbooks all along.',
    adriansNote: 'It was in my pocket. Vivian knew.', optional: true,
    category: 'physical',
  },
};
