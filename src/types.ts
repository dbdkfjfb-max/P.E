export type SportType = 'basketball' | 'soccer' | 'volleyball' | 'handball' | 'quiz';

export interface Position {
  x: number; // 0 to 100 (% of court width)
  y: number; // 0 to 100 (% of court height)
}

export type PlayerRole = 'offense' | 'defense' | 'ball';

export interface TacticalNode {
  id: string;
  label: string; // e.g. "P1 (PG)", "D1", "Ball"
  role: PlayerRole;
  initialPos: Position;
  targetPos: Position;
  actionType: 'move' | 'pass' | 'screen' | 'shoot' | 'defend';
  delayMs?: number;
}

export interface RouteStep {
  playerId: string;
  from: Position;
  to: Position;
  action: 'move' | 'dribble' | 'pass' | 'screen' | 'shoot' | 'block';
  passToPlayerId?: string;
  durationSec: number;
}

export interface DefenderPreset {
  id: string;
  name: string;
  description: string;
  positions: { [key: string]: Position };
  reactionType: 'man-to-man' | 'zone' | 'help-defense' | 'press';
}

export interface EducationalConcept {
  title: string;
  category: string; // e.g. "공간 활용", "협동 전술", "타이밍"
  description: string;
  keyTakeaway: string;
  peCurriculumRef: string; // e.g. "중학교/고등학교 체육 - 경쟁 영역"
}

export interface Scenario {
  id: string;
  sport: SportType;
  title: string;
  subTitle: string;
  description: string;
  difficulty: '하' | '중' | '상';
  courtType: 'basketball-half' | 'soccer-half' | 'volleyball-half' | 'handball-half';
  initialOffense: { id: string; name: string; pos: Position; roleName: string }[];
  initialDefense: { id: string; name: string; pos: Position; roleName: string }[];
  defenderPresets: DefenderPreset[];
  recommendedSteps: RouteStep[];
  successConditions: {
    maxDefensivePressure?: number;
    requiredPassCount?: number;
    targetZone?: { xMin: number; xMax: number; yMin: number; yMax: number };
  };
  educationalConcept: EducationalConcept;
  hint: string;
}

export interface SimulationResult {
  success: boolean;
  score: number; // 0-100
  title: string;
  summary: string;
  detailedAnalysis: string[];
  keyConceptLearned: EducationalConcept;
  improvements: string[];
}

export interface StudentProgress {
  nickname: string;
  completedScenarioIds: string[];
  tacticsTriedCount: number;
  successfulSimulationsCount: number;
  earnedBadges: string[];
  savedTactics: SavedTactic[];
}

export interface SavedTactic {
  id: string;
  scenarioId: string;
  title: string;
  createdAt: string;
  offenseRoutes: { playerId: string; path: Position[]; action: string }[];
  defensePresetId: string;
  lastSuccessRate: number;
}

export interface ShareDataPayload {
  version: string;
  scenarioId: string;
  scenarioTitle: string;
  sport: SportType;
  tacticName: string;
  offenseRoutes: { playerId: string; path: Position[]; action: string }[];
  createdDate: string;
}

export interface QuizQuestion {
  id: string;
  sport: SportType;
  question: string;
  diagramConcept?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  curriculumTopic: string;
}
