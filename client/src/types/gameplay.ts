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

export interface Puzzle {
  _id: string;
  checkpointId: string;
  title: string;
  prompt: string;
  puzzleType: PuzzleType;
  options?: string[];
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
  orderIndex: number;
  points: number;
  type: CheckpointType;
  status: ProgressStatus;
  isStationCheckedIn?: boolean;
  pointsAwarded?: number;
  penaltyPointsIncurred?: number;
  unlockedAt?: string | null;
  completedAt?: string | null;
}

export interface TeamProgressSummary {
  totalCheckpoints: number;
  completedCheckpoints: number;
  score: number;
  unlockedNameShards?: { stationOrder: number; letters: string }[];
  currentCheckpoint: {
    _id: string;
    code: string;
    title: string;
    zoneName?: string;
    nameShardLetters?: string;
    orderIndex: number;
    points: number;
    type: CheckpointType;
    locationClue?: string;
    isStationCheckedIn?: boolean;
    penaltyPointsIncurred?: number;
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
