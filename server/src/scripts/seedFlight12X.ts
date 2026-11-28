import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../../server/.env') });

import { connectDatabase, disconnectDatabase } from '../database/index.js';
import { Team } from '../models/team.model.js';
import { Checkpoint } from '../models/checkpoint.model.js';
import { Puzzle } from '../models/puzzle.model.js';
import { TeamProgress } from '../models/teamProgress.model.js';

async function seedFlight12X(): Promise<void> {
  console.log('[Flight 12X Seeder] Connecting to database...');
  await connectDatabase();

  console.log('[Flight 12X Seeder] Seeding 6 Anti-AI Flight 12X puzzles + Safety Card Finale...');

  const pinHash = await Team.hashPin('1212');
  const team = await Team.findOneAndUpdate(
    { teamCode: 'TEAM-ALPHA' },
    {
      teamCode: 'TEAM-ALPHA',
      teamName: 'Flight 12X Investigators',
      pinHash,
      score: 0,
      status: 'active',
    },
    { upsert: true, returnDocument: 'after' }
  );
  console.log(`[Flight 12X Seeder] Team ready: ${team.teamCode} (PIN: 1212)`);

  // 7-station route (6 item clues + finale) mapped for 1h 45m:
  // Start & Finale in AB1 Auditorium 2; Zones 1-4 across campus.
  const stationsData = [
    {
      code: 'AUD2-START-TAG',
      title: 'AB1 Auditorium 2 — Item #1: The Luggage Tag',
      description:
        'Seat 12 was still warm, and a torn leather luggage tag was tucked under the armrest.',
      locationClue: 'AB1 Auditorium 2 (Boarding Gate 12) — Scan the Gate 12 Boarding Pass to begin.',
      zoneName: 'AB1 Auditorium 2 (Start)',
      qrToken: 'BOARDING-PASS-AUD2-START',
      nameShardLetters: 'SI',
      orderIndex: 0,
      points: 100,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Luggage Tag ROT-12 Compass Cipher',
        prompt:
          'Inspect the luggage tag rendered below. Flight 12X drifted 12 degrees — rotate the inner compass dial to reverse the shift and decode the missing cabin item.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['BLANKET'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Set Dial Shift to 12 (or 14 depending on direction) until N X M Z W Q F forms an English word.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'ZONE-1-PEN',
      title: 'Campus Zone 1 — Item #2: The Pen',
      description:
        'The passenger who signed off on the manifest rewrite dropped his silver pen near the terminal.',
      locationClue: 'Campus Zone 1 — Locate the Zone 1 Boarding Pass poster to unlock the manifest debugger.',
      zoneName: 'Campus Zone 1 (Manifest Terminal)',
      qrToken: 'BOARDING-PASS-ZONE-1',
      nameShardLetters: 'DD',
      orderIndex: 1,
      points: 150,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Debug the Flight Manifest Script (The Pen)',
        prompt:
          'A passenger used this script to hide Seat 12 from the headcount. Click the buggy line in the interactive debugger and apply the right patch.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['QUILL12'],
        hints: [
          {
            hintNumber: 1,
            clue: 'In Python, range(1, 12) stops at 11! Fix line 4 so Seat 12 is included.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'ZONE-2-PHOTO',
      title: 'Campus Zone 2 — Item #3: The Photograph',
      description:
        'A dark, underexposed cabin photograph captured during the 4:12 a.m. blackout.',
      locationClue: 'Campus Zone 2 — Scan the Zone 2 Boarding Pass to open the forensic image lab.',
      zoneName: 'Campus Zone 2 (Darkroom / Cabin)',
      qrToken: 'BOARDING-PASS-ZONE-2',
      nameShardLetters: 'HA',
      orderIndex: 2,
      points: 150,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Forensic Blackout Photograph Enhancer',
        prompt:
          'Nothing is visible in the raw 4:12 a.m. photograph. Adjust the Exposure and Contrast sliders to recover the hidden reflection.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['FLASH412'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Drag Exposure above 500% and Contrast above 300% to reveal the hidden text.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'ZONE-3-RING',
      title: 'Campus Zone 3 — Item #4: The Ring',
      description:
        'A passenger’s signet ring was slipped into a seat pocket under cover of passing a blanket.',
      locationClue: 'Campus Zone 3 — Scan the Zone 3 Boarding Pass to inspect the 12-seat cabin map.',
      zoneName: 'Campus Zone 3 (Passenger Cabin)',
      qrToken: 'BOARDING-PASS-ZONE-3',
      nameShardLetters: 'RT',
      orderIndex: 3,
      points: 150,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Cabin Logic & 8-Bit Binary Ring Matrix',
        prompt:
          'Find the right seat on the 12-Seat Cabin Map to power on the 8-bit LED binary bank, then decode the 4 ASCII characters.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['BAND'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Middle seat of Row 3 is Seat 8. Sum the lit green bit weights (A=65, B=66...).',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'ZONE-4-COIN',
      title: 'Campus Zone 4 — Item #5: The Coin',
      description:
        'At 4:12 a.m., every light in the cabin went out for 12 seconds. The cargo electrical bus tripped.',
      locationClue: 'Campus Zone 4 — Scan the Zone 4 Boarding Pass to access the breaker panel.',
      zoneName: 'Campus Zone 4 (Cargo Hold)',
      qrToken: 'BOARDING-PASS-ZONE-4',
      nameShardLetters: 'HR',
      orderIndex: 4,
      points: 150,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: '4:12 AM Blackout Circuit Breakers',
        prompt:
          'Follow the Flight 12X wiring rules and balance the bus voltage to exactly 120V to pop open the coin locker.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['MINT12'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Keep C (40V) ON, then add A (50V) + B (30V) = 120V with D and E OFF.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'AUD2-KEY-MORSE',
      title: 'AB1 Auditorium 2 — Item #6: The Key',
      description:
        'Return to AB1 Auditorium 2. An audio-only emergency beacon is broadcasting on 121.5 MHz.',
      locationClue: 'AB1 Auditorium 2 — Scan the Return Gate Boarding Pass inside the auditorium.',
      zoneName: 'AB1 Auditorium 2 (Return)',
      qrToken: 'BOARDING-PASS-AUD2-RETURN',
      nameShardLetters: 'AO',
      orderIndex: 5,
      points: 150,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Emergency Cockpit Radio Morse Audio',
        prompt:
          'Listen closely to the audio-only Morse transmission (4 letters). Use the Morse Guide if needed and enter the decoded keyword.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['LOCK'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Switch speed to Slow (0.7x) and match each letter’s dits and dahs in the Morse Guide.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'AUD2-FINAL-REVEAL',
      title: 'AB1 Auditorium 2 — Final Proof: The Safety Card',
      description:
        'You have all 12 letters (SI + DD + HA + RT + HR + AO). Inspect the Safety Card nobody ever reads.',
      locationClue: 'AB1 Auditorium 2 — Final Stage Reveal.',
      zoneName: 'AB1 Auditorium 2 (Finale)',
      qrToken: 'BOARDING-PASS-FINALE',
      nameShardLetters: '',
      orderIndex: 6,
      points: 250,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Identify the 12th Passenger (Safety Card)',
        prompt:
          'Open the Flight 12X Safety Card, zoom in on the tiny micro-print at the bottom corner, and name the 12th Passenger before touchdown.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['SIDDHARTH RAO', 'SIDDHARTHRAO'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Click "Inspect Safety Card" and set Zoom to 3.5x to read the designer credit line.',
            penaltyPoints: 15,
          },
        ],
      },
    },
  ];

  // Clean previous checkpoints/puzzles so route matches the 7-step 1h 45m flow
  await Puzzle.deleteMany({});
  await Checkpoint.deleteMany({});
  await TeamProgress.deleteMany({ teamId: team._id });

  for (let i = 0; i < stationsData.length; i++) {
    const s = stationsData[i];
    const checkpoint = await Checkpoint.create({
      code: s.code,
      title: s.title,
      description: s.description,
      locationClue: s.locationClue,
      zoneName: s.zoneName,
      qrToken: s.qrToken,
      nameShardLetters: s.nameShardLetters,
      orderIndex: s.orderIndex,
      points: s.points,
      status: s.status,
      type: s.type,
    });

    await Puzzle.create({
      checkpointId: checkpoint._id,
      title: s.puzzle.title,
      prompt: s.puzzle.prompt,
      puzzleType: s.puzzle.puzzleType,
      acceptedAnswers: s.puzzle.acceptedAnswers,
      hints: s.puzzle.hints,
      orderIndex: 0,
    });

    await TeamProgress.create({
      teamId: team._id,
      checkpointId: checkpoint._id,
      status: i === 0 ? 'unlocked' : 'locked',
      unlockedAt: i === 0 ? new Date() : null,
      isStationCheckedIn: false,
      hintsUnlocked: [],
      penaltyPointsIncurred: 0,
      pointsAwarded: 0,
      attemptsCount: 0,
    });

    console.log(`[Flight 12X Seeder] Station ${i + 1}/7 ready: [${checkpoint.code}] ${checkpoint.title}`);
  }

  console.log('[Flight 12X Seeder] All 7 Flight 12X stations seeded! Team: TEAM-ALPHA / PIN: 1212');
  await disconnectDatabase();
}

seedFlight12X()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[Flight 12X Seeder] Error:', err);
    process.exit(1);
  });
