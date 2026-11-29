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

  console.log('[Flight 12X Seeder] Seeding 4 Campus Locations + Finale with 4-Route Distribution...');

  // 1. Define the 4 physical campus zones + 1 shared Finale
  const stationsData = [
    {
      code: 'GARDEN',
      title: 'Garden — Cabin Blackout Photograph',
      description:
        'A dark, underexposed cabin photograph captured during the 4:12 a.m. blackout.',
      locationClue: 'Proceed to the Campus Garden. Locate the Boarding Pass QR to open the forensic darkroom.',
      zoneName: 'Garden (Cabin Zone)',
      qrToken: 'BOARDING-PASS-GARDEN',
      nameShardLetters: 'SID',
      orderIndex: 0,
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
      code: 'MPH',
      title: 'MPH — 4:12 AM Blackout Breakers',
      description:
        'At 4:12 a.m., every light in the cabin went out for 12 seconds. The cargo electrical bus tripped.',
      locationClue: 'Proceed to the MPH (Multi-Purpose Hall). Scan the Zone QR to access the breaker panel.',
      zoneName: 'MPH (Cargo Hold)',
      qrToken: 'BOARDING-PASS-MPH',
      nameShardLetters: 'DHA',
      orderIndex: 1,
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
      code: 'PARKING',
      title: 'Parking — Flight Manifest Script',
      description:
        'The passenger who signed off on the manifest rewrite dropped his silver pen near the terminal.',
      locationClue: 'Proceed to the Campus Parking Zone. Scan the Zone QR to open the manifest debugger.',
      zoneName: 'Parking (Avionics Bay)',
      qrToken: 'BOARDING-PASS-PARKING',
      nameShardLetters: 'RTH',
      orderIndex: 2,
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
      code: 'AUDI',
      title: 'Auditorium — Luggage Tag & Radio',
      description:
        'Seat 12 was still warm, and a torn leather luggage tag was tucked under the armrest.',
      locationClue: 'Proceed to the Auditorium Zone. Scan the Zone QR to access the compass cipher.',
      zoneName: 'Auditorium (Gate 12)',
      qrToken: 'BOARDING-PASS-AUDI',
      nameShardLetters: 'RAO',
      orderIndex: 3,
      points: 150,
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
            clue: 'Set Dial Shift to 12 until N X M Z W Q F forms an English word.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'FINALE-AUDI',
      title: 'AB1 Auditorium 2 — The Safety Card Reveal',
      description:
        'You have cleared all 4 campus zones and recovered all 12 letters (SID, DHA, RTH, RAO). Inspect the Safety Card nobody ever reads.',
      locationClue: 'Return to AB1 Auditorium 2 for the Final Reveal.',
      zoneName: 'AB1 Auditorium 2 (Finale)',
      qrToken: 'BOARDING-PASS-FINALE',
      nameShardLetters: '',
      orderIndex: 4,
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
            clue: 'Click "Inspect Safety Card" and zoom in to read the designer credit line.',
            penaltyPoints: 15,
          },
        ],
      },
    },
  ];

  await Puzzle.deleteMany({});
  await Checkpoint.deleteMany({});

  const cpMap = new Map<string, typeof Checkpoint.prototype>();
  for (const s of stationsData) {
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

    cpMap.set(s.code, checkpoint);
  }

  // 2. Seed 4 Staggered Team Groups (plus TEAM-ALPHA on Route A)
  const pinHash = await Team.hashPin('1212');
  const teamRoutes: { code: string; name: string; route: string[] }[] = [
    { code: 'TEAM-ALPHA', name: 'Flight 12X (Group A)', route: ['GARDEN', 'MPH', 'AUDI', 'PARKING', 'FINALE-AUDI'] },
    { code: 'TEAM-A', name: 'Route A Squad', route: ['GARDEN', 'MPH', 'AUDI', 'PARKING', 'FINALE-AUDI'] },
    { code: 'TEAM-B', name: 'Route B Squad', route: ['MPH', 'PARKING', 'GARDEN', 'AUDI', 'FINALE-AUDI'] },
    { code: 'TEAM-C', name: 'Route C Squad', route: ['PARKING', 'AUDI', 'MPH', 'GARDEN', 'FINALE-AUDI'] },
    { code: 'TEAM-D', name: 'Route D Squad', route: ['AUDI', 'GARDEN', 'PARKING', 'MPH', 'FINALE-AUDI'] },
  ];

  for (const tr of teamRoutes) {
    const team = await Team.findOneAndUpdate(
      { teamCode: tr.code },
      {
        teamCode: tr.code,
        teamName: tr.name,
        pinHash,
        score: 0,
        status: 'active',
      },
      { upsert: true, returnDocument: 'after' }
    );

    await TeamProgress.deleteMany({ teamId: team._id });

    for (let idx = 0; idx < tr.route.length; idx++) {
      const cp = cpMap.get(tr.route[idx]);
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
        pointsAwarded: 0,
        attemptsCount: 0,
      });
    }
    console.log(`[Flight 12X Seeder] Team ${tr.code} (PIN: 1212) -> ${tr.route.join(' -> ')}`);
  }

  console.log('[Flight 12X Seeder] Done! All 4 staggered routes + Finale seeded.');
  await disconnectDatabase();
}

seedFlight12X()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[Flight 12X Seeder] Error:', err);
    process.exit(1);
  });
