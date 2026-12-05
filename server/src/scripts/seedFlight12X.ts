import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../server/.env') });

import { connectDatabase, disconnectDatabase } from '../database/index.js';
import { Team, type RouteGroup } from '../models/team.model.js';
import { Checkpoint } from '../models/checkpoint.model.js';
import { Puzzle } from '../models/puzzle.model.js';
import { TeamProgress } from '../models/teamProgress.model.js';

async function seedVX1998(): Promise<void> {
  console.log('[VX1998 Seeder] Connecting to database...');
  await connectDatabase();

  console.log('[VX1998 Seeder] Seeding 6 Stations x 6 Group Variants (36 puzzles)...');

  const stations = [
    {
      code: 'MPH',
      title: "MPH — The Lion's Ledger",
      description:
        "04:40 hours. Beneath the campus lion's shadow at the Multi-Purpose Hall apron, Elena Ross sealed one final ledger word into the ground black-box before vanishing. Technicians noticed the tape feed had mirrored every byte-frame—and the pilot's cipher had pushed every letter ahead.",
      locationClue: 'Multi-Purpose Hall garden — look for the university mascot (lion statue).',
      zoneName: 'Station 1 · The Ground Crew Apron (MPH)',
      qrToken: 'VX1998-MPH',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 1: GROUND CREW LOG · recorded by the ground crew chief',
      storyShardQuote:
        '“04:40 hours. Ross walked the apron alone before dawn and signed the pre-flight sheet herself. Strange request: she asked us to repaint the number on Seat 12. ‘Not for me,’ she said. ‘For whoever sits there.’ We painted it.”',
      fragmentLettersByGroup: { A: 'B', B: 'C', C: 'T', D: 'F', E: 'P', F: 'A' },
      crypticClue:
        "Follow the sound of rallies and hoops; beside the clinic and a garden's bronze .-.. .. --- -. , seek the hall of many -.-. --- ..- .-. - ... .",
      destinationHints: {
        hint1: "Look for the university's mascot.",
        hint2: 'The Multi-Purpose Hall garden, with the courts around it.',
      },
      orderIndex: 0,
      points: 100,
      puzzle: {
        title: "The Lion's Ledger (Memory Dump)",
        prompt:
          "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.",
        hints: [
          {
            hintNumber: 1,
            clue: 'Reverse the 8 bits inside every byte right-to-left (so each byte begins with 010...) before converting 8-bit ASCII to letters.',
            penaltyPoints: 10,
          },
          {
            hintNumber: 2,
            clue: 'Shift each decoded ASCII letter 3 steps left (backward) in A-Z (for example, D becomes A).',
            penaltyPoints: 25,
          },
        ],
        groupVariants: {
          A: { prompt: "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.", acceptedAnswers: ['ROAR'], metadata: { type: 'binary_caesar', binary: '10101010 01001010 00100010 10101010' } },
          B: { prompt: "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.", acceptedAnswers: ['PRIDE'], metadata: { type: 'binary_caesar', binary: '11001010 10101010 00110010 11100010 00010010' } },
          C: { prompt: "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.", acceptedAnswers: ['MANE'], metadata: { type: 'binary_caesar', binary: '00001010 00100010 10001010 00010010' } },
          D: { prompt: "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.", acceptedAnswers: ['CLAW'], metadata: { type: 'binary_caesar', binary: '01100010 11110010 00100010 01011010' } },
          E: { prompt: "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.", acceptedAnswers: ['GROWL'], metadata: { type: 'binary_caesar', binary: '01010010 10101010 01001010 01011010 11110010' } },
          F: { prompt: "The black-box tape fed each 8-bit byte backwards (bit-by-bit) before writing ASCII—and the pilot's cipher drifted every letter X steps right in the alphabet. Undo both using the Captain's Margin Note below.", acceptedAnswers: ['FANG'], metadata: { type: 'binary_caesar', binary: '10010010 00100010 10001010 01010010' } },
        },
      },
    },
    {
      code: 'LAB-COMPLEX',
      title: 'Lab Complex — Radio Check',
      description:
        "06:12 hours. The Lab Complex radio room intercepted Elena Ross's final distress transmission—recorded off a damaged cockpit reel spinning backwards before static cut the line.",
      locationClue: 'Lab Complex lobby — do not enter labs.',
      zoneName: 'Station 2 · The Radio Room (Lab Complex)',
      qrToken: 'VX1998-LAB',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 2: RADIO CHECK · recorded by the radio operator',
      storyShardQuote:
        '“Last transmission from Ross, 06:12: ‘If I disappear, do not search for me. Search for the person who reads this message. Tell them I kept their seat warm.’ Then static.”',
      fragmentLettersByGroup: { A: 'H', B: 'I', C: 'W', D: 'L', E: 'I', F: 'S' },
      crypticClue:
        'Inside this block of department labs, .--. .-.. .- -. . wings rest indoors while futures launch at the .--. .-.. .- -.-. . -- . -. - cell.',
      destinationHints: {
        hint1: 'Placement cell, cyber lab and drone lab share one glass building.',
        hint2: 'The Lab Complex, with the real aircraft inside.',
      },
      orderIndex: 1,
      points: 100,
      puzzle: {
        title: 'Incoming Transmission (Cockpit Audio)',
        prompt:
          "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.",
        hints: [
          {
            hintNumber: 1,
            clue: 'MORSE REFERENCE CHART:\nA .-   B -... C -.-. D -..  E .    F ..-.\nG --.  H .... I ..   J .--- K -.-  L .-..\nM --   N -.   O ---  P .--. Q --.- R .-.\nS ...  T -    U ..-  V ...- W .--  X -.-\nY -.-- Z --.. (Note: X is -..-)',
            penaltyPoints: 10,
          },
          {
            hintNumber: 2,
            clue: 'Intercepted Morse dots & dashes: {VARIANT_MORSE} — decode each letter, then reverse the word.',
            penaltyPoints: 25,
          },
        ],
        groupVariants: {
          A: { prompt: "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.", acceptedAnswers: ['MAYDAY'], metadata: { type: 'morse', morse: '-.-- .- -.. -.-- .- --' } },
          B: { prompt: "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.", acceptedAnswers: ['RUNWAY'], metadata: { type: 'morse', morse: '-.-- .- .-- -. ..- .-.' } },
          C: { prompt: "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.", acceptedAnswers: ['COCKPIT'], metadata: { type: 'morse', morse: '- .. .--. -.- -.-. --- -.-.' } },
          D: { prompt: "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.", acceptedAnswers: ['HANGAR'], metadata: { type: 'morse', morse: '.-. .- --. -. .- ....' } },
          E: { prompt: "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.", acceptedAnswers: ['FLAPS'], metadata: { type: 'morse', morse: '... .--. .- .-.. ..-.' } },
          F: { prompt: "Listen to the intercepted cockpit reel—the tape was captured playing backwards (last letter first). Decode the Morse letters you hear, then flip the word to recover Elena Ross's true callsign.", acceptedAnswers: ['RADAR'], metadata: { type: 'morse', morse: '.-. .- -.. .- .-.' } },
        },
      },
    },
    {
      code: 'CANTEENS',
      title: 'Mayuri & Underbelly — The Galley Receipt',
      description:
        'The galley steward wrote the order for Seat 12 on a receipt in two layers of code: letters turned into numbers, and the alphabet read in a mirror.',
      locationClue: 'Mayuri or Underbelly canteen entrance/side wall (either plate works).',
      zoneName: 'Station 3 · The Galley (Canteens)',
      qrToken: 'VX1998-CANTEEN',
      timeCapMinutes: 7,
      storyShardTitle: 'SHARD 3: GALLEY REPORT · recorded by the catering steward',
      storyShardQuote:
        '“Seat 12’s breakfast tray came back untouched, with a note under the cup: SAVE MY SEAT. Nobody has touched the tray since. It is still warm, and I cannot explain why.”',
      fragmentLettersByGroup: { A: 'O', B: 'P', C: 'E', D: 'I', E: 'L', F: 'C' },
      crypticClue:
        'Two -.- .. - -.-. .... . -. ... : one named for a feathered dancer, one that hides below the surface. When the trail goes cold, follow your stomach.',
      destinationHints: {
        hint1: 'Mayuri names a bird that dances.',
        hint2: 'The campus canteens: Mayuri and Underbelly.',
      },
      orderIndex: 2,
      points: 100,
      puzzle: {
        title: 'The Galley Receipt (Seat-Padded Mirror)',
        prompt:
          "The galley steward logged Seat 12's breakfast order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number to keep it off the manifest. Recover the food item she ordered.",
        hints: [
          { hintNumber: 1, clue: 'Subtract Seat 12 (12) from every number on the receipt first.', penaltyPoints: 10 },
          { hintNumber: 2, clue: 'Map the remaining 1..26 numbers in mirror order (26 = A, 25 = B, ..., 1 = Z).', penaltyPoints: 25 },
        ],
        groupVariants: {
          A: { prompt: "The galley steward logged Seat 12's order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number. Recover the food item.", acceptedAnswers: ['SAMOSA'], metadata: { type: 'atbash_a1z26', receipt: '20-38-26-24-20-38' } },
          B: { prompt: "The galley steward logged Seat 12's order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number. Recover the food item.", acceptedAnswers: ['CHAI'], metadata: { type: 'atbash_a1z26', receipt: '36-31-38-30' } },
          C: { prompt: "The galley steward logged Seat 12's order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number. Recover the food item.", acceptedAnswers: ['NOODLES'], metadata: { type: 'atbash_a1z26', receipt: '25-24-24-35-27-34-20' } },
          D: { prompt: "The galley steward logged Seat 12's order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number. Recover the food item.", acceptedAnswers: ['PARATHA'], metadata: { type: 'atbash_a1z26', receipt: '23-38-21-38-19-31-38' } },
          E: { prompt: "The galley steward logged Seat 12's order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number. Recover the food item.", acceptedAnswers: ['COFFEE'], metadata: { type: 'atbash_a1z26', receipt: '36-24-33-33-34-34' } },
          F: { prompt: "The galley steward logged Seat 12's order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number. Recover the food item.", acceptedAnswers: ['MAGGI'], metadata: { type: 'atbash_a1z26', receipt: '26-38-32-32-30' } },
        },
      },
    },
    {
      code: 'ARCH-BLOCK',
      title: 'Architecture Block — The Blueprint Chain',
      description:
        "The aircraft draughtsman hid a two-stage architectural lock in the drawing office: a 3D massing blueprint whose room heights unlock a 3×3 Vault Grid.",
      locationClue: 'Architecture Block front — three A3 stand-up boards (Sheet I, II, III).',
      zoneName: 'Station 4 · The Drawing Office (Architecture Block)',
      qrToken: 'VX1998-ARCH',
      timeCapMinutes: 9,
      storyShardTitle: 'SHARD 4: BLUEPRINT ADDENDUM · recorded by the aircraft draughtsman',
      storyShardQuote:
        '“The drawings show a hatch beneath Seat 12 that exists in no manufacturer’s design. Someone added it in pencil, with a note: ‘Open only for the one who reaches the final key.’”',
      fragmentLettersByGroup: { A: 'P', B: 'H', C: 'L', D: 'G', E: 'O', F: 'E' },
      crypticClue:
        'No code compiles here—only .- .-. -.-. .... .. - . -.-. - ..- .-. . models, drafting tables, and design ... - ..- -.. .. --- ... .',
      destinationHints: {
        hint1: 'It stands right next to the Lab Complex.',
        hint2: 'The Architecture Block.',
      },
      orderIndex: 3,
      points: 100,
      puzzle: {
        title: 'The Blueprint Chain (2-Stage Orthographic Vault)',
        prompt:
          'Stage 1: Solve the unique cube height (1–3) of every built cell from the Top, Front, and West blueprints. Stage 2: Open the Vault Grid and shift each built room letter forward by its cube height.',
        hints: [
          {
            hintNumber: 1,
            clue: 'In Stage 1, empty cells (0) have height 0. Match Front column max heights (C1..C3) and West row max heights (R1..R3) to lock every built cell (■) to 1, 2, or 3.',
            penaltyPoints: 10,
          },
          {
            hintNumber: 2,
            clue: 'In Stage 2, ignore empty (0) rooms. Read the 5 built rooms row-by-row (R1 L→R, R2 L→R, R3 L→R) and shift each letter forward (+h) in A–Z (wrapping Z→A).',
            penaltyPoints: 25,
          },
        ],
        groupVariants: {
          A: { prompt: 'Solve the 2-Stage Orthographic Blueprint & Room Vault to recover the 5-letter hatch password.', acceptedAnswers: ['VAULT'], metadata: { type: 'pattern_chain', occ: [[1,1,1],[1,0,0],[1,0,0]], frontMax: [3,1,1], westMax: [1,2,3], letters: [['U','Z','T'],['J','W','P'],['Q','X','R']] } },
          B: { prompt: 'Solve the 2-Stage Orthographic Blueprint & Room Vault to recover the 5-letter hatch password.', acceptedAnswers: ['TRUSS'], metadata: { type: 'pattern_chain', occ: [[1,0,1],[1,1,0],[1,0,0]], frontMax: [3,1,1], westMax: [2,3,3], letters: [['R','P','Q'],['R','R','X'],['P','R','B']] } },
          C: { prompt: 'Solve the 2-Stage Orthographic Blueprint & Room Vault to recover the 5-letter hatch password.', acceptedAnswers: ['SPIRE'], metadata: { type: 'pattern_chain', occ: [[0,1,1],[1,1,0],[1,0,0]], frontMax: [1,3,3], westMax: [3,2,1], letters: [['X','P','M'],['H','P','R'],['D','B','Y']] } },
          D: { prompt: 'Solve the 2-Stage Orthographic Blueprint & Room Vault to recover the 5-letter hatch password.', acceptedAnswers: ['STONE'], metadata: { type: 'pattern_chain', occ: [[1,1,1],[0,0,1],[1,0,0]], frontMax: [3,1,3], westMax: [3,2,2], letters: [['P','S','L'],['R','B','L'],['C','Y','D']] } },
          E: { prompt: 'Solve the 2-Stage Orthographic Blueprint & Room Vault to recover the 5-letter hatch password.', acceptedAnswers: ['BRICK'], metadata: { type: 'pattern_chain', occ: [[1,1,0],[1,0,1],[1,0,0]], frontMax: [3,2,1], westMax: [3,2,2], letters: [['Y','P','B'],['G','Y','B'],['I','D','K']] } },
          F: { prompt: 'Solve the 2-Stage Orthographic Blueprint & Room Vault to recover the 5-letter hatch password.', acceptedAnswers: ['STEEL'], metadata: { type: 'pattern_chain', occ: [[0,1,1],[1,0,1],[1,0,0]], frontMax: [2,3,1], westMax: [3,2,2], letters: [['Y','P','S'],['C','D','D'],['J','K','M']] } },
        },
      },
    },
    {
      code: 'AB-FRONT',
      title: 'Academic Block Front — Jet-Bridge Diagnostics',
      description:
        "The attendant's gate-counter program prints the wrong code. Fix the two Python bugs in your mind or the interactive debugger and submit its true output.",
      locationClue: 'Academic Block Front near the big red pipe (stay 5m back from the drain).',
      zoneName: 'Station 5 · The Jet Bridge (AB Front)',
      qrToken: 'VX1998-ABFRONT',
      timeCapMinutes: 9,
      storyShardTitle: 'SHARD 5: JET-BRIDGE COUNT · recorded by the boarding attendant',
      storyShardQuote:
        '“I counted eleven passengers through the bridge. The scanner logged twelve. The twelfth boarding pass was scanned twice: once at 05:58 by Ross, and once at a time that has not happened yet.”',
      fragmentLettersByGroup: { A: 'A', B: 'E', C: 'V', D: 'H', E: 'T', F: 'N' },
      crypticClue:
        'In front of the oldest .- -.-. .- -.. . -- .. -.-. block, beside the open drain and lawn, students wait along a giant -.-. .-. .. -- ... --- -. pipe.',
      destinationHints: {
        hint1: 'The front of an academic block, beside a drain.',
        hint2: 'The big red pipe at the Academic Block Front. Stay well back from the drain.',
      },
      orderIndex: 4,
      points: 100,
      puzzle: {
        title: 'Jet-Bridge Diagnostics (2-Stage Matrix Checksum)',
        prompt:
          'Stage 1: Trace the 4 wrap-around hops across the 4×4 Sensor Matrix starting at (R1, C1) to collect 4 digits. Stage 2: Apply the Boarding Checksum transform to get the 4-digit passcode.',
        hints: [
          {
            hintNumber: 1,
            clue: 'In Stage 1, wrap around whenever you pass Row 4 (→ R1) or Col 4 (→ C1). Record only the 4 cells you land on after each hop (not the starting cell).',
            penaltyPoints: 10,
          },
          {
            hintNumber: 2,
            clue: 'In Stage 2, mod 10 means keep only the last digit (ones place) of (d[i] * i + d[4]) for i = 1, 2, 3, 4.',
            penaltyPoints: 25,
          },
        ],
        groupVariants: {
          A: { prompt: 'Complete Stage 1 (4×4 Matrix trace) and Stage 2 (Boarding Checksum) to recover the 4-digit gate passcode.', acceptedAnswers: ['6995'], metadata: { type: 'python_debug', matrix: [[7,3,9,2],[4,8,1,6],[5,2,7,3],[9,6,4,8]], hops: [[0,2],[1,1],[2,3],[1,2]] } },
          B: { prompt: 'Complete Stage 1 (4×4 Matrix trace) and Stage 2 (Boarding Checksum) to recover the 4-digit gate passcode.', acceptedAnswers: ['0375'], metadata: { type: 'python_debug', matrix: [[3,8,2,7],[6,1,9,4],[2,5,3,8],[7,4,6,1]], hops: [[1,2],[2,1],[1,3],[3,1]] } },
          C: { prompt: 'Complete Stage 1 (4×4 Matrix trace) and Stage 2 (Boarding Checksum) to recover the 4-digit gate passcode.', acceptedAnswers: ['7800'], metadata: { type: 'python_debug', matrix: [[9,4,6,1],[2,7,3,8],[8,1,5,2],[3,9,4,6]], hops: [[2,1],[1,2],[3,1],[1,3]] } },
          D: { prompt: 'Complete Stage 1 (4×4 Matrix trace) and Stage 2 (Boarding Checksum) to recover the 4-digit gate passcode.', acceptedAnswers: ['9905'], metadata: { type: 'python_debug', matrix: [[5,9,1,4],[8,3,6,2],[1,7,2,9],[4,6,8,3]], hops: [[1,3],[2,2],[1,1],[2,3]] } },
          E: { prompt: 'Complete Stage 1 (4×4 Matrix trace) and Stage 2 (Boarding Checksum) to recover the 4-digit gate passcode.', acceptedAnswers: ['7565'], metadata: { type: 'python_debug', matrix: [[2,6,8,5],[9,4,1,7],[3,8,4,6],[6,1,9,2]], hops: [[2,2],[1,3],[2,1],[1,2]] } },
          F: { prompt: 'Complete Stage 1 (4×4 Matrix trace) and Stage 2 (Boarding Checksum) to recover the 4-digit gate passcode.', acceptedAnswers: ['9280'], metadata: { type: 'python_debug', matrix: [[8,1,4,9],[3,6,2,5],[7,9,8,1],[2,5,3,4]], hops: [[3,1],[1,2],[2,3],[1,1]] } },
        },
      },
    },
    {
      code: 'OPEN-AUDI',
      title: 'Open Auditorium — Bus Bay Shuffle',
      description:
        'The tower controller needs five buses (A, B, C, D, E) parked in Bays 1 to 5 and cross-checked against the Flight Manifest before Flight VX1998 can be cleared.',
      locationClue: 'Open Auditorium pedestrian side near bus parking (stay out of vehicle lanes).',
      zoneName: 'Station 6 · The Control Tower (Open Auditorium)',
      qrToken: 'VX1998-OPENAUDI',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 6: TOWER CLEARANCE · recorded by the tower controller',
      storyShardQuote:
        '“VX1998 was cleared for departure with a special remark: ‘Seat 12 reserved. Passenger: INVESTIGATOR. Arrival pending.’ Hold the aircraft at the gate until the passenger boards.”',
      fragmentLettersByGroup: { A: 'L', B: 'R', C: 'E', D: 'T', E: 'S', F: 'T' },
      crypticClue:
        'Covered overhead yet named for the open air—where -... ..- ... . ... rest for the night, step toward the event ... - .- --. . .',
      destinationHints: {
        hint1: 'Bus parking opposite a white residence.',
        hint2: 'The Open Auditorium and the bus parking.',
      },
      orderIndex: 5,
      points: 100,
      puzzle: {
        title: 'Bus Bay Shuffle (2-Stage 5-Bus Dispatch)',
        prompt:
          'Stage 1: Deduce the unique order of buses A–E across Bays 1 to 5 using the four Dispatch Rules. Stage 2: Open the Manifest tab to compute the Clearance Code.',
        hints: [
          {
            hintNumber: 1,
            clue: 'In Stage 1, test the fixed-gap and parity clues first (e.g., "exactly two bays separate" means positions 1 & 4 or 2 & 5).',
            penaltyPoints: 10,
          },
          {
            hintNumber: 2,
            clue: 'In Stage 2, join the bus letters in Bays 1, 3, and 5 (3 letters) directly with the product of Bay 2 Load × Bay 4 Load (no spaces or hyphens).',
            penaltyPoints: 25,
          },
        ],
        groupVariants: {
          A: { prompt: 'Solve Stage 1 (5-Bay order) and Stage 2 (Manifest Clearance Code).', acceptedAnswers: ['ABC40'], metadata: { type: 'bus_logic', loads: { A: 4, B: 7, C: 3, D: 8, E: 5 }, clues: ['1. Exactly two bays separate Bus A and Bus D.', '2. Bus B is parked immediately to the right of Bus E.', '3. Bus C is in an odd-numbered bay and is not adjacent to Bus B.', '4. Bus E is in an even-numbered bay and is to the left of Bus D.'] } },
          B: { prompt: 'Solve Stage 1 (5-Bay order) and Stage 2 (Manifest Clearance Code).', acceptedAnswers: ['EDB54'], metadata: { type: 'bus_logic', loads: { A: 6, B: 3, C: 9, D: 4, E: 7 }, clues: ['1. Bus C is immediately to the right of Bus E.', '2. Exactly one bay sits between Bus B and Bus D.', '3. Bus A is in an even-numbered bay and is to the left of Bus B.', '4. Bus D is not in Bay 1 or Bay 5.'] } },
          C: { prompt: 'Solve Stage 1 (5-Bay order) and Stage 2 (Manifest Clearance Code).', acceptedAnswers: ['EAB24'], metadata: { type: 'bus_logic', loads: { A: 5, B: 8, C: 4, D: 6, E: 3 }, clues: ['1. Bus D is parked immediately to the left of Bus A.', '2. Exactly two bays separate Bus C and Bus E.', '3. Bus B is in an odd-numbered bay and is not in Bay 1.', '4. Bus E is to the left of Bus D.'] } },
          D: { prompt: 'Solve Stage 1 (5-Bay order) and Stage 2 (Manifest Clearance Code).', acceptedAnswers: ['CBD56'], metadata: { type: 'bus_logic', loads: { A: 7, B: 4, C: 6, D: 3, E: 8 }, clues: ['1. Bus E is parked immediately to the left of Bus B.', '2. Exactly two bays separate Bus C and Bus A.', '3. Bus D is in an odd-numbered bay and is to the right of Bus B.', '4. Bus E is in an even-numbered bay and is to the left of Bus A.'] } },
          E: { prompt: 'Solve Stage 1 (5-Bay order) and Stage 2 (Manifest Clearance Code).', acceptedAnswers: ['CAE63'], metadata: { type: 'bus_logic', loads: { A: 3, B: 9, C: 5, D: 7, E: 4 }, clues: ['1. Bus C is parked immediately to the left of Bus D.', '2. Exactly one bay sits between Bus A and Bus E.', '3. Bus B is in an even-numbered bay and is not adjacent to Bus C.', '4. Bus E is to the right of Bus B, is in an odd-numbered bay, and Bus C is to the left of Bus A.'] } },
          F: { prompt: 'Solve Stage 1 (5-Bay order) and Stage 2 (Manifest Clearance Code).', acceptedAnswers: ['DCE40'], metadata: { type: 'bus_logic', loads: { A: 8, B: 5, C: 7, D: 2, E: 6 }, clues: ['1. Bus A is immediately to the right of Bus D.', '2. Exactly two bays separate Bus A and Bus E.', '3. Bus C is in an odd-numbered bay and is to the left of Bus B.', '4. Bus B is in an even-numbered bay and is not adjacent to Bus A.'] } },
        },
      },
    },
  ];

  await Puzzle.deleteMany({});
  await Checkpoint.deleteMany({});

  const cpMap = new Map<string, typeof Checkpoint.prototype>();
  for (const s of stations) {
    const checkpoint = await Checkpoint.create({
      code: s.code,
      title: s.title,
      description: s.description,
      locationClue: s.locationClue,
      zoneName: s.zoneName,
      qrToken: s.qrToken,
      timeCapMinutes: s.timeCapMinutes,
      storyShardTitle: s.storyShardTitle,
      storyShardQuote: s.storyShardQuote,
      fragmentLettersByGroup: s.fragmentLettersByGroup,
      crypticClue: s.crypticClue,
      destinationHints: s.destinationHints,
      orderIndex: s.orderIndex,
      points: s.points,
      status: 'published',
      type: 'puzzle',
    });

    await Puzzle.create({
      checkpointId: checkpoint._id,
      title: s.puzzle.title,
      prompt: s.puzzle.prompt,
      puzzleType: 'text_input',
      acceptedAnswers: s.puzzle.groupVariants.A.acceptedAnswers,
      groupVariants: s.puzzle.groupVariants,
      hints: s.puzzle.hints,
      orderIndex: 0,
    });

    cpMap.set(s.code, checkpoint);
  }

  // Latin square routes from Section 4.1
  const latinSquare: Record<RouteGroup, string[]> = {
    A: ['CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK'],
    B: ['MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS'],
    C: ['AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH'],
    D: ['LAB-COMPLEX', 'OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT'],
    E: ['OPEN-AUDI', 'ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX'],
    F: ['ARCH-BLOCK', 'CANTEENS', 'MPH', 'AB-FRONT', 'LAB-COMPLEX', 'OPEN-AUDI'],
  };

  const pinHash = await Team.hashPin('1212');
  const demoTeams: { code: string; name: string; group: RouteGroup }[] = [
    { code: 'TEAM-ALPHA', name: 'Investigators Alpha (Group A)', group: 'A' },
    { code: 'GROUP-A', name: 'Flight VX1998 Group A', group: 'A' },
    { code: 'GROUP-B', name: 'Flight VX1998 Group B', group: 'B' },
    { code: 'GROUP-C', name: 'Flight VX1998 Group C', group: 'C' },
    { code: 'GROUP-D', name: 'Flight VX1998 Group D', group: 'D' },
    { code: 'GROUP-E', name: 'Flight VX1998 Group E', group: 'E' },
    { code: 'GROUP-F', name: 'Flight VX1998 Group F', group: 'F' },
  ];

  for (const t of demoTeams) {
    const team = await Team.findOneAndUpdate(
      { teamCode: t.code },
      {
        teamCode: t.code,
        teamName: t.name,
        pinHash,
        score: 0,
        status: 'active',
        routeGroup: t.group,
        finalTerminal: {
          keywordVerified: false,
          solved: false,
          solvedAt: null,
          pointsAwarded: 0,
          finishRank: null,
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    await TeamProgress.deleteMany({ teamId: team._id });

    const route = latinSquare[t.group];
    for (let idx = 0; idx < route.length; idx++) {
      const cp = cpMap.get(route[idx]);
      if (!cp) continue;
      await TeamProgress.create({
        teamId: team._id,
        checkpointId: cp._id,
        routeOrder: idx,
        status: idx === 0 ? 'unlocked' : 'locked',
        unlockedAt: idx === 0 ? new Date() : null,
        isStationCheckedIn: false,
        hintsUnlocked: [],
        penaltyPointsIncurred: 0,
        wrongAttemptsCount: 0,
        emergencyDecrypted: false,
        bonusQuizCompleted: false,
        bonusQuizPoints: 0,
        pointsAwarded: 0,
        attemptsCount: 0,
      });
    }

    console.log(`[VX1998 Seeder] ${t.code} (PIN: 1212, Group ${t.group}) -> ${route.join(' -> ')}`);
  }

  console.log('[VX1998 Seeder] Successfully seeded Flight VX1998 (6 stations, 36 variants, 6 Latin-square routes)!');
  await disconnectDatabase();
}

seedVX1998()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[VX1998 Seeder] Error:', err);
    process.exit(1);
  });
