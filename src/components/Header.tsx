import React, { useState } from 'react';
import { Trophy, Volume2, VolumeX, Shield, Award, HelpCircle, Edit3, Check, BookOpen, Key, Sparkles, Bot } from 'lucide-react';
import { StudentProgress } from '../types';
import { soundManager } from '../utils/audio';
import { saveStudentProgress } from '../utils/storage';
import { hasStoredAiKey } from '../utils/aiKey';

interface HeaderProps {
  progress: StudentProgress;
  onProgressUpdate: (updated: StudentProgress) => void;
  onOpenProgressModal: () => void;
  onOpenQuizModal: () => void;
  onOpenSoccerGuideModal: () => void;
  onOpenApiKeyModal: () => void;
  onOpenAiCoachModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  progress,
  onProgressUpdate,
  onOpenProgressModal,
  onOpenQuizModal,
  onOpenSoccerGuideModal,
  onOpenApiKeyModal,
  onOpenAiCoachModal,
}) => {
  const [isMuted, setIsMuted] = useState(soundManager.getMuted());
  const [isEditingNick, setIsEditingNick] = useState(false);
  const [nickInput, setNickInput] = useState(progress.nickname);
  const [showPrivacyTooltip, setShowPrivacyTooltip] = useState(false);

  const keyConfigured = hasStoredAiKey();

  const toggleSound = () => {
    const nextState = !isMuted;
    soundManager.setMuted(nextState);
    setIsMuted(nextState);
    if (!nextState) soundManager.playClick();
  };

  const handleSaveNickname = () => {
    const cleanNick = nickInput.trim() || '즐거운체육인';
    const updated = { ...progress, nickname: cleanNick };
    saveStudentProgress(updated);
    onProgressUpdate(updated);
    setIsEditingNick(false);
    soundManager.playClick();
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* App Title & Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-md shadow-emerald-900/30 text-xl">
            ⚽
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
              축구형 게임 전략 적용 시뮬레이터
              <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-medium hidden sm:inline-block">
                체육과 교육과정
              </span>
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              축구 및 풋살 게임에서 활용하는 공격·수비 전술 방안을 직접 구성하고 2D 시뮬레이션으로 실행해보세요!
            </p>
          </div>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center space-x-2 sm:space-x-3 text-sm">
          {/* AI Key Settings Button */}
          <button
            onClick={onOpenApiKeyModal}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm border ${
              keyConfigured
                ? 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-amber-500 text-slate-950 hover:bg-amber-400 border-amber-400 font-extrabold animate-pulse'
            }`}
            title="Google Gemini AI 키 설정"
          >
            <Key className="w-3.5 h-3.5" />
            <span>AI 키 설정</span>
            {keyConfigured && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block ml-0.5" title="키 등록됨" />
            )}
          </button>

          {/* AI Tactical Coach Button */}
          <button
            onClick={onOpenAiCoachModal}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-teal-500/20 to-emerald-500/20 hover:from-teal-500/30 hover:to-emerald-500/30 border border-teal-500/40 text-teal-200 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"
            title="AI 전술 코치 질의응답"
          >
            <Bot className="w-3.5 h-3.5 text-teal-300" />
            <span className="hidden sm:inline">AI 전술 코치</span>
          </button>

          {/* Soccer Strategy Guide Button */}
          <button
            onClick={onOpenSoccerGuideModal}
            className="flex items-center space-x-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"
            title="축구형 게임 전략 적용 방안 가이드"
          >
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">전략 가이드</span>
          </button>

          {/* Student Nickname Badge (No Real Name Required) */}
          <div className="relative">
            {isEditingNick ? (
              <div className="flex items-center space-x-1 bg-slate-800 border border-emerald-500/50 rounded-lg px-2 py-1">
                <input
                  type="text"
                  maxLength={10}
                  value={nickInput}
                  onChange={(e) => setNickInput(e.target.value)}
                  placeholder="별명 입력"
                  className="w-20 sm:w-28 bg-transparent text-xs text-white focus:outline-none"
                  autoFocus
                />
                <button
                  onClick={handleSaveNickname}
                  className="p-1 text-emerald-400 hover:text-emerald-300 rounded"
                  title="저장"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditingNick(true)}
                className="flex items-center space-x-1.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 transition"
                title="별명 변경 (학생 이름/학번 불필요)"
              >
                <span className="text-emerald-400 font-semibold">닉네임:</span>
                <span className="font-bold max-w-[80px] sm:max-w-[120px] truncate">{progress.nickname}</span>
                <Edit3 className="w-3 h-3 text-slate-400" />
              </button>
            )}
          </div>

          {/* Privacy Protection Indicator */}
          <div className="relative">
            <button
              onClick={() => setShowPrivacyTooltip(!showPrivacyTooltip)}
              className="flex items-center space-x-1 bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 hover:bg-emerald-900/60 px-2.5 py-1.5 rounded-lg text-xs font-medium transition"
              title="개인정보 안심 안내"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">개인정보 보호</span>
            </button>

            {showPrivacyTooltip && (
              <div className="absolute right-0 mt-2 w-64 p-3 bg-slate-800 border border-emerald-500/40 rounded-xl shadow-2xl text-xs text-slate-300 z-50">
                <p className="font-bold text-emerald-400 mb-1 flex items-center gap-1">
                  <Shield className="w-4 h-4" /> 안심 개인정보 안내
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                  <li>학생 이름이나 학번을 수집하지 않습니다.</li>
                  <li>모든 전략 및 학습 진행 상황은 기기(내 브라우저)에만 저장됩니다.</li>
                  <li>공유 기능 이용 시 전략 데이터만 추출됩니다.</li>
                </ul>
                <button
                  onClick={() => setShowPrivacyTooltip(false)}
                  className="mt-2 w-full text-center py-1 bg-slate-700 hover:bg-slate-600 rounded text-slate-200 font-semibold"
                >
                  확인함
                </button>
              </div>
            )}
          </div>

          {/* Tactical Quiz Mode Button */}
          <button
            onClick={onOpenQuizModal}
            className="flex items-center space-x-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold transition"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">전술 퀴즈</span>
          </button>

          {/* Student Progress & Badges */}
          <button
            onClick={onOpenProgressModal}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"
          >
            <Award className="w-3.5 h-3.5 text-slate-950" />
            <span>학습 현황</span>
            <span className="bg-slate-950/20 px-1.5 py-0.5 rounded text-[10px]">
              {progress.earnedBadges.length}개 배지
            </span>
          </button>

          {/* Mute Sound Button */}
          <button
            onClick={toggleSound}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
            title={isMuted ? '음소거 해제' : '음소거'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </div>
    </header>
  );
};
