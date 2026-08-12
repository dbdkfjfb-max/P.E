import React, { useState } from 'react';
import { Scenario, SportType } from '../types';
import { SCENARIOS } from '../data/scenarios';
import { CheckCircle2, Play, BookOpen, Sparkles, Filter } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface ScenarioSelectorProps {
  completedScenarioIds: string[];
  selectedScenario: Scenario;
  onSelectScenario: (scenario: Scenario) => void;
}

const SPORT_TABS: { id: SportType | 'all'; label: string; icon: string }[] = [
  { id: 'soccer', label: '⚽ 축구형 게임 (주요)', icon: '' },
  { id: 'all', label: '🏆 전체 종목', icon: '' },
  { id: 'basketball', label: '🏀 3대3 농구', icon: '' },
  { id: 'volleyball', label: '🏐 배구', icon: '' },
  { id: 'handball', label: '🤾 핸드볼', icon: '' },
];

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  completedScenarioIds,
  selectedScenario,
  onSelectScenario,
}) => {
  const [activeTab, setActiveTab] = useState<SportType | 'all'>('soccer');

  const filteredScenarios = SCENARIOS.filter((scenario) => {
    if (activeTab === 'all') return true;
    return scenario.sport === activeTab;
  });

  const handleSelect = (scenario: Scenario) => {
    soundManager.playClick();
    onSelectScenario(scenario);
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            스포츠 전술 시나리오 선택
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            체육 수업 주제에 맞는 시나리오를 선택하여 공격 및 수비 전략을 구상해보세요.
          </p>
        </div>

        {/* Sport Category Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {SPORT_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundManager.playClick();
                  setActiveTab(tab.id);
                }}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredScenarios.map((sc) => {
          const isSelected = selectedScenario.id === sc.id;
          const isCompleted = completedScenarioIds.includes(sc.id);

          return (
            <div
              key={sc.id}
              onClick={() => handleSelect(sc)}
              className={`relative cursor-pointer rounded-xl border p-4 transition-all duration-200 flex flex-col justify-between ${
                isSelected
                  ? 'bg-gradient-to-br from-emerald-950/70 to-slate-900 border-emerald-500 ring-2 ring-emerald-500/30 shadow-lg shadow-emerald-950/40'
                  : 'bg-slate-950/80 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Header Badges */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
                    {sc.sport === 'basketball' && '🏀 3대3 농구'}
                    {sc.sport === 'soccer' && '⚽ 축구'}
                    {sc.sport === 'volleyball' && '🏐 배구'}
                    {sc.sport === 'handball' && '🤾 핸드볼'}
                  </span>

                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        sc.difficulty === '하'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : sc.difficulty === '중'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      난이도: {sc.difficulty}
                    </span>

                    {isCompleted && (
                      <span className="flex items-center text-emerald-400 text-xs font-bold gap-0.5" title="시뮬레이션 성공 완료!">
                        <CheckCircle2 className="w-4 h-4 fill-emerald-500/20 text-emerald-400" />
                        완료
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold text-white mb-1 leading-snug">
                  {sc.title}
                </h3>
                <p className="text-xs text-emerald-400 font-medium mb-2">
                  {sc.subTitle}
                </p>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                  {sc.description}
                </p>
              </div>

              {/* Bottom Educational Concept Preview */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between mt-2 text-xs">
                <div className="flex items-center space-x-1.5 text-slate-400 truncate pr-2">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate text-[11px] font-medium">{sc.educationalConcept.title}</span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect(sc);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 shrink-0 transition ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-slate-800 text-slate-200 hover:bg-emerald-600 hover:text-white'
                  }`}
                >
                  <span>{isSelected ? '선택됨' : '전략 구상'}</span>
                  <Play className="w-3 h-3 fill-current" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
