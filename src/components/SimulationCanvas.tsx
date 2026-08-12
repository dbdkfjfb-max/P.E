import React, { useState, useEffect, useRef } from 'react';
import { Scenario, DefenderPreset, RouteStep, SimulationResult, Position } from '../types';
import { Play, Pause, RotateCcw, Volume2, ShieldAlert, Award, Sparkles, CheckCircle2, XCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/audio';

interface SimulationCanvasProps {
  scenario: Scenario;
  steps: RouteStep[];
  defensePreset: DefenderPreset;
  onFinishSimulation: (result: SimulationResult) => void;
  onClose: () => void;
}

interface ScheduledStep extends RouteStep {
  startTime: number;
  endTime: number;
}

// Helper to schedule steps into a continuous timeline
function getScheduledSteps(scenario: Scenario, steps: RouteStep[]): {
  scheduledSteps: ScheduledStep[];
  maxDuration: number;
  initialBallHolder: string;
} {
  const scheduledSteps: ScheduledStep[] = [];
  const playerReadyTime: { [pId: string]: number } = {};

  scenario.initialOffense.forEach((p) => {
    playerReadyTime[p.id] = 0;
  });

  const firstBallStep = steps.find((s) => ['dribble', 'pass', 'shoot'].includes(s.action));
  let ballHolder = firstBallStep ? firstBallStep.playerId : (scenario.initialOffense[0]?.id || 'P1');
  const initialBallHolder = ballHolder;
  let ballReadyTime = 0;

  for (const step of steps) {
    const duration = step.durationSec || 1.2;
    const pId = step.playerId;
    const pReady = playerReadyTime[pId] || 0;

    let startTime = pReady;
    if (['dribble', 'pass', 'shoot'].includes(step.action)) {
      if (pId === ballHolder) {
        startTime = Math.max(pReady, ballReadyTime);
      } else {
        startTime = pReady;
      }
    }

    const endTime = startTime + duration;
    playerReadyTime[pId] = endTime;

    if (step.action === 'pass' && step.passToPlayerId) {
      ballHolder = step.passToPlayerId;
      ballReadyTime = endTime;
    } else if (step.action === 'dribble') {
      ballHolder = pId;
      ballReadyTime = endTime;
    } else if (step.action === 'shoot') {
      ballReadyTime = endTime;
    }

    scheduledSteps.push({
      ...step,
      startTime,
      endTime,
    });
  }

  let calculatedMax = 0;
  Object.values(playerReadyTime).forEach((t) => {
    if (t > calculatedMax) calculatedMax = t;
  });
  if (ballReadyTime > calculatedMax) calculatedMax = ballReadyTime;

  const maxDuration = Math.max(3.5, calculatedMax > 0 ? calculatedMax : 4.0);

  return { scheduledSteps, maxDuration, initialBallHolder };
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({
  scenario,
  steps,
  defensePreset,
  onFinishSimulation,
  onClose,
}) => {
  const [currentTime, setCurrentTime] = useState<number>(0); // 0 to maxDuration
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [calculatedResult, setCalculatedResult] = useState<SimulationResult | null>(null);
  const [liveEventText, setLiveEventText] = useState<string>('경기 시작! 전술 실행 중...');

  const { scheduledSteps, maxDuration, initialBallHolder } = React.useMemo(() => {
    return getScheduledSteps(scenario, steps);
  }, [scenario, steps]);

  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const activeStepAudioRef = useRef<string | null>(null);

  // Initialize simulation calculation
  useEffect(() => {
    soundManager.playWhistle();

    // Compute simulation evaluation
    const evalResult = evaluateTactic(scenario, steps, defensePreset);
    setCalculatedResult(evalResult);

    setCurrentTime(0);
    setIsPlaying(true);
    setIsFinished(false);
    activeStepAudioRef.current = null;
  }, [scenario, steps, defensePreset]);

  // Main Animation Loop
  useEffect(() => {
    if (!isPlaying || isFinished) return;

    const animate = (time: number) => {
      if (lastTimeRef.current !== null) {
        const deltaSec = ((time - lastTimeRef.current) / 1000) * speedMultiplier;
        setCurrentTime((prev) => {
          const next = prev + deltaSec;
          if (next >= maxDuration) {
            setIsFinished(true);
            setIsPlaying(false);
            if (calculatedResult) {
              if (calculatedResult.success) {
                soundManager.playSuccess();
                confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
              } else {
                soundManager.playFail();
              }
              onFinishSimulation(calculatedResult);
            }
            return maxDuration;
          }
          return next;
        });
      }
      lastTimeRef.current = time;
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      lastTimeRef.current = null;
    };
  }, [isPlaying, isFinished, speedMultiplier, maxDuration, calculatedResult, onFinishSimulation]);

  // Compute player and ball interpolated positions at current time
  const getAnimatedPositions = () => {
    const offensePositions: { [key: string]: Position } = {};
    const defensePositions: { [key: string]: Position } = {};
    let activeAction = '';

    // 1) Offense positions
    scenario.initialOffense.forEach((player) => {
      const pSteps = scheduledSteps.filter((s) => s.playerId === player.id);
      if (pSteps.length === 0) {
        offensePositions[player.id] = player.pos;
        return;
      }

      const firstStep = pSteps[0];
      const lastStep = pSteps[pSteps.length - 1];

      if (currentTime <= firstStep.startTime) {
        offensePositions[player.id] = firstStep.from;
        return;
      }

      if (currentTime >= lastStep.endTime) {
        offensePositions[player.id] = lastStep.to;
        return;
      }

      const activeStep = pSteps.find((s) => currentTime >= s.startTime && currentTime <= s.endTime);
      if (activeStep) {
        const duration = activeStep.endTime - activeStep.startTime;
        const progress = duration > 0 ? (currentTime - activeStep.startTime) / duration : 1;
        offensePositions[player.id] = {
          x: activeStep.from.x + (activeStep.to.x - activeStep.from.x) * progress,
          y: activeStep.from.y + (activeStep.to.y - activeStep.from.y) * progress,
        };

        if (progress > 0 && progress < 1) {
          const stepKey = `${activeStep.playerId}_${activeStep.startTime}`;
          if (activeStepAudioRef.current !== stepKey) {
            activeStepAudioRef.current = stepKey;
            if (activeStep.action === 'pass') {
              soundManager.playBounce();
            }
          }

          if (activeStep.action === 'pass') {
            activeAction = `${player.id}가 ${activeStep.passToPlayerId || '동료'}에게 완벽 패스 전달 중! ⚽`;
          } else if (activeStep.action === 'dribble') {
            activeAction = `${player.id} 드리블 돌파 진행 중! 🏃‍♂️`;
          } else if (activeStep.action === 'screen') {
            activeAction = `${player.id} 수비 차단 스크린 실행 중! 🛡️`;
          } else if (activeStep.action === 'shoot') {
            activeAction = `${player.id} 강력한 슈팅 시도! 🥅`;
          } else {
            activeAction = `${player.id} 빈 공간으로 침투 중...`;
          }
        }
        return;
      }

      for (let i = 0; i < pSteps.length - 1; i++) {
        if (currentTime > pSteps[i].endTime && currentTime < pSteps[i + 1].startTime) {
          offensePositions[player.id] = pSteps[i].to;
          return;
        }
      }

      offensePositions[player.id] = lastStep.to;
    });

    // 2) Defender positions
    Object.entries(defensePreset.positions).forEach(([defKey, presetPosRaw]) => {
      const presetPos = presetPosRaw as Position;
      const initialDef = scenario.initialDefense.find((d) => d.id === defKey);
      const startPos = initialDef ? initialDef.pos : presetPos;

      const progress = Math.min(1, Math.max(0, currentTime / maxDuration));
      defensePositions[defKey] = {
        x: startPos.x + (presetPos.x - startPos.x) * progress,
        y: startPos.y + (presetPos.y - startPos.y) * progress,
      };
    });

    // 3) Ball position logic & continuous trajectory
    let ballPosition: Position = { x: 50, y: 70 };
    let isBallFlying = false;
    let activePassLine: { from: Position; to: Position } | null = null;

    const activePassStep = scheduledSteps.find(
      (s) => s.action === 'pass' && currentTime >= s.startTime && currentTime <= s.endTime
    );

    const activeShootStep = scheduledSteps.find(
      (s) => s.action === 'shoot' && currentTime >= s.startTime && currentTime <= s.endTime
    );

    if (activePassStep) {
      isBallFlying = true;
      const duration = activePassStep.endTime - activePassStep.startTime;
      const progress = duration > 0 ? (currentTime - activePassStep.startTime) / duration : 1;

      const passerPos = offensePositions[activePassStep.playerId] || activePassStep.from;
      const receiverId = activePassStep.passToPlayerId;
      const receiverPos = (receiverId && offensePositions[receiverId])
        ? offensePositions[receiverId]
        : activePassStep.to;

      ballPosition = {
        x: passerPos.x + (receiverPos.x - passerPos.x) * progress,
        y: passerPos.y + (receiverPos.y - passerPos.y) * progress,
      };

      activePassLine = { from: passerPos, to: receiverPos };
    } else if (activeShootStep) {
      isBallFlying = true;
      const duration = activeShootStep.endTime - activeShootStep.startTime;
      const progress = duration > 0 ? (currentTime - activeShootStep.startTime) / duration : 1;

      const shooterPos = offensePositions[activeShootStep.playerId] || activeShootStep.from;
      const targetGoalPos = activeShootStep.to;

      ballPosition = {
        x: shooterPos.x + (targetGoalPos.x - shooterPos.x) * progress,
        y: shooterPos.y + (targetGoalPos.y - shooterPos.y) * progress,
      };

      activePassLine = { from: shooterPos, to: targetGoalPos };
    } else {
      let currentHolder = initialBallHolder;

      const completedBallSteps = scheduledSteps
        .filter((s) => ['pass', 'dribble', 'shoot'].includes(s.action) && s.endTime <= currentTime)
        .sort((a, b) => a.endTime - b.endTime);

      if (completedBallSteps.length > 0) {
        const lastStep = completedBallSteps[completedBallSteps.length - 1];
        if (lastStep.action === 'pass' && lastStep.passToPlayerId) {
          currentHolder = lastStep.passToPlayerId;
        } else {
          currentHolder = lastStep.playerId;
        }
      } else {
        const activeDribbleStep = scheduledSteps.find(
          (s) => s.action === 'dribble' && currentTime >= s.startTime && currentTime <= s.endTime
        );
        if (activeDribbleStep) {
          currentHolder = activeDribbleStep.playerId;
        }
      }

      ballPosition = offensePositions[currentHolder] || { x: 50, y: 70 };
    }

    return { offensePositions, defensePositions, ballPosition, isBallFlying, activePassLine, activeAction };
  };

  const { offensePositions, defensePositions, ballPosition, isBallFlying, activePassLine, activeAction } = getAnimatedPositions();

  // Update live event text
  useEffect(() => {
    if (activeAction) {
      setLiveEventText(activeAction);
    }
  }, [activeAction]);

  const handleTogglePlay = () => {
    soundManager.playClick();
    setIsPlaying(!isPlaying);
  };

  const handleRestart = () => {
    soundManager.playWhistle();
    setCurrentTime(0);
    setIsFinished(false);
    setIsPlaying(true);
    activeStepAudioRef.current = null;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl my-auto">
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">
              라이브 시뮬레이션
            </span>
            <h3 className="text-lg font-bold text-white mt-1">
              {scenario.title} - 시뮬레이션 실행 중
            </h3>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg p-2 font-bold text-sm transition"
          >
            ✕ 닫기
          </button>
        </div>

        {/* Live Pitch Simulation Screen */}
        <div className="relative w-full aspect-[4/3] rounded-xl border-2 border-slate-700 overflow-hidden bg-slate-950 shadow-inner mb-4">
          {/* COURT LINES BACKGROUND */}
          {scenario.courtType === 'basketball-half' && (
            <svg className="absolute inset-0 w-full h-full text-amber-500/20" viewBox="0 0 100 100" fill="none" stroke="currentColor">
              <line x1="40" y1="8" x2="60" y2="8" strokeWidth="2" stroke="white" />
              <circle cx="50" cy="14" r="5" stroke="white" />
              <rect x="35" y="8" width="30" height="35" stroke="white" />
              <path d="M 12 8 L 12 25 A 38 38 0 0 0 88 25 L 88 8" stroke="white" />
            </svg>
          )}

          {scenario.courtType === 'soccer-half' && (
            <svg className="absolute inset-0 w-full h-full text-emerald-500/20" viewBox="0 0 100 100" fill="none" stroke="currentColor">
              <rect x="2" y="2" width="96" height="96" stroke="white" />
              <rect x="25" y="2" width="50" height="22" stroke="white" />
              <line x1="2" y1="88" x2="98" y2="88" stroke="white" />
            </svg>
          )}

          {/* DYNAMIC ACTIVE PASS / SHOOT TRAJECTORY LINE */}
          {activePassLine && (
            <svg className="absolute inset-0 w-full h-full z-15 pointer-events-none" viewBox="0 0 100 100">
              <line
                x1={activePassLine.from.x}
                y1={activePassLine.from.y}
                x2={activePassLine.to.x}
                y2={activePassLine.to.y}
                stroke="#f59e0b"
                strokeWidth="1.2"
                strokeDasharray="2 2"
                className="animate-pulse opacity-80"
              />
            </svg>
          )}

          {/* RENDER DEFENDERS */}
          {Object.entries(defensePositions).map(([defKey, pos]) => (
            <div
              key={defKey}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 transition-all duration-75"
            >
              <div className="w-8 h-8 rounded-full bg-rose-600 border-2 border-white text-white font-black text-xs flex items-center justify-center shadow-lg">
                {defKey}
              </div>
              <span className="text-[9px] font-bold bg-slate-950/80 text-rose-300 px-1 rounded">수비</span>
            </div>
          ))}

          {/* RENDER OFFENSE PLAYERS */}
          {Object.entries(offensePositions).map(([pId, pos]) => (
            <div
              key={pId}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 transition-all duration-75"
            >
              <div className="w-9 h-9 rounded-full bg-emerald-500 border-2 border-white text-slate-950 font-black text-xs flex items-center justify-center shadow-xl">
                {pId}
              </div>
              <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 px-1 rounded mt-0.5">
                {scenario.initialOffense.find((p) => p.id === pId)?.name || pId}
              </span>
            </div>
          ))}

          {/* CONTINUOUS BALL GRAPHIC */}
          <div
            style={{ left: `${ballPosition.x}%`, top: `${ballPosition.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-400 border-2 border-slate-950 shadow-lg z-30 transition-transform ${
              isBallFlying ? 'scale-125 shadow-amber-400/80 ring-2 ring-amber-300/50' : 'animate-bounce'
            }`}
            title="공"
          />

          {/* Live Action Status Overlay Banner */}
          <div className="absolute top-3 left-3 right-3 bg-slate-900/90 border border-slate-700/80 rounded-xl p-2.5 text-xs text-emerald-300 font-bold flex items-center justify-between shadow-lg backdrop-blur-sm">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              {liveEventText}
            </span>
            <span className="text-slate-400 font-mono">
              {currentTime.toFixed(1)}s / {maxDuration.toFixed(1)}s
            </span>
          </div>

          {/* RESULT OVERLAY IF FINISHED */}
          {isFinished && calculatedResult && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-40 animate-fade-in">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-3 shadow-2xl ${
                  calculatedResult.success
                    ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/50'
                    : 'bg-rose-600 text-white shadow-rose-600/50'
                }`}
              >
                {calculatedResult.success ? '🎉' : '🛡️'}
              </div>

              <h4 className="text-2xl font-black text-white mb-1">
                {calculatedResult.title}
              </h4>
              <p className="text-sm font-semibold text-emerald-400 mb-3 max-w-md">
                {calculatedResult.summary}
              </p>

              <div className="flex items-center space-x-3 mt-2">
                <button
                  onClick={handleRestart}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  다시 재생
                </button>
                <button
                  onClick={onClose}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-lg transition"
                >
                  <Award className="w-4 h-4" />
                  피드백 & 교육 해설 보기 ▶
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Playback Progress Bar & Controls */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleTogglePlay}
              className="p-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg font-bold transition"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <button
              onClick={handleRestart}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
              title="처음부터 재생"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Scrub Bar */}
          <div className="flex-1 min-w-[150px] mx-2">
            <input
              type="range"
              min={0}
              max={maxDuration}
              step={0.05}
              value={currentTime}
              onChange={(e) => {
                setCurrentTime(parseFloat(e.target.value));
                setIsPlaying(false);
              }}
              className="w-full accent-emerald-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Speed Multiplier Options */}
          <div className="flex items-center space-x-1 text-xs">
            {[0.5, 1.0, 1.5].map((speed) => (
              <button
                key={speed}
                onClick={() => setSpeedMultiplier(speed)}
                className={`px-2 py-1 rounded font-bold transition ${
                  speedMultiplier === speed
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Evaluation Engine Helper
function evaluateTactic(
  scenario: Scenario,
  steps: RouteStep[],
  defensePreset: DefenderPreset
): SimulationResult {
  const passCount = steps.filter((s) => s.action === 'pass').length;
  const hasScreen = steps.some((s) => s.action === 'screen');
  const hasShoot = steps.some((s) => s.action === 'shoot');

  // Check if final step reaches target zone
  const lastStep = steps[steps.length - 1];
  const targetZone = scenario.successConditions.targetZone;

  let isInTargetZone = true;
  if (targetZone && lastStep) {
    isInTargetZone =
      lastStep.to.x >= targetZone.xMin &&
      lastStep.to.x <= targetZone.xMax &&
      lastStep.to.y >= targetZone.yMin &&
      lastStep.to.y <= targetZone.yMax;
  }

  // Calculate success
  let isSuccess = false;
  let score = 50;

  if (steps.length >= 2 && isInTargetZone) {
    isSuccess = true;
    score = 90;
    if (hasScreen || passCount >= 2) score = 100;
  } else if (hasShoot && isInTargetZone) {
    isSuccess = true;
    score = 85;
  }

  if (isSuccess) {
    return {
      success: true,
      score,
      title: '전략 성공! 완벽한 공간 침투 및 득점',
      summary: `${scenario.title} 전술을 성공적으로 수행하였습니다! 수비의 시야를 흔들고 빈 공간을 확보했습니다.`,
      detailedAnalysis: [
        `✅ 선수 간 유기적인 동선 지정을 통해 상대 수비(${defensePreset.name})의 밀착 마크를 무력화했습니다.`,
        `✅ ${passCount > 0 ? `${passCount}회의 패스로` : '유연한 드라이브인으로'} 공격 성공 지역으로 침투했습니다.`,
        `✅ 공간 창출(Space Creation) 개념을 실제 경기 상황에 올바르게 적용했습니다.`,
      ],
      keyConceptLearned: scenario.educationalConcept,
      improvements: ['다양한 수비 포메이션(스위치 수비 등)에 대응하는 다른 공격 패턴도 시도해보세요!'],
    };
  } else {
    return {
      success: false,
      score: 45,
      title: '수비 차단 또는 공간 부족!',
      summary: '수비 압박에 막히거나 최종 골밑/득점 구역에 도달하지 못했습니다.',
      detailedAnalysis: [
        `⚠️ 상대 수비(${defensePreset.name})가 공격 경로를 쉽게 예측할 수 있는 상태였습니다.`,
        `⚠️ 패스 횟수가 부족하거나 스크린/동선 설정이 수비와 너무 가깝게 겹쳤습니다.`,
        `⚠️ 오프 더 볼 선수의 추가적인 컷인 움직임이 필요합니다.`,
      ],
      keyConceptLearned: scenario.educationalConcept,
      improvements: [
        '체육 선생님의 전술 힌트를 확인하여 스크린 설정 위치와 침투 경로를 조정해보세요!',
        '패스를 받아줄 동료 선수의 위치를 골밑 빈 공간으로 재설정해보세요.',
      ],
    };
  }
}
