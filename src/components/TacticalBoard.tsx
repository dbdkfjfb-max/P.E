import React, { useState, useEffect } from 'react';
import { Scenario, DefenderPreset, RouteStep, Position } from '../types';
import { Play, RotateCcw, Save, Share2, Lightbulb, Compass, Zap, ShieldAlert, ArrowRight, Check } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface TacticalBoardProps {
  scenario: Scenario;
  onRunSimulation: (customSteps: RouteStep[], chosenDefense: DefenderPreset) => void;
  onSaveTactic: (routes: RouteStep[], defenseId: string) => void;
  onOpenShareModal: (routes: RouteStep[], defenseId: string) => void;
}

export const TacticalBoard: React.FC<TacticalBoardProps> = ({
  scenario,
  onRunSimulation,
  onSaveTactic,
  onOpenShareModal,
}) => {
  // Selected Defense Preset
  const [selectedDefense, setSelectedDefense] = useState<DefenderPreset>(
    scenario.defenderPresets[0]
  );

  // Editable Player Routes (array of steps for each offense player)
  const [activeSteps, setActiveSteps] = useState<RouteStep[]>([]);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('P1');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [savedSuccessAlert, setSavedSuccessAlert] = useState<boolean>(false);

  // Load recommended default steps whenever scenario changes
  useEffect(() => {
    setSelectedDefense(scenario.defenderPresets[0]);
    setActiveSteps(JSON.parse(JSON.stringify(scenario.recommendedSteps)));
    setSelectedPlayerId(scenario.initialOffense[0]?.id || 'P1');
    setShowHint(false);
  }, [scenario]);

  // Handle Preset Strategy Load
  const handleLoadRecommended = () => {
    soundManager.playClick();
    setActiveSteps(JSON.parse(JSON.stringify(scenario.recommendedSteps)));
  };

  // Handle Board Reset
  const handleReset = () => {
    soundManager.playClick();
    setActiveSteps([]);
  };

  // Click on court to add / update destination node for selected player
  const handleCourtClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const clickY = Math.round(((e.clientY - rect.top) / rect.height) * 100);

    const playerObj = scenario.initialOffense.find((p) => p.id === selectedPlayerId);
    if (!playerObj) return;

    soundManager.playClick();

    // Check last position of this player in current steps
    const playerSteps = activeSteps.filter((s) => s.playerId === selectedPlayerId);
    const startPos = playerSteps.length > 0 ? playerSteps[playerSteps.length - 1].to : playerObj.pos;

    // Create a new move step
    const newStep: RouteStep = {
      playerId: selectedPlayerId,
      from: startPos,
      to: { x: clickX, y: clickY },
      action: 'move',
      durationSec: 1.2,
    };

    setActiveSteps((prev) => [...prev, newStep]);
  };

  // Update action type of a step
  const handleUpdateStepAction = (index: number, action: RouteStep['action'], passToPlayerId?: string) => {
    soundManager.playClick();
    setActiveSteps((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], action, passToPlayerId };
      return updated;
    });
  };

  // Remove a step
  const handleRemoveStep = (index: number) => {
    soundManager.playClick();
    setActiveSteps((prev) => prev.filter((_, i) => i !== index));
  };

  // Trigger Run Simulation
  const handleRun = () => {
    soundManager.playWhistle();
    onRunSimulation(activeSteps, selectedDefense);
  };

  // Handle Save Tactic
  const handleSave = () => {
    soundManager.playSuccess();
    onSaveTactic(activeSteps, selectedDefense.id);
    setSavedSuccessAlert(true);
    setTimeout(() => setSavedSuccessAlert(false), 2500);
  };

  // Court Background Style mapping
  const getCourtStyle = () => {
    switch (scenario.courtType) {
      case 'basketball-half':
        return 'bg-amber-950/60 border-amber-700/50';
      case 'soccer-half':
        return 'bg-emerald-950/80 border-emerald-700/50';
      case 'volleyball-half':
        return 'bg-blue-950/70 border-blue-700/50';
      case 'handball-half':
        return 'bg-teal-950/80 border-teal-700/50';
      default:
        return 'bg-slate-900 border-slate-700';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT / CENTER: Interactive Visual Court Canvas (7 cols on LG) */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col justify-between">
        {/* Court Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              전술 그리기 보드
              <span className="text-xs font-normal text-slate-400">
                (코트를 클릭하여 이동 경로를 지정하세요)
              </span>
            </h3>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleLoadRecommended}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold px-2.5 py-1 rounded-lg border border-slate-700 transition"
              title="교과서 추천 정석 전술 불러오기"
            >
              추천 전술 불러오기
            </button>
            <button
              onClick={handleReset}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-rose-300 font-semibold px-2.5 py-1 rounded-lg border border-slate-700 transition flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              초기화
            </button>
          </div>
        </div>

        {/* VISUAL COURT BOARD CANVAS */}
        <div
          onClick={handleCourtClick}
          className={`relative w-full aspect-[4/3] rounded-xl border-2 overflow-hidden cursor-crosshair select-none shadow-inner ${getCourtStyle()}`}
        >
          {/* COURT LINE DRAWINGS ACCORDING TO SPORT */}
          {scenario.courtType === 'basketball-half' && (
            <svg className="absolute inset-0 w-full h-full text-amber-500/30" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
              {/* Backboard & Rim */}
              <line x1="40" y1="8" x2="60" y2="8" strokeWidth="2" stroke="white" />
              <circle cx="50" cy="14" r="5" stroke="white" strokeWidth="1.5" />
              {/* Key / Paint */}
              <rect x="35" y="8" width="30" height="35" stroke="white" />
              <path d="M 35 43 A 15 15 0 0 0 65 43" stroke="white" strokeDasharray="2,2" />
              {/* 3pt Line Arc */}
              <path d="M 12 8 L 12 25 A 38 38 0 0 0 88 25 L 88 8" stroke="white" strokeWidth="1.5" />
              {/* Half Court Line */}
              <line x1="0" y1="92" x2="100" y2="92" stroke="white" strokeWidth="2" />
              <circle cx="50" cy="92" r="12" stroke="white" />
            </svg>
          )}

          {scenario.courtType === 'soccer-half' && (
            <svg className="absolute inset-0 w-full h-full text-emerald-400/30" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
              {/* Grass Pitch Lines */}
              <rect x="2" y="2" width="96" height="96" stroke="white" strokeWidth="1.5" />
              {/* Goal Area & Goal Net */}
              <rect x="38" y="2" width="24" height="6" stroke="white" fill="rgba(255,255,255,0.05)" />
              <rect x="25" y="2" width="50" height="22" stroke="white" strokeWidth="1.5" />
              <circle cx="50" cy="16" r="1" fill="white" />
              <path d="M 36 24 A 14 14 0 0 0 64 24" stroke="white" />
              {/* Halfway Line & Center Circle */}
              <line x1="2" y1="88" x2="98" y2="88" stroke="white" strokeWidth="1.5" />
              <circle cx="50" cy="88" r="16" stroke="white" />
            </svg>
          )}

          {scenario.courtType === 'volleyball-half' && (
            <svg className="absolute inset-0 w-full h-full text-blue-400/30" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
              {/* Court Outer Boundary */}
              <rect x="5" y="5" width="90" height="90" stroke="white" strokeWidth="2" />
              {/* Net Line at Top */}
              <line x1="0" y1="12" x2="100" y2="12" stroke="yellow" strokeWidth="3" />
              {/* 3m Attack Line */}
              <line x1="5" y1="40" x2="95" y2="40" stroke="white" strokeWidth="1.5" strokeDasharray="3,3" />
              <text x="50" y="38" textAnchor="middle" fill="white" fontSize="4" opacity="0.6">3m 공격 라인</text>
            </svg>
          )}

          {scenario.courtType === 'handball-half' && (
            <svg className="absolute inset-0 w-full h-full text-teal-400/30" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.2">
              {/* Goal Area */}
              <rect x="42" y="2" width="16" height="4" fill="white" opacity="0.3" />
              {/* 6m D-Zone Arc */}
              <path d="M 20 2 L 20 12 A 28 28 0 0 0 80 12 L 80 2" stroke="white" strokeWidth="2" fill="rgba(20,184,166,0.1)" />
              {/* 9m Free Throw Line */}
              <path d="M 12 2 L 12 15 A 36 36 0 0 0 88 15 L 88 2" stroke="white" strokeWidth="1.2" strokeDasharray="3,3" />
            </svg>
          )}

          {/* RENDER DEFENDER PRESET POSITIONS (Red Circles) */}
          {Object.entries(selectedDefense.positions).map(([defKey, posRaw]) => {
            const pos = posRaw as Position;
            const defInfo = scenario.initialDefense.find((d) => d.id === defKey);
            return (
              <div
                key={defKey}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none z-10"
              >
                <div className="w-8 h-8 rounded-full bg-rose-600 border-2 border-white text-white font-black text-xs flex items-center justify-center shadow-md shadow-rose-900/50">
                  {defKey}
                </div>
                <span className="text-[10px] font-bold bg-slate-950/80 text-rose-300 px-1 rounded mt-0.5 whitespace-nowrap">
                  {defInfo?.roleName || '수비'}
                </span>
              </div>
            );
          })}

          {/* RENDER OFFENSE PLAYER INITIAL POSITIONS AND ROUTE TRAILS */}
          {/* Draw SVG Route Lines & Arrows */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {scenario.initialOffense.map((player) => {
              const playerSteps = activeSteps.filter((s) => s.playerId === player.id);
              if (playerSteps.length === 0) return null;

              const isSelectedPlayer = selectedPlayerId === player.id;
              const pathPoints: Position[] = [player.pos, ...playerSteps.map((s) => s.to)];

              // Build SVG Polyline Points
              const pointsString = pathPoints.map((p) => `${p.x},${p.y}`).join(' ');

              return (
                <g key={`route-${player.id}`}>
                  {/* Route Polyline */}
                  <polyline
                    points={pointsString}
                    fill="none"
                    stroke={isSelectedPlayer ? '#10b981' : '#38bdf8'}
                    strokeWidth={isSelectedPlayer ? '2.5' : '1.8'}
                    strokeDasharray={isSelectedPlayer ? 'none' : '4,3'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Draw Action Nodes on Waypoints */}
                  {playerSteps.map((step, idx) => (
                    <g key={`node-${player.id}-${idx}`}>
                      {/* Pass line indicator if pass action */}
                      {step.action === 'pass' && step.passToPlayerId && (
                        (() => {
                          const targetObj = scenario.initialOffense.find((p) => p.id === step.passToPlayerId);
                          if (!targetObj) return null;
                          return (
                            <line
                              x1={step.to.x}
                              y1={step.to.y}
                              x2={targetObj.pos.x}
                              y2={targetObj.pos.y}
                              stroke="#f59e0b"
                              strokeWidth="2"
                              strokeDasharray="3,3"
                            />
                          );
                        })()
                      )}

                      <circle
                        cx={step.to.x}
                        cy={step.to.y}
                        r="2"
                        fill={step.action === 'shoot' ? '#ef4444' : step.action === 'screen' ? '#a855f7' : '#10b981'}
                      />
                    </g>
                  ))}
                </g>
              );
            })}
          </svg>

          {/* RENDER OFFENSE PLAYERS (Interactive Clickable Badges) */}
          {scenario.initialOffense.map((player) => {
            const isSelected = selectedPlayerId === player.id;
            // Get current end position if moved
            const playerSteps = activeSteps.filter((s) => s.playerId === player.id);
            const currentPos = playerSteps.length > 0 ? playerSteps[playerSteps.length - 1].to : player.pos;

            return (
              <div
                key={player.id}
                onClick={(e) => {
                  e.stopPropagation();
                  soundManager.playClick();
                  setSelectedPlayerId(player.id);
                }}
                style={{ left: `${currentPos.x}%`, top: `${currentPos.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer transition-transform duration-200 z-20 ${
                  isSelected ? 'scale-115 z-30' : 'hover:scale-105 opacity-90'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full font-black text-xs flex items-center justify-center shadow-lg transition-all border-2 ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 border-white ring-4 ring-emerald-500/40'
                      : 'bg-sky-600 text-white border-white/80'
                  }`}
                >
                  {player.id}
                </div>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded mt-0.5 whitespace-nowrap shadow-sm ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-black'
                      : 'bg-slate-950/80 text-sky-200'
                  }`}
                >
                  {player.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSave}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold px-3 py-2 rounded-xl text-xs transition"
            >
              <Save className="w-4 h-4 text-emerald-400" />
              <span>전술 저장</span>
            </button>

            <button
              onClick={() => onOpenShareModal(activeSteps, selectedDefense.id)}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold px-3 py-2 rounded-xl text-xs transition"
            >
              <Share2 className="w-4 h-4 text-sky-400" />
              <span>친구 공유</span>
            </button>

            {savedSuccessAlert && (
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-pulse">
                <Check className="w-3.5 h-3.5" /> 저장 완료!
              </span>
            )}
          </div>

          <button
            onClick={handleRun}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black px-6 py-2.5 rounded-xl text-sm shadow-lg shadow-emerald-950/50 transition transform active:scale-95"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>전략 시뮬레이션 실행 ▶</span>
          </button>
        </div>
      </div>

      {/* RIGHT: TACTICAL CONTROLS & STEP EDITOR (5 cols on LG) */}
      <div className="lg:col-span-5 flex flex-col space-y-4">
        {/* Offense Player Selector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-emerald-400" />
            1. 공격 선수 선택 및 이동 설정
          </h4>

          <div className="grid grid-cols-3 gap-2 mb-3">
            {scenario.initialOffense.map((p) => {
              const isSelected = selectedPlayerId === p.id;
              const stepCount = activeSteps.filter((s) => s.playerId === p.id).length;

              return (
                <button
                  key={p.id}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedPlayerId(p.id);
                  }}
                  className={`p-2 rounded-xl text-left border transition ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500 text-white font-bold'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className={isSelected ? 'text-emerald-400' : 'text-slate-400'}>{p.id}</span>
                    <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">
                      경로 {stepCount}개
                    </span>
                  </div>
                  <div className="text-xs truncate font-semibold mt-0.5">{p.name}</div>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 bg-slate-950 p-2 rounded-lg border border-slate-800/80">
            💡 <span className="font-bold text-slate-200">설정 방법:</span> 선수를 선택한 뒤 왼쪽 코트 화면의 원하는 위치를 클릭하면 이동 경로가 생성됩니다!
          </p>
        </div>

        {/* Selected Player Route Steps Editor */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <ArrowRight className="w-4 h-4 text-sky-400" />
                선택된 {selectedPlayerId}선수의 액션 시퀀스
              </h4>
            </div>

            {/* List of Steps for Selected Player */}
            {activeSteps.filter((s) => s.playerId === selectedPlayerId).length === 0 ? (
              <div className="text-center py-6 border border-dashed border-slate-800 rounded-xl text-xs text-slate-500">
                아직 지정된 이동 경로가 없습니다.<br />왼쪽 코트를 클릭하여 동선을 만들어보세요!
              </div>
            ) : (
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {activeSteps.map((step, idx) => {
                  if (step.playerId !== selectedPlayerId) return null;

                  return (
                    <div
                      key={`step-edit-${idx}`}
                      className="flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-800 text-xs"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-slate-800 text-emerald-400 font-bold flex items-center justify-center text-[11px]">
                          {idx + 1}
                        </span>
                        <span className="text-slate-300 font-medium">
                          위치 ({step.to.x}, {step.to.y})
                        </span>
                      </div>

                      {/* Select Action Dropdown */}
                      <div className="flex items-center space-x-1.5">
                        <select
                          value={step.action}
                          onChange={(e) =>
                            handleUpdateStepAction(idx, e.target.value as RouteStep['action'], step.passToPlayerId)
                          }
                          className="bg-slate-800 text-slate-200 border border-slate-700 rounded px-2 py-1 text-[11px] font-semibold focus:outline-none"
                        >
                          <option value="move">이동 (Move)</option>
                          <option value="dribble">드리블 (Dribble)</option>
                          <option value="screen">스크린 (Screen)</option>
                          <option value="pass">패스 (Pass)</option>
                          <option value="shoot">슈팅 (Shoot)</option>
                        </select>

                        {/* Pass Target Teammate Selector if Pass Action */}
                        {step.action === 'pass' && (
                          <select
                            value={step.passToPlayerId || ''}
                            onChange={(e) => handleUpdateStepAction(idx, 'pass', e.target.value)}
                            className="bg-amber-950 text-amber-200 border border-amber-700/50 rounded px-1.5 py-1 text-[11px] font-bold"
                          >
                            <option value="">패스 대상</option>
                            {scenario.initialOffense
                              .filter((p) => p.id !== selectedPlayerId)
                              .map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.id}에게
                                </option>
                              ))}
                          </select>
                        )}

                        <button
                          onClick={() => handleRemoveStep(idx)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                          title="삭제"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Defensive Setup Selector */}
          <div className="mt-4 pt-3 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              2. 상대 수비 전술 포메이션 선택
            </h4>

            <div className="space-y-1.5">
              {scenario.defenderPresets.map((preset) => {
                const isSelected = selectedDefense.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => {
                      soundManager.playClick();
                      setSelectedDefense(preset);
                    }}
                    className={`w-full text-left p-2 rounded-xl border text-xs transition ${
                      isSelected
                        ? 'bg-rose-950/50 border-rose-500/80 text-white font-bold'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={isSelected ? 'text-rose-300 font-bold' : 'text-slate-300'}>
                        {preset.name}
                      </span>
                      {isSelected && <span className="text-[10px] text-rose-400 font-bold">적용중</span>}
                    </div>
                    <p className="text-[11px] text-slate-400 font-normal line-clamp-1 mt-0.5">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Teacher Strategy Hint Collapsible */}
          <div className="mt-3">
            <button
              onClick={() => {
                soundManager.playClick();
                setShowHint(!showHint);
              }}
              className="w-full text-left text-xs text-amber-300 bg-amber-950/30 hover:bg-amber-950/50 border border-amber-500/30 p-2 rounded-xl font-bold flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                체육 선생님의 전술 힌트 보기
              </span>
              <span>{showHint ? '▲' : '▼'}</span>
            </button>

            {showHint && (
              <div className="mt-2 p-3 bg-amber-950/40 border border-amber-500/20 rounded-xl text-xs text-amber-200/90 leading-relaxed">
                {scenario.hint}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
