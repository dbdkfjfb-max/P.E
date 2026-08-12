import React, { useState } from 'react';
import { SimulationResult, Scenario } from '../types';
import { Award, BookOpen, CheckCircle, RotateCcw, ArrowRight, Lightbulb, ShieldCheck, Sparkles, Key, ExternalLink } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { hasStoredAiKey } from '../utils/aiKey';
import { callGemini } from '../utils/geminiClient';

interface FeedbackPanelProps {
  scenario: Scenario;
  result: SimulationResult;
  onRetry: () => void;
  onNextScenario?: () => void;
  onClose: () => void;
  onOpenApiKeyModal?: () => void;
}

export const FeedbackPanel: React.FC<FeedbackPanelProps> = ({
  scenario,
  result,
  onRetry,
  onNextScenario,
  onClose,
  onOpenApiKeyModal,
}) => {
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const hasKey = hasStoredAiKey();

  const handleGenerateAiFeedback = async () => {
    if (!hasStoredAiKey()) {
      setAiError('AI 키를 먼저 넣어 주세요.');
      return;
    }

    setIsGeneratingAi(true);
    setAiError(null);
    soundManager.playClick();

    const prompt = `축구/풋살 전술 시뮬레이션 결과:
시나리오: "${scenario.title}" (${scenario.description})
결과: ${result.success ? '성공' : '보완 필요'} - ${result.title}
분석: ${result.detailedAnalysis.join(', ')}
체육 교육과정 개념: ${result.keyConceptLearned.title} (${result.keyConceptLearned.description})

학생이 수행한 이 전술에 대해 체육교사의 시각으로 따뜻하고 명확한 맞춤 피드백과 실전 팁 3가지를 제시해줘.`;

    const systemInstruction = `너는 대한민국 초중고 체육과 교육과정 전문 축구 코치 AI이다. 친절하고 격려하는 톤으로 명확하게 3개 요점으로 작성해라.`;

    try {
      const res = await callGemini(prompt, systemInstruction);
      setAiFeedback(res);
    } catch (err: any) {
      setAiError(err.message || 'AI 피드백 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl my-auto animate-fade-in">
        {/* Header Result Badge */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg ${
                result.success
                  ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
                  : 'bg-rose-500 text-white shadow-rose-500/30'
              }`}
            >
              {result.success ? '🎯' : '💡'}
            </div>
            <div>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                  result.success
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    : 'bg-amber-950 text-amber-300 border-amber-800'
                }`}
              >
                {result.success ? '시뮬레이션 성공' : '전술 피드백 및 보완'}
              </span>
              <h3 className="text-xl font-bold text-white mt-1">{result.title}</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl p-2 font-bold text-sm transition"
          >
            ✕
          </button>
        </div>

        {/* Tactical Breakdown Section */}
        <div className="space-y-4 mb-6">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              전술 실행 원인 분석
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {result.detailedAnalysis.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="shrink-0 font-bold">{item.slice(0, 2)}</span>
                  <span>{item.slice(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Core Physical Education Curriculum Concept Card */}
          <div className="bg-gradient-to-br from-emerald-950/60 to-teal-950/40 p-4 rounded-2xl border border-emerald-500/30 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-900/60 border border-emerald-700/50 px-2.5 py-0.5 rounded-full">
                {result.keyConceptLearned.peCurriculumRef}
              </span>
              <span className="text-xs font-semibold text-emerald-300">
                카테고리: {result.keyConceptLearned.category}
              </span>
            </div>

            <h4 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              체육 수업 핵심 개념: {result.keyConceptLearned.title}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              {result.keyConceptLearned.description}
            </p>

            <div className="bg-slate-900/80 p-3 rounded-xl border border-emerald-500/20 text-xs text-emerald-200 flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300">수업 요점: </span>
                {result.keyConceptLearned.keyTakeaway}
              </div>
            </div>
          </div>

          {/* AI Gemini Custom Feedback Section */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-amber-500/30">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                AI 전술 코치 맞춤 분석 (Gemini 3.6 Flash)
              </h4>
            </div>

            {!hasKey ? (
              <div className="bg-amber-950/40 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-200">
                <div className="font-bold mb-1 flex items-center gap-1.5 text-amber-300">
                  <Key className="w-4 h-4 text-amber-400" />
                  <span>AI 키를 먼저 넣어 주세요</span>
                </div>
                <p className="text-[11px] text-amber-200/90 mb-2.5">
                  Gemini API 키를 등록하면 본 시물레이션 결과에 대한 맞춤형 전술 코칭을 바로 받아보실 수 있습니다.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {onOpenApiKeyModal && (
                    <button
                      onClick={onOpenApiKeyModal}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition"
                    >
                      AI 키 설정하기
                    </button>
                  )}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-300 hover:text-amber-200 underline font-semibold flex items-center gap-1 text-[11px]"
                  >
                    <span>키 무료 발급 ↗</span>
                  </a>
                </div>
              </div>
            ) : (
              <div>
                {!aiFeedback && !isGeneratingAi && (
                  <button
                    onClick={handleGenerateAiFeedback}
                    className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>AI 코치 심층 전술 분석 실행하기</span>
                  </button>
                )}

                {isGeneratingAi && (
                  <div className="text-xs text-amber-300 py-3 text-center flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                    <span>Gemini 3.6 Flash AI가 경기 분석 보고서를 작성 중입니다...</span>
                  </div>
                )}

                {aiError && (
                  <div className="text-xs text-rose-300 bg-rose-950/60 p-3 rounded-xl border border-rose-800">
                    {aiError}
                  </div>
                )}

                {aiFeedback && (
                  <div className="bg-slate-900 p-3.5 rounded-xl border border-emerald-500/30 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {aiFeedback}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Improvements & Next Steps */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              보완 및 발전 방향
            </h4>
            <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
              {result.improvements.map((tip, idx) => (
                <li key={idx} className="leading-relaxed">
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <button
            onClick={() => {
              soundManager.playClick();
              onRetry();
            }}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs border border-slate-700 transition"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>다른 전략으로 재시도</span>
          </button>

          {onNextScenario && (
            <button
              onClick={() => {
                soundManager.playClick();
                onNextScenario();
              }}
              className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-6 py-2.5 rounded-xl text-xs shadow-lg transition"
            >
              <span>다음 시나리오 도전</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
