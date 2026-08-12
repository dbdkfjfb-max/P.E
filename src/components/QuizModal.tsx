import React, { useState } from 'react';
import { QUIZ_QUESTIONS } from '../data/scenarios';
import { HelpCircle, CheckCircle2, XCircle, Award, RotateCcw, ArrowRight } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface QuizModalProps {
  onCompleteQuiz: (score: number) => void;
  onClose: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ onCompleteQuiz, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const currentQ = QUIZ_QUESTIONS[currentIndex];

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === currentQ.correctIndex) {
      soundManager.playSuccess();
      setScore((prev) => prev + 1);
    } else {
      soundManager.playFail();
    }
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      onCompleteQuiz(score);
    }
  };

  const handleRestart = () => {
    soundManager.playClick();
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl my-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center text-xl font-black">
              🎓
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">체육 전술 지식 퀴즈 도전</h3>
              <p className="text-xs text-slate-400">
                수업에서 배운 구기 스포츠 핵심 개념을 퀴즈로 복습해보세요.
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

        {!isFinished ? (
          <div>
            {/* Progress & Topic */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-3">
              <span className="bg-amber-950 text-amber-300 border border-amber-800 px-2.5 py-0.5 rounded-full">
                주제: {currentQ.curriculumTopic}
              </span>
              <span>
                문제 {currentIndex + 1} / {QUIZ_QUESTIONS.length}
              </span>
            </div>

            {/* Question Text */}
            <h4 className="text-base font-bold text-white mb-4 leading-relaxed">
              {currentQ.question}
            </h4>

            {/* Diagram Concept Box if available */}
            {currentQ.diagramConcept && (
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-amber-300 font-medium mb-4 flex items-center gap-2">
                <span>💡 [전술 핵심]:</span>
                <span>{currentQ.diagramConcept}</span>
              </div>
            )}

            {/* Options List */}
            <div className="space-y-2 mb-5">
              {currentQ.options.map((optionText, idx) => {
                let btnStyle =
                  'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800';

                if (isAnswered) {
                  if (idx === currentQ.correctIndex) {
                    btnStyle = 'bg-emerald-950 border-emerald-500 text-emerald-300 font-bold';
                  } else if (idx === selectedOption) {
                    btnStyle = 'bg-rose-950 border-rose-500 text-rose-300 font-bold';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{optionText}</span>
                    {isAnswered && idx === currentQ.correctIndex && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Next */}
            {isAnswered && (
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 mb-4 animate-fade-in">
                <h5 className="text-xs font-bold text-emerald-400 mb-1">정답 해설 및 체육 개념</h5>
                <p className="text-xs text-slate-300 leading-relaxed mb-3">{currentQ.explanation}</p>

                <button
                  onClick={handleNext}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1 shadow-lg transition"
                >
                  <span>{currentIndex < QUIZ_QUESTIONS.length - 1 ? '다음 문제' : '퀴즈 결과 보기'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Finished Screen */
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 font-black text-3xl flex items-center justify-center mx-auto mb-3 shadow-xl">
              🏆
            </div>
            <h4 className="text-xl font-bold text-white mb-1">퀴즈 도전 완료!</h4>
            <p className="text-sm text-slate-300 mb-4">
              총 {QUIZ_QUESTIONS.length}문제 중 <span className="font-bold text-amber-400">{score}개</span>의 정답을 맞혔습니다.
            </p>

            <div className="flex items-center justify-center space-x-3">
              <button
                onClick={handleRestart}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition border border-slate-700"
              >
                <RotateCcw className="w-4 h-4" /> 다시 도전
              </button>
              <button
                onClick={onClose}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs shadow-lg transition"
              >
                확인
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
