import React, { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Check, Trash2, ExternalLink, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';
import { getStoredAiKey, setStoredAiKey, removeStoredAiKey } from '../utils/aiKey';
import { callGemini } from '../utils/geminiClient';
import { soundManager } from '../utils/audio';

interface ApiKeyModalProps {
  onClose: () => void;
  onKeyChanged?: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onClose, onKeyChanged }) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [hasSavedKey, setHasSavedKey] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    const savedKey = getStoredAiKey();
    if (savedKey) {
      setApiKey(savedKey);
      setHasSavedKey(true);
    }
  }, []);

  const handleSave = () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setStatusMessage({ type: 'error', text: 'Gemini API 키를 입력해주세요.' });
      return;
    }

    setStoredAiKey(trimmed);
    setHasSavedKey(true);
    setStatusMessage({ type: 'success', text: 'API 키가 성공적으로 저장되었습니다! (내 브라우저에만 저장됨)' });
    soundManager.playClick();
    if (onKeyChanged) onKeyChanged();
  };

  const handleRemove = () => {
    removeStoredAiKey();
    setApiKey('');
    setHasSavedKey(false);
    setStatusMessage({ type: 'info', text: '저장된 API 키가 삭제되었습니다.' });
    soundManager.playClick();
    if (onKeyChanged) onKeyChanged();
  };

  const handleTestKey = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setStatusMessage({ type: 'error', text: '테스트할 API 키를 먼저 입력하세요.' });
      return;
    }

    setIsTesting(true);
    setStatusMessage({ type: 'info', text: 'Gemini 3.6 Flash 모델과 연결 확인 중...' });

    try {
      // Temporarily store to test
      setStoredAiKey(trimmed);
      const reply = await callGemini('안녕하세요! 축구 전술 시뮬레이터와 연결되었습니다. 한 줄로 짧게 인사를 건네주세요.');
      setStatusMessage({ type: 'success', text: `연결 성공! AI 응답: "${reply}"` });
      setHasSavedKey(true);
      if (onKeyChanged) onKeyChanged();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'API 키 검증 실패. 올바른 Gemini API 키인지 확인하세요.' });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl animate-fade-in relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                AI 키 설정 (Gemini API)
              </h3>
              <p className="text-xs text-slate-400">
                체육 수업 AI 전술 코칭 기능을 활성화하기 위한 개인 키 등록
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

        {/* Security Reassurance Banner */}
        <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-3.5 mb-5 text-xs text-emerald-200 flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-bold text-emerald-300">안심 보안 안내: </span>
            입력하신 API 키는 외부 서버로 전송되지 않으며, **오직 본인의 브라우저(localStorage)**에만 안전하게 저장됩니다.
          </div>
        </div>

        {/* Status Alert if Key is Missing or Saved */}
        {hasSavedKey ? (
          <div className="bg-emerald-900/30 border border-emerald-600/40 rounded-xl p-3 mb-4 flex items-center justify-between text-xs text-emerald-300">
            <span className="flex items-center gap-1.5 font-semibold">
              <Check className="w-4 h-4 text-emerald-400" />
              API 키가 등록되어 있습니다. (AI 기능 이용 가능)
            </span>
            <span className="text-[10px] bg-emerald-950 px-2 py-0.5 rounded text-emerald-400 border border-emerald-800">
              저장됨
            </span>
          </div>
        ) : (
          <div className="bg-amber-950/40 border border-amber-500/30 rounded-xl p-3 mb-4 flex items-center gap-2 text-xs text-amber-300">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>AI 키를 먼저 넣어 주시면 AI 전술 피드백 및 코치 질의응답을 사용할 수 있습니다.</span>
          </div>
        )}

        {/* Form Inputs */}
        <div className="space-y-4 mb-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Google Gemini API Key
            </label>
            <div className="relative flex items-center">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 text-slate-400 hover:text-slate-200"
                title={showKey ? '숨기기' : '보기'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* External Key Issuance Link */}
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">무료 Gemini API 키가 없으신가요?</span>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 transition underline decoration-amber-500/50"
            >
              <span>API 키 무료 발급받기</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Inline Feedback Message */}
        {statusMessage && (
          <div
            className={`p-3 rounded-xl text-xs font-medium mb-5 leading-relaxed ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950 border border-emerald-600/40 text-emerald-300'
                : statusMessage.type === 'error'
                ? 'bg-rose-950 border border-rose-600/40 text-rose-300'
                : 'bg-slate-800 border border-slate-700 text-slate-200'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-800">
          {hasSavedKey && (
            <button
              onClick={handleRemove}
              className="flex items-center space-x-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3.5 py-2 rounded-xl text-xs font-bold transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>키 지우기</span>
            </button>
          )}

          <div className="flex items-center space-x-2 ml-auto">
            <button
              onClick={handleTestKey}
              disabled={isTesting || !apiKey.trim()}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isTesting ? '테스트 중...' : '연결 테스트'}</span>
            </button>

            <button
              onClick={handleSave}
              className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-emerald-900/30 transition"
            >
              <Check className="w-4 h-4" />
              <span>저장하기</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
