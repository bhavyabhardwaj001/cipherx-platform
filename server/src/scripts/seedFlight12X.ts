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

  console.log('[Flight 12X Seeder] Seeding Flight 12X checkpoints and puzzles...');

  // 1. Create or update sample team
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
    { upsert: true, new: true }
  );
  console.log(`[Flight 12X Seeder] Team verified: ${team.teamCode} (${team.teamName}) PIN: 1212`);

  // 2. Define Flight 12X stations
  const stationsData = [
    {
      code: 'ZONE-A-GALLEY',
      title: 'Zone A — Forward Galley & Overhead Bin',
      description:
        'Inspect the forward galley where the quiet passenger passed a blanket and reached into the overhead bin.',
      locationClue: 'Look behind the beverage cart or overhead locker in Row 12.',
      zoneName: 'Zone A (Forward Galley)',
      qrToken: 'BOARDING-PASS-ZONE-A',
      nameShardLetters: 'SID',
      orderIndex: 0,
      points: 100,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Luggage Tag ROT-12 Compass Dial Cipher',
        prompt:
          'A leather luggage tag left behind reads: "WMEELCBM". Align the outer compass dial 12 positions counter-clockwise to reverse the storm drift and reveal the missing item.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['KEY', 'THE KEY', 'BRASS KEY'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Use the interactive compass wheel below. Shift each letter backwards by 12.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'ZONE-B-AVIONICS',
      title: 'Zone B — Avionics Radio Bay',
      description:
        'A faint repeating audio frequency is looping through the auxiliary cockpit radio receiver.',
      locationClue: 'Avionics bulkhead access panel near the forward electronics rack.',
      zoneName: 'Zone B (Avionics Bay)',
      qrToken: 'BOARDING-PASS-ZONE-B',
      nameShardLetters: 'DHA',
      orderIndex: 1,
      points: 150,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Emergency Cockpit Radio Morse Audio Transmission',
        prompt:
          'Tune in to the emergency frequency. Listen to the audible dots and dashes transmitted across the cabin frequency to uncover what was taken from passenger 4.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['PHOTOGRAPH', 'PHOTO', 'PICTURE'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Press "Play Transmission" in the Morse Audio gadget below to hear the audio.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'ZONE-C-CARGO',
      title: 'Zone C — Lower Cargo Hold',
      description:
        'At 4:12 a.m., every light went out for exactly 12 seconds. The secondary electrical distribution panel was tripped.',
      locationClue: 'Low on the wall near the lower cargo bay hatch inspection door.',
      zoneName: 'Zone C (Cargo Hold)',
      qrToken: 'BOARDING-PASS-ZONE-C',
      nameShardLetters: 'RTH',
      orderIndex: 2,
      points: 150,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: '12-Second Blackout Circuit Breakers',
        prompt:
          'Toggle the electrical circuit breakers to balance the bus voltage to exactly 120V to illuminate the cargo hold and recover the lost artifact.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['COIN', 'GOLD COIN', 'SILVER COIN'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Toggle the circuit breaker switches until the total voltage hits 120V.',
            penaltyPoints: 10,
          },
        ],
      },
    },
    {
      code: 'GATE-12-AUDI',
      title: 'Gate 12 — Final Passenger Dossier',
      description:
        'Assemble all the recovered letters from the 12-letter name. Identify the architect who designed the plane and made himself invisible in plain sight.',
      locationClue: 'Main Auditorium (Gate 12 Arrival Gate).',
      zoneName: 'Gate 12 (Auditorium)',
      qrToken: 'BOARDING-PASS-GATE-12',
      nameShardLetters: 'RAO',
      orderIndex: 3,
      points: 200,
      status: 'published' as const,
      type: 'puzzle' as const,
      puzzle: {
        title: 'Identify the 12th Passenger',
        prompt:
          'Combine the recovered letter shards (SID + DHA + RTH + RAO) to name the missing designer before the plane touches down.',
        puzzleType: 'text_input' as const,
        acceptedAnswers: ['SIDDHARTH RAO', 'SIDDHARTHRAO', 'SIDDHARTH'],
        hints: [
          {
            hintNumber: 1,
            clue: 'Check the safety card credit line or combine all four 3-letter shards.',
            penaltyPoints: 15,
          },
        ],
      },
    },
  ];

  // 3. Clear old team progress for clean testing state
  await TeamProgress.deleteMany({ teamId: team._id });

  for (let i = 0; i < stationsData.length; i++) {
    const s = stationsData[i];
    const checkpoint = await Checkpoint.findOneAndUpdate(
      { code: s.code },
      {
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
      },
      { upsert: true, new: true }
    );

    // Upsert puzzle
    await Puzzle.findOneAndUpdate(
      { checkpointId: checkpoint._id },
      {
        checkpointId: checkpoint._id,
        title: s.puzzle.title,
        prompt: s.puzzle.prompt,
        puzzleType: s.puzzle.puzzleType,
        acceptedAnswers: s.puzzle.acceptedAnswers,
        hints: s.puzzle.hints,
        orderIndex: 0,
      },
      { upsert: true, new: true }
    );

    // Initialize team progress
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

    console.log(`[Flight 12X Seeder] Station ${i + 1} ready: [${checkpoint.code}] ${checkpoint.title}`);
  }

  console.log('[Flight 12X Seeder] Successfully seeded all 4 Flight 12X stations and puzzles!');
  console.log('----------------------------------------------------');
  console.log('Login credentials for testing:');
  console.log('  URL:      http://localhost:5173/team/login');
  console.log('  Team ID:  TEAM-ALPHA');
  console.log('  PIN:      1212');
  console.log('----------------------------------------------------');

  await disconnectDatabase();
}

seedFlight12X()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[Flight 12X Seeder] Error:', err);
    process.exit(1);
  });
