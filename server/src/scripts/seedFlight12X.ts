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
      qrToken: 'CX-84K9M2',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 1: GROUND CREW LOG · recorded by the ground crew chief',
      storyShardQuote:
        '“04:40 hours. Ross walked the apron alone before dawn and signed the pre-flight sheet herself. Strange request: she asked us to repaint the number on Seat 12. ‘Not for me,’ she said. ‘For whoever sits there.’ We painted it.”',
      fragmentLettersByGroup: { A: 'B', B: 'C', C: 'T', D: 'F', E: 'P', F: 'A' },
      crypticClue:
        "THE NIGHTJAR FILES · THE TWELFTH SEAT · CHAPTER 1 · TO: KESTREL, EYES ONLY\n\nThe Bureau had given Inspector Anand six names and one rule: find every witness where they truly lived, never where their files said they worked. The first name belonged to Chief Bhaskar, who had run the ground crew on the morning Flight VX1998 refused to leave. His file listed an address in the district of Three Hands. When Anand arrived at dawn, she understood why nobody had ever found him there.\n\nThree Hands was less a place than a truce. Three rival crews lived shoulder to shoulder and trusted nobody. The Builders turned scrap and stubbornness into engines, and the sound of their hammering rolled down every lane. The Menders kept the only needles, bandages and bottles of medicine for miles, and their doorway smelled of antiseptic and old paper. The Players ran the open lots, where every quarrel was settled with a hoop, a net or a feather. Each crew claimed Chief Bhaskar had never set foot on its ground. Each crew was telling the truth.\n\n“He doesn’t belong to any of us,” a Builder told her, wiping his hands on his apron. “He belongs to the middle.”\n\nThe middle was a green square where the three territories touched. No crew owned it, and no crew dared to cross it with a weapon or a grudge. It was the only patch in Three Hands where a Builder, a Mender and a Player would stand within arm’s reach of each other, because it was the one place all three agreed to be watched.\n\nIt had a single keeper. He had no crew, no herd and no flock. He was the only member of his pride, and he had stood at his post for so long that the district had stopped seeing him. Nobody could remember seeing him eat, or sleep, or leave. Chief Bhaskar had chosen him as his witness, the Builder explained, because in all his years the keeper had never repeated a word he had heard.\n\nAnand walked to the middle and stopped where the three shadows overlapped. The keeper watched the lanes with an old, unblinking patience, as if he had been waiting for someone sharp enough to ask the right question. “Is this where he left it?” she asked the empty air. Nobody answered. Nobody ever did, and that was exactly why it was the safest place in the district.",
      destinationHints: {
        hint1: 'Finish the phrase: a ________ of one. Think of collective nouns and where three campus zones meet.',
        hint2: '',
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
            clue: 'Each 8-bit group is bit-reversed (right-to-left) before ASCII, and each decoded letter was shifted 3 steps forward in A–Z.',
            penaltyPoints: 50,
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
      qrToken: 'CX-39P7W4',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 2: RADIO CHECK · recorded by the radio operator',
      storyShardQuote:
        '“Last transmission from Ross, 06:12: ‘If I disappear, do not search for me. Search for the person who reads this message. Tell them I kept their seat warm.’ Then static.”',
      fragmentLettersByGroup: { A: 'H', B: 'I', C: 'W', D: 'L', E: 'I', F: 'S' },
      crypticClue:
        "THE NIGHTJAR FILES · THE TWELFTH SEAT · CHAPTER 2 · TO: KESTREL, EYES ONLY\n\nThe second name belonged to a radio operator, and the Bureau’s file on her was almost empty: no home, no family, only a call sign, WINGS, and a note in red ink. Check the house of daylight. Anand did not like notes in red ink. She liked them even less when she saw how many houses of daylight the district had.\n\nThe first she tried was a quiet building with walls of pure glass, where the people inside barely looked up from their work. The guard at the door shook his head before she finished the question. “Wrong house,” he said. “Ours has no wings.”\n\nThe second glass house made her stop. Its walls were made of daylight too, but the people moving behind them were in a hurry. On one side, young hopefuls queued, clutching folders, to be handed their futures and be hired by tomorrow. On another, a row of people were being paid, legally and with permission, to break into machines. On a third, little flyers were learning to rise from the ground with nobody aboard.\n\nAnd in the middle, beneath the roof, sat an aeroplane.\n\nIt was registered, fuelled and spotless, and it had not moved a single metre in years. It could not leave, because nobody had ever meant it to. Hundreds of people walked beneath its wings every day without once looking up, the way people walk past a monument they have seen too often to notice. Anand thought of the oldest rule in her trade: the safest place to hide something is where everyone can see it and nobody thinks to look.\n\n“Why would a radio operator hide beside an aeroplane that can never fly?” she asked a student who was passing with a coffee in each hand.\n\n“Because it’s the only place in the district where nothing is ever airborne and everything is still listening,” said the student, and kept walking.\n\nAnand looked at the wings for a long time. A plane that cannot take off is the perfect alibi, and it would make an even better radio room. Whoever called herself WINGS had chosen the one place in the whole district that kept one.",
      destinationHints: {
        hint1: 'Which campus glass building keeps a real aircraft inside it?',
        hint2: '',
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
            clue: 'Intercepted Morse transcript (played backwards, last letter first): {VARIANT_MORSE} — decode each International Morse letter, then reverse the word.',
            penaltyPoints: 50,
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
      qrToken: 'CX-62N5R8',
      timeCapMinutes: 7,
      storyShardTitle: 'SHARD 3: GALLEY REPORT · recorded by the catering steward',
      storyShardQuote:
        '“Seat 12’s breakfast tray came back untouched, with a note under the cup: SAVE MY SEAT. Nobody has touched the tray since. It is still warm, and I cannot explain why.”',
      fragmentLettersByGroup: { A: 'O', B: 'P', C: 'E', D: 'I', E: 'L', F: 'C' },
      crypticClue:
        "THE NIGHTJAR FILES · THE TWELFTH SEAT · CHAPTER 3 · TO: KESTREL, EYES ONLY\n\nMeeting places tell you more about a witness than any statement ever will, and the steward the old guard called the Peahen had only ever had one. The Bureau had spent a month looking for her in the usual places: offices, safe houses, the kind of address that appears on paper. None of them had ever held her.\n\nAnand asked around for three days. Every answer was the same. The Peahen changed her coat, her route and sometimes her name, but never her habits, and a person who never changes her habits is a person you can find with patience instead of luck.\n\nYou would never catch her at a desk. You caught her wherever the guards went to refuel, at the exact minute their shifts ended, in the place the district kept for its tired. She had served the passengers of Flight VX1998 their last breakfast, and she was the only one who remembered what Seat 12 had left behind.\n\nUnder every operation there is a soft underbelly, the Peahen used to say, and she had lived in it for years. It was the one place nobody thought to guard, because everybody went there to stop guarding. Spies, drivers, cleaners and officers all dropped their masks at the door of that room.\n\nRumour said she traded in secrets, but Anand never once saw her hand anything over. She traded in something smaller and far more dangerous: attention. Whoever sat near the Peahen talked, and whoever talked had no idea how much they had said.\n\nIn the end the answer was simple. Anand stopped asking where the steward was and asked where the whole district went to refuel. There were two doors, one roar of voices and a crowd that never thinned. She chose the nearer one, took a seat with her back to the wall, and waited for the Peahen to find her.",
      destinationHints: {
        hint1: 'Read the first letter of every paragraph. Also: what is a peahen called in Hindi?',
        hint2: '',
      },
      orderIndex: 2,
      points: 100,
      puzzle: {
        title: 'The Galley Receipt (Seat-Padded Mirror)',
        prompt:
          "The galley steward logged Seat 12's breakfast order using a mirror alphabet, numbered the letters, and padded every entry by Elena's seat number to keep it off the manifest. Recover the food item she ordered.",
        hints: [
          {
            hintNumber: 1,
            clue: 'Every receipt number has Seat 12 (12) added to it; the remaining 1–26 values map through a mirrored alphabet (A↔Z).',
            penaltyPoints: 50,
          },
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
      qrToken: 'CX-91T4J6',
      timeCapMinutes: 9,
      storyShardTitle: 'SHARD 4: BLUEPRINT ADDENDUM · recorded by the aircraft draughtsman',
      storyShardQuote:
        '“The drawings show a hatch beneath Seat 12 that exists in no manufacturer’s design. Someone added it in pencil, with a note: ‘Open only for the one who reaches the final key.’”',
      fragmentLettersByGroup: { A: 'P', B: 'H', C: 'L', D: 'G', E: 'O', F: 'E' },
      crypticClue:
        "THE NIGHTJAR FILES · THE TWELFTH SEAT · CHAPTER 4 · TO: KESTREL, EYES ONLY\n\nThe fourth name was a draughtsman, and the Bureau could not decide whether to call him a witness or a ghost. Nobody had ever seen him build a thing. Yet half the buildings in the district began on his desk, and the other half were waiting for him to finish.\n\nWhen Inspector Anand searched his drawers, she found only three kinds of paper: a plan, an elevation and a section. They described a house that did not exist yet. A note was clipped to the top in careful block capitals: EVERY CRIME BEGINS AS A DESIGN. SUBMIT BEFORE YOU COMMIT.\n\nHis address was not a street. It was a description. His studio, the neighbours said, stood shoulder to shoulder with the house of daylight that keeps a grounded aeroplane. Same walls, opposite temperament. Next door, people commanded machines. Here, people imagined rooms.\n\nShe found the quiet door beside the house with the grounded wings. Inside, a hundred pencils moved at once, and nobody looked up. On the wall was a single rule, written in the same block capitals as the note: DRAW IT, OR IT DOES NOT EXIST.\n\n“Which of you drew the last sheet?” she asked. A student pointed to a drawing board without lifting her eyes. “Nobody finishes anything on the first try here,” she said. “That one is the fourth version.”\n\nAnand stood very still. The man who drew the safe house before it existed had not hidden in a place that was built. He had hidden in a place that was imagined, and she was standing in it.",
      destinationHints: {
        hint1: 'Which campus department draws a plan, an elevation and a section?',
        hint2: '',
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
            clue: 'Empty cells stay 0; match Front column maxes and West row maxes to lock every built cell (1–3), then shift each built room’s letter forward by its height.',
            penaltyPoints: 50,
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
      qrToken: 'CX-57V3H9',
      timeCapMinutes: 9,
      storyShardTitle: 'SHARD 5: JET-BRIDGE COUNT · recorded by the boarding attendant',
      storyShardQuote:
        '“I counted eleven passengers through the bridge. The scanner logged twelve. The twelfth boarding pass was scanned twice: once at 05:58 by Ross, and once at a time that has not happened yet.”',
      fragmentLettersByGroup: { A: 'A', B: 'E', C: 'V', D: 'H', E: 'T', F: 'N' },
      crypticClue:
        "THE NIGHTJAR FILES · THE TWELFTH SEAT · CHAPTER 5 · TO: KESTREL, EYES ONLY\n\nThe fifth witness was the boarding attendant, the man who had counted the passengers through the jet bridge. Everyone agreed on his name. Nobody agreed on where he sat. “Find the line,” said the one note he had left. “Don’t cross it.”\n\nIn the old scholars’ quarter there was a line the elders told every newcomer never to cross. It was red, round and hollow, and wide enough to seat a crowd. On warm afternoons the young did exactly that. They sat on it, talked on it, and argued about the exams that waited just behind them, at the front door of the quarter’s greatest school.\n\n“A pipeline,” Anand muttered, “in a place of learning.” It was the only pipeline in the district that carried nobody’s oil. Whoever had called it the red line had not been joking about the colour. They had been joking about everything else.\n\nBeyond the line ran a border that nobody had ever named, because naming it would mean admitting it was there. You smelled it long before you saw it: a thin river that carried everything the quarter wished to forget. Lectures happened on one side. On the other, everyone pretended the river had never existed.\n\nThe attendant had chosen his seat with the care of a man who counts for a living. He sat on the line with his back to the river and his face to the great door, because from there he could count every person who entered the school without ever being counted himself.\n\nAnand found the spot by following the wear on the paint. She stopped three paces short of the water, because every rookie in the Bureau was taught the same thing about the quarter’s border. Do not lean over it. The river bites.",
      destinationHints: {
        hint1: 'Red, round, hollow and students sit on it. Where on campus?',
        hint2: '',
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
            clue: 'Wrap around Row 4→1 and Col 4→1 during the 4 hops, record only the 4 landed digits, then take the ones digit of (d[i] × i + d[4]).',
            penaltyPoints: 50,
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
      qrToken: 'CX-28Q6D3',
      timeCapMinutes: 8,
      storyShardTitle: 'SHARD 6: TOWER CLEARANCE · recorded by the tower controller',
      storyShardQuote:
        '“VX1998 was cleared for departure with a special remark: ‘Seat 12 reserved. Passenger: INVESTIGATOR. Arrival pending.’ Hold the aircraft at the gate until the passenger boards.”',
      fragmentLettersByGroup: { A: 'L', B: 'R', C: 'E', D: 'T', E: 'S', F: 'T' },
      crypticClue:
        "THE NIGHTJAR FILES · THE TWELFTH SEAT · CHAPTER 6 · TO: KESTREL, EYES ONLY\n\nThe sixth name was a tower controller, and he had left only one instruction. “Meet me at the White House.”\n\nInspector Anand spent a whole morning on the telephone to Washington before she realised her mistake. The controller had never been to America. He had never needed to be. There was another White House, much closer, and it had a very important tenant.\n\nIt stood nowhere near an ocean. Its driveway was not a driveway at all. A whole fleet of buses slept there, nose to tail, all facing the same way, as if they had been told to wait for something that never came. Anand walked along the line of sleeping engines and tried to guess which of them had carried the passengers of Flight VX1998 to the gate.\n\nAcross from the white house’s front door, the district kept its biggest stage. It had no ceiling, no walls and no curtains, only rows of seats open to the sky, built for the crowds that gathered on the big nights of the year and sat beneath the stars as if the whole district were a single audience.\n\nThe controller had chosen it with care. A meeting among a thousand strangers is a meeting nobody notices, and the best seat for watching nobody watch you is a seat in the stalls, facing a white house, with the buses at your back.\n\nAnand took a seat. She faced the white house, folded her hands and did what the controller’s note had told her to do. She waited for the buses to stop breathing.",
      destinationHints: {
        hint1: 'Not that White House: a white residence and bus park opposite a stage with no roof.',
        hint2: '',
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
            clue: 'Anchor the fixed-gap and parity rules first to lock Bays 1–5, then pair the bus letters in Bays 1, 3, 5 with (Bay 2 Load × Bay 4 Load).',
            penaltyPoints: 50,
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
