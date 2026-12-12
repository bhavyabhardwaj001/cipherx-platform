import type { PuzzleVariantMetadata } from '../types/gameplay';

export interface DemoStation {
  id: string;
  code: string;
  title: string;
  zoneName: string;
  locationClue: string;
  qrToken: string;
  storyShardTitle: string;
  storyShardQuote: string;
  fragmentLetter: string;
  puzzleTitle: string;
  puzzlePrompt: string;
  hintClue: string;
  acceptedAnswers: string[];
  points: number;
  variantMetadata: PuzzleVariantMetadata;
}

export const DEMO_STATIONS: DemoStation[] = [
  {
    id: 'demo-mph',
    code: 'MPH',
    title: "MPH — The Lion's Ledger",
    zoneName: 'Station 1 · The Ground Crew Apron (MPH)',
    locationClue: 'Multi-Purpose Hall garden — look for the university mascot (lion statue).',
    qrToken: 'CX-84K9M2',
    storyShardTitle: 'SHARD 1: GROUND CREW LOG · recorded by the ground crew chief',
    storyShardQuote:
      '“04:40 hours. Ross walked the apron alone before dawn and signed the pre-flight sheet herself. Strange request: she asked us to repaint the number on Seat 12. ‘Not for me,’ she said. ‘For whoever sits there.’ We painted it.”',
    fragmentLetter: 'B',
    puzzleTitle: "The Lion's Ledger (Memory Dump)",
    puzzlePrompt:
      "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.",
    hintClue:
      'Each 8-bit group is bit-reversed (right-to-left) before ASCII, and each decoded letter was shifted 3 steps forward in A–Z.',
    acceptedAnswers: ['ROAR'],
    points: 100,
    variantMetadata: {
      type: 'binary_caesar',
      binary: '10101010 01001010 00100010 10101010',
    },
  },
  {
    id: 'demo-lab',
    code: 'LAB-COMPLEX',
    title: 'Lab Complex — Radio Check',
    zoneName: 'Station 2 · The Radio Room (Lab Complex)',
    locationClue: 'Lab Complex lobby — near the glass bay.',
    qrToken: 'CX-39P7W4',
    storyShardTitle: 'SHARD 2: RADIO CHECK · recorded by the radio operator',
    storyShardQuote:
      '“Last transmission from Ross, 06:12: ‘If I disappear, do not search for me. Search for the person who reads this message. Tell them I kept their seat warm.’ Then static.”',
    fragmentLetter: 'H',
    puzzleTitle: 'Incoming Transmission (Cockpit Audio)',
    puzzlePrompt:
      "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.",
    hintClue: 'The Morse sequence decodes to Y-A-D-Y-A-M; reverse it to get MAYDAY.',
    acceptedAnswers: ['MAYDAY'],
    points: 100,
    variantMetadata: {
      type: 'morse',
      morse: '-.-- .- -.. -.-- .- --',
    },
  },
  {
    id: 'demo-canteens',
    code: 'CANTEENS',
    title: 'Mayuri & Underbelly — The Galley Receipt',
    zoneName: 'Station 3 · The Galley (Canteens)',
    locationClue: 'Mayuri or Underbelly canteen entrance wall.',
    qrToken: 'CX-62N5R8',
    storyShardTitle: 'SHARD 3: GALLEY REPORT · recorded by the catering steward',
    storyShardQuote:
      '“Seat 12’s breakfast tray came back untouched, with a note under the cup: SAVE MY SEAT. Nobody has touched the tray since. It is still warm, and I cannot explain why.”',
    fragmentLetter: 'O',
    puzzleTitle: 'The Galley Receipt (Seat-Padded Mirror)',
    puzzlePrompt:
      "The galley steward logged Seat 12's breakfast order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number to keep it off the manifest. Recover the food item she ordered.",
    hintClue:
      'Subtract 12 (Seat 12) from each number, then map 1–26 through a mirrored alphabet (A↔Z).',
    acceptedAnswers: ['SAMOSA'],
    points: 100,
    variantMetadata: {
      type: 'atbash_a1z26',
      receipt: '20-38-26-24-20-38',
    },
  },
  {
    id: 'demo-arch',
    code: 'ARCH-BLOCK',
    title: 'Architecture Block — The Blueprint Chain',
    zoneName: 'Station 4 · The Drawing Office (Architecture Block)',
    locationClue: 'Architecture Block front — three A3 stand-up boards.',
    qrToken: 'CX-91T4J6',
    storyShardTitle: 'SHARD 4: BLUEPRINT ADDENDUM · recorded by the aircraft draughtsman',
    storyShardQuote:
      '“The drawings show a hatch beneath Seat 12 that exists in no manufacturer’s design. Someone added it in pencil, with a note: ‘Open only for the one who reaches the final key.’”',
    fragmentLetter: 'P',
    puzzleTitle: 'The Blueprint Chain (2-Stage Orthographic Vault)',
    puzzlePrompt:
      'Stage 1: Solve the unique cube height (1–3) of every built cell from the Top, Front, and West blueprints. Stage 2: Open the Vault Grid and shift each built room letter forward by its cube height.',
    hintClue:
      'Empty cells stay 0; match Front column maxes and West row maxes to lock every built cell (1–3), then shift each built room letter forward by its height.',
    acceptedAnswers: ['VAULT'],
    points: 100,
    variantMetadata: {
      type: 'pattern_chain',
      occ: [
        [1, 1, 1],
        [1, 0, 0],
        [1, 0, 0],
      ],
      frontMax: [3, 1, 1],
      westMax: [1, 2, 3],
      letters: [
        ['U', 'Z', 'T'],
        ['J', 'W', 'P'],
        ['Q', 'X', 'R'],
      ],
    },
  },
  {
    id: 'demo-ab',
    code: 'AB-FRONT',
    title: 'Academic Block Front — Jet-Bridge Diagnostics',
    zoneName: 'Station 5 · The Jet Bridge (AB Front)',
    locationClue: 'Academic Block Front near the red pipeline.',
    qrToken: 'CX-57V3H9',
    storyShardTitle: 'SHARD 5: JET-BRIDGE COUNT · recorded by the boarding attendant',
    storyShardQuote:
      '“I counted eleven passengers through the bridge. The scanner logged twelve. The twelfth boarding pass was scanned twice: once at 05:58 by Ross, and once at a time that has not happened yet.”',
    fragmentLetter: 'A',
    puzzleTitle: 'Jet-Bridge Diagnostics (2-Stage Matrix Checksum)',
    puzzlePrompt:
      'Stage 1: Trace the 4 wrap-around hops across the 4×4 Sensor Matrix starting at (R1, C1) to collect 4 digits. Stage 2: Apply the Boarding Checksum transform to get the 4-digit passcode.',
    hintClue:
      'Wrap around Row 4→1 and Col 4→1 during the 4 hops, record the 4 landed digits, then take the ones digit of (d[i] × i + d[4]).',
    acceptedAnswers: ['6995'],
    points: 100,
    variantMetadata: {
      type: 'python_debug',
      matrix: [
        [7, 3, 9, 2],
        [4, 8, 1, 6],
        [5, 2, 7, 3],
        [9, 6, 4, 8],
      ],
      hops: [
        [0, 2],
        [1, 1],
        [2, 3],
        [1, 2],
      ],
    },
  },
  {
    id: 'demo-audi',
    code: 'OPEN-AUDI',
    title: 'Open Auditorium — Bus Bay Shuffle',
    zoneName: 'Station 6 · The Control Tower (Open Auditorium)',
    locationClue: 'Open Auditorium pedestrian side near bus parking.',
    qrToken: 'CX-28Q6D3',
    storyShardTitle: 'SHARD 6: TOWER CLEARANCE · recorded by the tower controller',
    storyShardQuote:
      '“VX1998 was cleared for departure with a special remark: ‘Seat 12 reserved. Passenger: INVESTIGATOR. Arrival pending.’ Hold the aircraft at the gate until the passenger boards.”',
    fragmentLetter: 'L',
    puzzleTitle: 'Bus Bay Shuffle (2-Stage 5-Bus Dispatch)',
    puzzlePrompt:
      'Stage 1: Deduce the unique order of buses A–E across Bays 1 to 5 using the four Dispatch Rules. Stage 2: Open the Manifest tab to compute the Clearance Code.',
    hintClue: 'Place buses A–E in Bays 1–5 satisfying all 4 rules, then combine the Bay 1–3 letters with the Manifest total.',
    acceptedAnswers: ['ABC40'],
    points: 100,
    variantMetadata: {
      type: 'bus_logic',
      loads: { A: 4, B: 7, C: 3, D: 8, E: 5 },
      clues: [
        '1. Exactly two bays separate Bus A and Bus D.',
        '2. Bus B is parked immediately to the right of Bus E.',
        '3. Bus C is in an odd-numbered bay and is not adjacent to Bus B.',
        '4. Bus E is in an even-numbered bay and is to the left of Bus D.',
      ],
    },
  },
];

export const DEMO_FINAL_TERMINAL = {
  stage1Keyword: 'REGISTERNOW',
  stage2Key: 'RFTRJC',
  ciphertext: 'YASXPFMTXMAJSQYZQ',
  stage3Answer: 'SEATTWELVEISYOURS',
  finishBonus: 250,
};
