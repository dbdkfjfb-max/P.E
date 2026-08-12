import React from 'react';
import { StudentProgress } from '../types';
import { BADGE_DEFINITIONS } from '../utils/storage';
import { Award, Trophy, Target, BookOpen, CheckCircle2, Bookmark, Shield } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface ProgressModalProps {
  progress: StudentProgress;
  onClose: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({ progress, onClose }) => {
  const successRate =
    progress.tacticsTriedCount > 0
      ? Math.round((progress.successfulSimulationsCount / progress.tacticsTriedCount) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl my-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-2xl text-slate-950 font-black shadow-lg">
              🏆
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {progress.nickname} 학생의 체육 전술 학습 현황
              </h3>
              <p className="text-xs text-slate-400">
                시뮬레이션 시도, 전술 성공률 및 획득한 배지를 확인하세요.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl p-2 font-bold text-sm transition"
          >
            ✕
          </button>
        </div>

        {/* Key Stats Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
            <span className="text-2xl font-black text-emerald-400">{progress.completedScenarioIds.length}개</span>
            <p className="text-[11px] font-semibold text-slate-400 mt-0.5">완료 시나리오</p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
            <span className="text-2xl font-black text-amber-400">{successRate}%</span>
            <p className="text-[11px] font-semibold text-slate-400 mt-0.5">전술 성공률</p>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-center">
            <span className="text-2xl font-black text-sky-400">{progress.earnedBadges.length}개</span>
            <p className="text-[11px] font-semibold text-slate-400 mt-0.5">획득 배지</p>
          </div>
        </div>

        {/* Earned Badges Shelf */}
        <div className="mb-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-400" />
            체육 전술 마스터 배지 선반
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(BADGE_DEFINITIONS).map(([badgeKey, badgeDef]) => {
              const isUnlocked = progress.earnedBadges.includes(badgeKey);

              return (
                <div
                  key={badgeKey}
                  className={`p-3 rounded-2xl border flex items-center space-x-3 transition ${
                    isUnlocked
                      ? 'bg-gradient-to-r from-emerald-950/60 to-slate-950 border-emerald-500/50'
                      : 'bg-slate-950/40 border-slate-800/80 opacity-50'
                  }`}
                >
                  <div className="text-3xl shrink-0 p-2 bg-slate-900 rounded-xl border border-slate-800">
                    {badgeDef.icon}
                  </div>

                  <div>
                    <div className="flex items-center space-x-1.5">
                      <h5 className="text-xs font-bold text-white">{badgeDef.title}</h5>
                      {isUnlocked && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold">
                          획득함
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{badgeDef.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Saved Tactics History */}
        <div className="mb-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Bookmark className="w-4 h-4 text-sky-400" />
            기기에 저장된 나의 맞춤 전술 ({progress.savedTactics.length}개)
          </h4>

          {progress.savedTactics.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-950 p-4 rounded-xl border border-slate-800 text-center">
              아직 저장된 전술이 없습니다. 전술 보드에서 '전술 저장' 버튼을 눌러보세요!
            </p>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {progress.savedTactics.map((tactic) => (
                <div
                  key={tactic.id}
                  className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-white">{tactic.title}</span>
                    <span className="text-[10px] text-slate-400 ml-2">({tactic.createdAt})</span>
                  </div>
                  <span className="text-[11px] bg-slate-800 text-emerald-300 font-semibold px-2 py-0.5 rounded">
                    저장 완료
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Privacy Assurance Footer */}
        <div className="bg-slate-950/80 p-3 rounded-xl border border-emerald-800/40 text-[11px] text-slate-400 flex items-center space-x-2">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            모든 학습 기록과 저장된 전술은 개인정보 수집 없이 본 기기(Local Storage)에만 안전하게 보관됩니다.
          </span>
        </div>
      </div>
    </div>
  );
};
