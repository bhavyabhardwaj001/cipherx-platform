export type CheckpointStatus = 'draft' | 'published' | 'archived';
export type CheckpointType = 'puzzle' | 'physical_task';
export type PuzzleType = 'text_input' | 'multiple_choice' | 'volunteer_verified';
export type ProgressStatus = 'locked' | 'unlocked' | 'completed' | 'skipped';

export interface Checkpoint {
  _id: string;
  code: string;
  title: string;
  description: string;
  locationClue?: string;
  zoneName?: string;
  qrToken?: string;
  nameShardLetters?: string;
  timeCapMinutes?: number;
  storyShardTitle?: string;
  storyShardQuote?: string;
  crypticClue?: string;
  destinationHints?: { hint1: string; hint2: string };
  orderIndex: number;
  points: number;
  status: CheckpointStatus;
  type: CheckpointType;
  puzzleCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PuzzleHint {
  hintNumber: number;
  clue?: string;
  penaltyPoints: number;
  isUnlocked?: boolean;
}

export interface PuzzleVariantMetadata {
  type?: string;
  binary?: string;
  shift?: number;
  morse?: string;
  receipt?: string;
  s1?: string;
  s2?: string;
  s3?: string;
  occ?: number[][];
  frontMax?: number[];
  westMax?: number[];
  letters?: string[][];
  matrix?: number[][];
  hops?: [number, number][];
  loads?: Record<string, number>;
  gates?: number[];
  clues?: string[];
  [key: string]: unknown;
}

export interface Puzzle {
  _id: string;
  checkpointId: string;
  title: string;
  prompt: string;
  puzzleType: PuzzleType;
  options?: string[];
  variantMetadata?: PuzzleVariantMetadata | null;
  hints: PuzzleHint[];
  orderIndex: number;
  acceptedAnswers?: string[]; // Only available in admin context
  createdAt: string;
}

export interface TeamCheckpointProgress {
  _id: string;
  code: string;
  title: string;
  description?: string;
  locationClue?: string;
  zoneName?: string;
  nameShardLetters?: string;
  storyShardTitle?: string;
  storyShardQuote?: string;
  timeCapMinutes?: number;
  crypticClue?: string;
  orderIndex: number;
  points: number;
  type: CheckpointType;
  status: ProgressStatus;
  isStationCheckedIn?: boolean;
  checkedInAt?: string | null;
  emergencyDecrypted?: boolean;
  bonusQuizCompleted?: boolean;
  pointsAwarded?: number;
  penaltyPointsIncurred?: number;
  unlockedAt?: string | null;
  completedAt?: string | null;
}

export interface UnlockedShard {
  stationOrder: number;
  stationNumber: number;
  letters: string;
  title?: string;
  quote?: string;
}

export interface FinalTerminalSummary {
  isUnlocked: boolean;
  finalCheckedIn?: boolean;
  hint1Unlocked?: boolean;
  hint2Unlocked?: boolean;
  hint1Clue?: string;
  hint2Clue?: string;
  keywordVerified: boolean;
  stage2Verified?: boolean;
  stage2Key?: string;
  solved: boolean;
  pointsAwarded: number;
  finishRank: number | null;
  ciphertext: string;
  emailTwistPrompt: string;
}

export interface TeamProgressSummary {
  routeGroup?: string | null;
  eventEndsAt?: string;
  totalCheckpoints: number;
  completedCheckpoints: number;
  score: number;
  unlockedNameShards?: UnlockedShard[];
  finalTerminal?: FinalTerminalSummary;
  currentCheckpoint: {
    _id: string;
    code: string;
    title: string;
    description?: string;
    zoneName?: string;
    nameShardLetters?: string;
    timeCapMinutes?: number;
    crypticClue?: string;
    destinationHints?: { hint1: string; hint2: string };
    destinationHintAvailable?: boolean;
    destinationHintUnlocked?: boolean;
    destinationHintClue?: string;
    destinationHintPenalty?: number;
    orderIndex: number;
    points: number;
    type: CheckpointType;
    locationClue?: string;
    isStationCheckedIn?: boolean;
    checkedInAt?: string | null;
    unlockedAt?: string | null;
    penaltyPointsIncurred?: number;
    wrongAttemptsCount?: number;
    hintsUnlocked?: number[];
  } | null;
}

export interface TeamCheckpointsResponse {
  summary: TeamProgressSummary;
  checkpoints: TeamCheckpointProgress[];
}

export interface SubmitAnswerResponse {
  success: boolean;
  data?: {
    correct: boolean;
    message: string;
    pointsAwarded: number;
    speedBonus?: number;
    triggerBonusQuiz?: boolean;
    rewardShard?: {
      stationNumber: number;
      title: string;
      quote: string;
      letter: string;
    };
    isEventComplete: boolean;
    nextCheckpoint: {
      _id: string;
      code: string;
      title: string;
      orderIndex: number;
      locationClue?: string;
      points: number;
      type: CheckpointType;
    } | null;
  };
  error?: {
    code: string;
    message: string;
  };
}

export interface UnlockHintResponse {
  success: boolean;
  data?: {
    hintNumber: number;
    clue: string;
    penaltyPoints: number;
    alreadyUnlocked: boolean;
    totalPenalty?: number;
  };
  error?: {
    code: string;
    message: string;
  };
}

export interface CheckinResponse {
  success: boolean;
  data?: {
    verified: boolean;
    checkpointId: string;
    code: string;
    title: string;
    zoneName: string;
    message: string;
  };
  error?: {
    code: string;
    message: string;
  };
}
