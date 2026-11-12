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
  clue: string;
  penaltyPoints: number;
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
  orderIndex: number;
  points: number;
  type: CheckpointType;
  status: ProgressStatus;
  unlockedAt?: string | null;
  completedAt?: string | null;
}

export interface TeamProgressSummary {
  totalCheckpoints: number;
  completedCheckpoints: number;
  currentCheckpoint: {
    _id: string;
    code: string;
    title: string;
    orderIndex: number;
    points: number;
    type: CheckpointType;
    locationClue?: string;
  } | null;
}

export interface TeamCheckpointsResponse {
  summary: TeamProgressSummary;
  checkpoints: TeamCheckpointProgress[];
}
