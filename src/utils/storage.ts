import { StudentProgress, SavedTactic, ShareDataPayload, SportType } from '../types';

const STORAGE_KEY = 'pe_sports_strategy_progress_v1';

const DEFAULT_PROGRESS: StudentProgress = {
  nickname: '체육전술가',
  completedScenarioIds: [],
  tacticsTriedCount: 0,
  successfulSimulationsCount: 0,
  earnedBadges: ['첫걸음_체육인'],
  savedTactics: [],
};

export const BADGE_DEFINITIONS: { [key: string]: { title: string; desc: string; icon: string } } = {
  '첫걸음_체육인': { title: '첫걸음 체육인', desc: '전략 시뮬레이터를 처음 시작했습니다.', icon: '👟' },
  '공간창출_마스터': { title: '공간창출 마스터', desc: '농구 시나리오를 2개 이상 성공했습니다.', icon: '🏀' },
  '패싱_아티스트': { title: '패싱 아티스트', desc: '축구 2대1 패스 시나리오를 성공했습니다.', icon: '⚽' },
  '전술_전략가': { title: '전술 전략가', desc: '총 5회 이상 시뮬레이션을 성공했습니다.', icon: '🏆' },
  '전종목_도전자': { title: '전종목 도전자', desc: '농구, 축구, 배구, 핸드볼을 모두 한 번씩 시도했습니다.', icon: '🌟' },
  '퀴즈_박사': { title: '체육 전술 퀴즈왕', desc: '전술 퀴즈 도전에서 만점을 기록했습니다.', icon: '🎓' },
};

export function loadStudentProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch (e) {
    console.error('Failed to load progress from localStorage', e);
    return DEFAULT_PROGRESS;
  }
}

export function saveStudentProgress(progress: StudentProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save progress to localStorage', e);
  }
}

export function updateProgressAfterSimulation(
  scenarioId: string,
  sport: SportType,
  success: boolean
): StudentProgress {
  const current = loadStudentProgress();
  const tacticsTriedCount = current.tacticsTriedCount + 1;
  let successfulSimulationsCount = current.successfulSimulationsCount;
  let completedScenarioIds = [...current.completedScenarioIds];

  if (success) {
    successfulSimulationsCount += 1;
    if (!completedScenarioIds.includes(scenarioId)) {
      completedScenarioIds.push(scenarioId);
    }
  }

  // Check and unlock new badges
  const earnedBadges = [...current.earnedBadges];

  if (completedScenarioIds.filter(id => id.startsWith('bb_')).length >= 2 && !earnedBadges.includes('공간창출_마스터')) {
    earnedBadges.push('공간창출_마스터');
  }

  if (completedScenarioIds.includes('sc_2v1_wall') && !earnedBadges.includes('패싱_아티스트')) {
    earnedBadges.push('패싱_아티스트');
  }

  if (successfulSimulationsCount >= 5 && !earnedBadges.includes('전술_전략가')) {
    earnedBadges.push('전술_전략가');
  }

  const updated: StudentProgress = {
    ...current,
    completedScenarioIds,
    tacticsTriedCount,
    successfulSimulationsCount,
    earnedBadges,
  };

  saveStudentProgress(updated);
  return updated;
}

export function saveTacticToLocal(tactic: SavedTactic): StudentProgress {
  const current = loadStudentProgress();
  const existingIndex = current.savedTactics.findIndex((t) => t.id === tactic.id);
  let updatedTactics = [...current.savedTactics];

  if (existingIndex >= 0) {
    updatedTactics[existingIndex] = tactic;
  } else {
    updatedTactics.unshift(tactic);
  }

  const updated: StudentProgress = {
    ...current,
    savedTactics: updatedTactics,
  };

  saveStudentProgress(updated);
  return updated;
}

// Generate encoded share string for friend sharing
export function createSharePayload(
  scenarioId: string,
  scenarioTitle: string,
  sport: SportType,
  tacticName: string,
  offenseRoutes: { playerId: string; path: { x: number; y: number }[]; action: string }[]
): ShareDataPayload {
  return {
    version: '1.0',
    scenarioId,
    scenarioTitle,
    sport,
    tacticName: tacticName || '나의 맞춤 전술',
    offenseRoutes,
    createdDate: new Date().toLocaleDateString('ko-KR'),
  };
}

export function encodeShareData(payload: ShareDataPayload): string {
  try {
    const jsonStr = JSON.stringify(payload);
    return btoa(encodeURIComponent(jsonStr));
  } catch {
    return '';
  }
}

export function decodeShareData(code: string): ShareDataPayload | null {
  try {
    const jsonStr = decodeURIComponent(atob(code.trim()));
    const data = JSON.parse(jsonStr) as ShareDataPayload;
    if (data && data.scenarioId && data.offenseRoutes) {
      return data;
    }
    return null;
  } catch {
    return null;
  }
}
