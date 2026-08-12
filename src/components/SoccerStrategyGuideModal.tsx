import React, { useState } from 'react';
import { X, CheckSquare, Target, Shield, BookOpen, Sparkles, Copy, Check, ArrowRight, Share2 } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface SoccerStrategyGuideModalProps {
  onClose: () => void;
}

export const SoccerStrategyGuideModal: React.FC<SoccerStrategyGuideModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'offense' | 'defense' | 'checklist'>('offense');
  const [copiedNote, setCopiedNote] = useState(false);

  // Interactive Checklist State
  const [checkedItems, setCheckedItems] = useState<{ [key: string]: boolean }>({
    item1: true,
    item2: true,
    item3: false,
    item4: true,
    item5: false,
  });

  const toggleCheck = (id: string) => {
    soundManager.playClick();
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const scorePercent = Math.round((completedCount / 5) * 100);

  const handleCopySummary = () => {
    soundManager.playSuccess();
    const summaryText = `[체육 수업 축구형 게임 전략 적용 요약서]
■ 적용 전략: 2대1 벽패스 및 공간 창출 침투
■ 수비 방안: 1차 압박(Challenge) 및 2차 배후 커버(Cover)
■ 전략 수행 점수: ${scorePercent}점 (${completedCount}/5 항목 달성)
■ 핵심 성찰: 공을 준 직후 정지하지 않고 빈 공간으로 뛰어 들어가 리턴 패스 각도를 만들었습니다.`;

    navigator.clipboard.writeText(summaryText);
    setCopiedNote(true);
    setTimeout(() => setCopiedNote(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-2xl shadow-lg shadow-emerald-900/50">
              ⚽
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  체육과 교육과정
                </span>
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> 경쟁 영역 전문 가이드
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-bold text-white mt-0.5">
                축구형 게임 전략 적용 방안
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/80 px-4 pt-2 gap-2 overflow-x-auto">
          <button
            onClick={() => {
              soundManager.playClick();
              setActiveTab('offense');
            }}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold transition border-b-2 ${
              activeTab === 'offense'
                ? 'bg-slate-900 text-emerald-400 border-emerald-500'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>공격 전략 적용 4원칙</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setActiveTab('defense');
            }}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold transition border-b-2 ${
              activeTab === 'defense'
                ? 'bg-slate-900 text-emerald-400 border-emerald-500'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>수비 전략 적용 4원칙</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setActiveTab('checklist');
            }}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold transition border-b-2 ${
              activeTab === 'checklist'
                ? 'bg-slate-900 text-emerald-400 border-emerald-500'
                : 'text-slate-400 hover:text-slate-200 border-transparent'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>실전 게임 체크리스트</span>
          </button>
        </div>

        {/* Modal Scrollable Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: ATTACK STRATEGIES */}
          {activeTab === 'offense' && (
            <div className="space-y-4">
              <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-4 flex items-start space-x-3">
                <BookOpen className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-300">공격 전략의 핵심 개념</h4>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                    축구형 게임에서 공격의 목표는 단순히 차는 것이 아니라, **상대 수비 간격을 벌리고(Width & Depth)**, **수비 뒤쪽 공간을 창출하여 득점 확률을 극대화하는 것**입니다.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Rule 1 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-emerald-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">1</span>
                    <h5 className="font-bold text-white text-sm">공간 창출 (Width & Depth)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    공격 시 사이드 터치라인 근처로 넓게 벌려 서서(Width) 상대 수비수들을 넓게 흩뜨려놓습니다. 수비 사이 간격이 벌어지면 중앙 침투 공간이 만들어집니다.
                  </p>
                </div>

                {/* Rule 2 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-emerald-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">2</span>
                    <h5 className="font-bold text-white text-sm">2대1 원투 벽패스 (Give & Go)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    수비수를 자신에게 끌어당긴 후, 동료를 '벽(Wall)'처럼 활용해 공을 내주고 수비 뒷공간으로 순식간에 컷인하여 리턴 패스를 연결받습니다.
                  </p>
                </div>

                {/* Rule 3 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-emerald-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">3</span>
                    <h5 className="font-bold text-white text-sm">오프 더 볼 움직임 (Off-the-ball)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    공을 소유하지 않은 공격수가 계속해서 삼각 패스 각도(Triangle)를 제공하며, 수비수의 시선 사각지대로 대각선 이동해 패스 옵션을 늘려줍니다.
                  </p>
                </div>

                {/* Rule 4 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-emerald-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">4</span>
                    <h5 className="font-bold text-white text-sm">오버래핑 & 컷백 (Overlapping)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    측면 공격 시 동료의 바깥쪽 공간으로 오버래핑한 뒤, 페널티 박스 안쪽 중앙을 향해 낮고 빠른 컷백 패스로 수비 시야의 허점을 파고듭니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DEFENSE STRATEGIES */}
          {activeTab === 'defense' && (
            <div className="space-y-4">
              <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-4 flex items-start space-x-3">
                <Shield className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-blue-300">수비 전략의 핵심 개념</h4>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                    축구형 게임에서 수비의 목적은 **중앙 골대 부근 슈팅 공간을 좁히고(Compactness)**, **1차 압박과 2차 배후 커버링을 통한 협력 수비**로 상대 패스 길목을 끊는 것입니다.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Def Rule 1 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-blue-500 text-slate-950 text-xs font-black flex items-center justify-center">1</span>
                    <h5 className="font-bold text-white text-sm">골대 중심 밀집 (Compactness)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    가장 위험한 공간인 페널티 박스 중앙 골대 앞 간격을 촘촘히 좁힙니다. 상대가 외곽으로 볼을 돌리게 유도하고 중앙 직진 침투를 차단합니다.
                  </p>
                </div>

                {/* Def Rule 2 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-blue-500 text-slate-950 text-xs font-black flex items-center justify-center">2</span>
                    <h5 className="font-bold text-white text-sm">1차 압박 & 2차 커버 (Press & Cover)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    공을 잡은 사람에게 1차 수비수(Challenge)가 다가가 공격 템포를 지연(Delay)시키고, 2차 수비수가 배후 공간을 보완(Cover)해 돌파당하는 것을 막습니다.
                  </p>
                </div>

                {/* Def Rule 3 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-blue-500 text-slate-950 text-xs font-black flex items-center justify-center">3</span>
                    <h5 className="font-bold text-white text-sm">패스 길목 차단 (Interception)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    공만 바라보지 않고 상대 공격수의 침투 동선을 시야에 두고 미리 길목에 위치해 상대 패스를 인터셉트합니다.
                  </p>
                </div>

                {/* Def Rule 4 */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 hover:border-blue-500/50 transition">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-6 h-6 rounded-full bg-blue-500 text-slate-950 text-xs font-black flex items-center justify-center">4</span>
                    <h5 className="font-bold text-white text-sm">공수 전환 3초 압박 (Gegenpressing)</h5>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    공을 뺏긴 순간 멀리 물러서지 않고 nearest 플레이어가 3초 이내 순간 압박을 가하여 상대 공격 전개를 차단하고 재탈취를 노립니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LESSON CHECKLIST */}
          {activeTab === 'checklist' && (
            <div className="space-y-5">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <CheckSquare className="w-5 h-5 text-emerald-400" />
                    실전 3:3 / 4:4 축구형 미니게임 전략 체크리스트
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    체육 수업 경기 중 자신이 실천한 전략 항목에 체크해보세요.
                  </p>
                </div>

                <div className="bg-slate-900 border border-emerald-500/40 px-4 py-2 rounded-xl text-center">
                  <span className="text-xs text-slate-400 block">달성도</span>
                  <span className="text-xl font-black text-emerald-400">{scorePercent}%</span>
                  <span className="text-[10px] text-slate-500 block">({completedCount}/5 항목)</span>
                </div>
              </div>

              {/* Checklist Items */}
              <div className="space-y-2.5">
                {[
                  { id: 'item1', label: '공을 전달받기 전 상대 수비수 위치와 빈 공간을 확인하였는가?' },
                  { id: 'item2', label: '패스를 건넨 후 정지해 있지 않고 즉시 빈 공간으로 뛰어 들어갔는가 (Give & Go)?' },
                  { id: 'item3', label: '공을 소유한 동료 주변에서 삼각 각도(Triangle) 패스 선택지를 제공했는가?' },
                  { id: 'item4', label: '수비 시 중앙 골대 부근 위험 지역을 좁혀 상대 직진 침투를 차단했는가?' },
                  { id: 'item5', label: '동료 수비수가 1차 압박을 나갔을 때 그 뒷공간을 커버하는 위치에 섰는가?' },
                ].map((item) => {
                  const isChecked = checkedItems[item.id];
                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleCheck(item.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                        isChecked
                          ? 'bg-emerald-950/40 border-emerald-500/60 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-5 h-5 rounded flex items-center justify-center border ${
                            isChecked
                              ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                              : 'border-slate-600'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <span className="text-xs sm:text-sm font-medium">{item.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Copy Reflection Note for Teacher Submission */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <h5 className="text-xs font-bold text-slate-200">체육 수업 전술 성찰 노트</h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    체크리스트 수행 결과와 핵심 성찰이 담긴 요약문을 복사하여 제출할 수 있습니다.
                  </p>
                </div>

                <button
                  onClick={handleCopySummary}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1.5 transition shrink-0 shadow-md"
                >
                  {copiedNote ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>복사 완료!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>성찰 노트 복사</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <p>💡 시뮬레이션에서 보드 경로를 직접 그리며 전술을 연습해보세요.</p>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg transition"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};
