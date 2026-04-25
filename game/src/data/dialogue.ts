import type { DialogueNode, DialogueNodeId } from '@/core/types';

export const DIALOGUE: Record<DialogueNodeId, DialogueNode> = {
  intro_letter: {
    id: 'intro_letter',
    lines: [
      { speaker: 'narrator', text: 'A letter on the floor by the door. The handwriting is unmistakable.' },
      { speaker: 'clara', text: "Adrian — if this reaches you, I'm still alive but I can't come home." },
      { speaker: 'clara', text: "They watch the roads. Seven of them. They meet under the lighthouse on the night of the eclipse." },
      { speaker: 'clara', text: "I've left you breadcrumbs. Find them in order. Trust no one with a key. — C." },
      { speaker: 'adrian', text: "Hollow Bay. Of course it's Hollow Bay." },
    ],
  },
  vivian_intro: {
    id: 'vivian_intro',
    lines: [
      { speaker: 'vivian', text: 'You must be Adrian. Same eyes as your sister.' },
      { speaker: 'adrian', text: 'You knew her.' },
      { speaker: 'vivian', text: 'I knew the version of her that bothered to drink in public.' },
      { speaker: 'vivian', text: "Room 12. Don't talk to anyone in the lobby." },
    ],
    choices: [
      { label: '"What was she looking into?"', next: 'vivian_dodge' },
      { label: '"Who shouldn\'t I trust?"', next: 'vivian_warn' },
    ],
  },
  vivian_dodge: {
    id: 'vivian_dodge',
    lines: [
      { speaker: 'vivian', text: 'Bad question to ask in here. Look in your room. I left you something.' },
    ],
  },
  vivian_warn: {
    id: 'vivian_warn',
    lines: [
      { speaker: 'vivian', text: "Anyone whose family name is on the founders' plaque at the courthouse." },
      { speaker: 'vivian', text: 'And the lighthouse keeper. Especially her.' },
    ],
  },
  vivian_admit_v2: {
    id: 'vivian_admit_v2',
    lines: [
      { speaker: 'vivian', text: 'Alright. Yes — Clara was looking into the families. The seven.' },
      { speaker: 'vivian', text: 'She thought there was a pattern. Disappearances. Every twenty-five years.' },
      { speaker: 'adrian', text: 'And you let her keep digging.' },
      { speaker: 'vivian', text: "I tried to stop her. She's your sister, Adrian. You know how that went." },
    ],
  },

  // CH 2 — Library
  ch2_arrival: {
    id: 'ch2_arrival',
    lines: [
      { speaker: 'narrator', text: 'The library at midnight. Brass lamps. Card catalogs. The hush of paper that has waited too long to be read.' },
      { speaker: 'adrian', text: 'Box 137. Moby Dick. Whatever the family record won\'t say out loud — say it now.' },
    ],
  },
  reed_library: {
    id: 'reed_library',
    lines: [
      { speaker: 'reed', text: 'Adrian. Heard you breaking into the archive from across the street.' },
      { speaker: 'adrian', text: 'You\'re not arresting me, Marcus.' },
      { speaker: 'reed', text: 'Not tonight. Not ever, probably. I want her found too. Don\'t shut me out.' },
    ],
    choices: [
      { label: '"I\'ll think about it."', next: 'reed_neutral' },
      { label: '"Stay close. I\'ll need a badge that\'s not on their payroll."', next: 'reed_ally' },
      { label: '"Get out, Marcus."', next: 'reed_distrust' },
    ],
  },
  reed_neutral: { id: 'reed_neutral', lines: [{ speaker: 'reed', text: 'Fair. You know where my office is.' }] },
  reed_ally: {
    id: 'reed_ally',
    lines: [
      { speaker: 'reed', text: 'Done. I\'ll watch the south road for movement.' },
      { speaker: 'adrian', text: 'And keep your gun on safety.' },
      { speaker: 'reed', text: 'Always.' },
    ],
  },
  reed_distrust: {
    id: 'reed_distrust',
    lines: [{ speaker: 'reed', text: 'Suit yourself.' }],
  },

  // CH 3 — Cannery
  ch3_arrival: {
    id: 'ch3_arrival',
    lines: [
      { speaker: 'narrator', text: 'Fish-guts and rust. The cannery sleeps with its mouth open.' },
      { speaker: 'adrian', text: 'Locker seven. Don\'t trust the badge. Got it.' },
    ],
  },
  fox_intro: {
    id: 'fox_intro',
    lines: [
      { speaker: 'fox', text: 'You looking for the lady? Big coat? Carries a lamp in daytime?' },
      { speaker: 'adrian', text: 'How much?' },
      { speaker: 'fox', text: 'Two candy bars. Marathons.' },
      { speaker: 'adrian', text: 'I\'ll get you Snickers.' },
      { speaker: 'fox', text: 'Deal. She came down here last week. Twice. Carried something out the second time.' },
    ],
  },

  // CH 4 — Gala
  ch4_arrival: {
    id: 'ch4_arrival',
    lines: [
      { speaker: 'narrator', text: 'Champagne. String quartet. Money laundering itself in tuxedos.' },
      { speaker: 'adrian', text: 'Server\'s uniform. Vivian, you absolute miracle.' },
    ],
  },
  mayor_confront: {
    id: 'mayor_confront',
    lines: [
      { speaker: 'mayor', text: 'Mr. Vale. I expected you sooner.' },
      { speaker: 'adrian', text: 'Where is she?' },
      { speaker: 'mayor', text: 'Not in this house. Not in any room I keep.' },
      { speaker: 'mayor', text: "I left the Society in 1985. Nobody listened. They just stopped inviting me to dinner." },
      { speaker: 'mayor', text: "You're looking the wrong way, detective. Find Pike." },
    ],
  },

  // CH 5 — Lighthouse
  ch5_arrival: {
    id: 'ch5_arrival',
    lines: [
      { speaker: 'narrator', text: 'Two hundred and three steps. Wind that wants you off the rock. A beam that finds you and lets you go and finds you again.' },
    ],
  },
  pike_meet: {
    id: 'pike_meet',
    lines: [
      { speaker: 'pike', text: "Mr. Vale. There's tea on the stove. I assume you didn't come for tea." },
      { speaker: 'adrian', text: 'Forty years of logbook entries, Eleanor.' },
      { speaker: 'pike', text: 'I keep good records. It is the entire job.' },
      { speaker: 'pike', text: 'Sit. The eclipse begins in two hours. After it ends, none of this will matter to either of us.' },
    ],
  },

  // CH 6 — Vault
  ch6_clara_call: {
    id: 'ch6_clara_call',
    lines: [
      { speaker: 'clara', text: 'Adrian. Adrian, please tell me that\'s you on the line.' },
      { speaker: 'adrian', text: 'I\'m here. I\'m close.' },
      { speaker: 'clara', text: 'The chapel on the cliff. She\'s coming for me tonight. Hurry.' },
      { speaker: 'clara', text: 'And — Adrian — the matchbook. Look inside the matchbook.' },
    ],
  },

  // CH 7 — Eclipse boss
  ch7_arrival: {
    id: 'ch7_arrival',
    lines: [
      { speaker: 'narrator', text: 'The chapel on the cliff. The moon already half-eaten. Pike at the altar. Clara bound. Three minutes.' },
    ],
  },
  pike_phase2_open: {
    id: 'pike_phase2_open',
    lines: [
      { speaker: 'pike', text: 'You found the wall of names. Tell me, Mr. Vale — do you understand now?' },
      { speaker: 'adrian', text: 'I understand seven families wrecked a ship for cargo and sold it as fate.' },
      { speaker: 'pike', text: 'A small price for a town that has never starved.' },
    ],
  },
  pike_break_correct: {
    id: 'pike_break_correct',
    lines: [
      { speaker: 'pike', text: 'You — you have the matchbook. The original key.' },
      { speaker: 'pike', text: 'Then it really is over.' },
      { speaker: 'adrian', text: 'It was over the day Clara wrote me a letter.' },
    ],
  },
  pike_break_wrong: {
    id: 'pike_break_wrong',
    lines: [
      { speaker: 'pike', text: "You don't know what you don't know. The eclipse is at peak in ninety seconds." },
    ],
  },

  // CH 8 — Epilogue (per ending)
  ending_A: {
    id: 'ending_A',
    lines: [
      { speaker: 'narrator', text: 'The Society dismantled. Pike confessed. Clara safe. The town stood by their windows and watched the eclipse end.' },
      { speaker: 'clara', text: 'You can stop looking now.' },
      { speaker: 'adrian', text: 'I never could.' },
    ],
  },
  ending_B: {
    id: 'ending_B',
    lines: [
      { speaker: 'narrator', text: 'The records burned. The reformists rebuilt. Clara safe. Adrian — quieter than he was.' },
      { speaker: 'mayor', text: "Some truths aren't worth what they cost." },
      { speaker: 'adrian', text: "I'll decide what mine costs." },
    ],
  },
  ending_C: {
    id: 'ending_C',
    lines: [
      { speaker: 'narrator', text: 'Clara safe. Pike vanished into the fog. Twenty-five years from now, somewhere, someone will go missing.' },
      { speaker: 'clara', text: "We'll be ready next time." },
    ],
  },
};
