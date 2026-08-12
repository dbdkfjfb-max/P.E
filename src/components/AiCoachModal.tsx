import React, { useState } from 'react';
import { Bot, Key, ExternalLink, Send, Sparkles, HelpCircle, BookOpen } from 'lucide-react';
import { hasStoredAiKey } from '../utils/aiKey';
import { callGemini } from '../utils/geminiClient';
import { soundManager } from '../utils/audio';

interface AiCoachModalProps {
  onClose: () => void;
  onOpenApiKeyModal: () => void;
}

const SAMPLE_QUESTIONS = [
  '⚽ 축구형 게임에서 2대1 패스(Give & Go)가 수비 벽을 허무는 원리가 무엇인가요?',
  '🛡️ 수비 상황에서 1차 수비수가 지연(Delay) 작전을 펼치는 이유는?',
  '📐 삼각 패스(Triangle Support) 형성이 패스 성공률을 높이는 이유를 설명해주세요.',
  '🏃‍♂️ 공간 창출을 위한 대각선 오프더볼 침투(Off the ball) 노하우는 무엇인가요?',
];

export const AiCoachModal: React.FC<AiCoachModalProps> = ({ onClose, onOpenApiKeyModal }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasKey = hasStoredAiKey();

  const handleAsk = async (queryText?: string) => {
    const q = (queryText || question).trim();
    if (!q) return;

    if (!hasStoredAiKey()) {
      setErrorMsg('AI 키를 먼저 넣어 주세요.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setAnswer(null);
    soundManager.playClick();

    const systemInstruction = `너는 초·중·고등학교 체육과 교육과정에 기반한 전문 축구/풋살 전술 코치 AI이다.
학생들이 질문하는 축구형 경쟁 게임의 공격 및 수비 전략, 전술 원리, 규칙, 운동 생리학에 대해 친절하고 이해하기 쉬우며 명쾌하게 설명해라.
핵심 요점을 강조하고 강조 기호나 글머리 기호를 사용해 가독성 있게 답변해라.`;

    try {
      const res = await callGemini(q, systemInstruction);
      setAnswer(res);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gemini API 호출에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl animate-fade-in relative max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black flex items-center justify-center text-xl shadow-lg shadow-emerald-950/50">
              🤖
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                AI 전술 코치 (Gemini 3.6 Flash)
              </h3>
              <p className="text-xs text-slate-400">
                축구형 경쟁 게임의 공격·수비 전술 및 체육 수업 원리에 대해 자유롭게 물어보세요!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl p-2 text-sm font-bold transition"
          >
            ✕
          </button>
        </div>

        {/* Body Content */}
        <div className="py-4 overflow-y-auto space-y-4 flex-1">
          {/* Missing Key Prompt Banner */}
          {!hasKey && (
            <div className="bg-gradient-to-r from-amber-950/80 to-slate-900 border border-amber-500/40 rounded-2xl p-5 text-amber-200">
              <div className="flex items-center gap-2.5 mb-2 text-amber-300 font-bold text-sm">
                <Key className="w-5 h-5 text-amber-400" />
                <span>AI 키를 먼저 넣어 주세요</span>
              </div>
              <p className="text-xs text-amber-200/90 leading-relaxed mb-4">
                AI 전술 코치 질의응답 및 맞춤 피드백 기능을 사용하려면 Gemini API 키 설정이 필요합니다. API 키는 브라우저에만 저장되며 외부로 전송되지 않습니다.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    onClose();
                    onOpenApiKeyModal();
                  }}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5 shadow-md"
                >
                  <Key className="w-4 h-4" />
                  <span>AI 키 설정하기</span>
                </button>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 px-3.5 py-2 rounded-xl text-xs transition flex items-center gap-1 font-semibold"
                >
                  <span>Google AI Studio에서 키 무료 발급 받기</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Sample Questions */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              추천 질문 목록
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {SAMPLE_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuestion(q);
                    handleAsk(q);
                  }}
                  disabled={isLoading}
                  className="text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 p-2.5 rounded-xl text-xs text-slate-200 transition flex items-center justify-between group"
                >
                  <span>{q}</span>
                  <Sparkles className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>

          {/* Input Form */}
          <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
            <label className="block text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              질문하기
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                placeholder="예: 4대4 풋살에서 피봇(Pivot)의 역할과 공격 전개 방안은?"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => handleAsk()}
                disabled={isLoading || !question.trim()}
                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs transition flex items-center gap-1 shrink-0"
              >
                <span>{isLoading ? '분석 중...' : '질문'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="bg-rose-950/80 border border-rose-600/50 p-3.5 rounded-2xl text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* AI Answer Box */}
          {answer && (
            <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-emerald-500/30 p-4 rounded-2xl shadow-xl">
              <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-800 text-xs font-bold text-emerald-400">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>AI 전술 코치 답변</span>
              </div>
              <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap space-y-2">
                {answer}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
