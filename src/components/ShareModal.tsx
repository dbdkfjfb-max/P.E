import React, { useState } from 'react';
import { RouteStep, Scenario, SportType, ShareDataPayload } from '../types';
import { createSharePayload, encodeShareData, decodeShareData } from '../utils/storage';
import { Share2, Copy, Check, ShieldAlert, Download, Sparkles, FileCode } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface ShareModalProps {
  scenario: Scenario;
  currentSteps: RouteStep[];
  onImportTactic: (importedSteps: RouteStep[]) => void;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  scenario,
  currentSteps,
  onImportTactic,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [copied, setCopied] = useState<boolean>(false);
  const [importCode, setImportCode] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importedDataPreview, setImportedDataPreview] = useState<ShareDataPayload | null>(null);

  // Generate share payload
  const sharePayload = createSharePayload(
    scenario.id,
    scenario.title,
    scenario.sport,
    `${scenario.title} 맞춤 전술`,
    currentSteps.map((s) => ({
      playerId: s.playerId,
      path: [s.from, s.to],
      action: s.action,
    }))
  );

  const encodedCode = encodeShareData(sharePayload);

  const handleCopyCode = () => {
    soundManager.playSuccess();
    navigator.clipboard.writeText(encodedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleVerifyImport = () => {
    soundManager.playClick();
    setImportError(null);
    const decoded = decodeShareData(importCode);
    if (!decoded) {
      setImportError('올바르지 않은 전술 코드 형태입니다. 코드를 다시 확인해주세요.');
      setImportedDataPreview(null);
    } else {
      setImportedDataPreview(decoded);
    }
  };

  const handleApplyImport = () => {
    if (!importedDataPreview) return;
    soundManager.playSuccess();

    // Convert import payload back to RouteSteps
    const reconstructedSteps: RouteStep[] = [];
    importedDataPreview.offenseRoutes.forEach((route) => {
      if (route.path.length >= 2) {
        reconstructedSteps.push({
          playerId: route.playerId,
          from: route.path[0],
          to: route.path[1],
          action: (route.action as RouteStep['action']) || 'move',
          durationSec: 1.2,
        });
      }
    });

    onImportTactic(reconstructedSteps);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl my-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center text-xl font-black">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">친구와 전략 공유 및 비교</h3>
              <p className="text-xs text-slate-400">나만의 전술 코드를 복사하거나 친구의 코드를 불러오세요.</p>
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

        {/* Tab Switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 mb-5">
          <button
            onClick={() => {
              soundManager.playClick();
              setActiveTab('export');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
              activeTab === 'export'
                ? 'bg-sky-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            내 전술 공유 코드 내보내기
          </button>
          <button
            onClick={() => {
              soundManager.playClick();
              setActiveTab('import');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
              activeTab === 'import'
                ? 'bg-sky-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            친구 전술 코드 불러오기
          </button>
        </div>

        {/* EXPORT TAB */}
        {activeTab === 'export' && (
          <div className="space-y-4">
            {/* MANDATORY CLEAR TRANSPARENT PREVIEW OF SHARED DATA */}
            <div className="bg-sky-950/40 border border-sky-500/30 rounded-2xl p-4 text-xs">
              <h4 className="font-bold text-sky-300 flex items-center gap-1.5 mb-2">
                <ShieldAlert className="w-4 h-4 text-sky-400" />
                공유 데이터 세부 미리보기 (개인정보 포함 없음)
              </h4>
              <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
                <li>
                  <span className="font-bold text-white">시나리오:</span> {sharePayload.scenarioTitle}
                </li>
                <li>
                  <span className="font-bold text-white">스포츠 종목:</span> {sharePayload.sport}
                </li>
                <li>
                  <span className="font-bold text-white">포함 좌표 수:</span> {sharePayload.offenseRoutes.length}개 이동 단계
                </li>
                <li>
                  <span className="font-bold text-emerald-400">보안 보장:</span> 학생 이름, 학번, 학교 등 어떠한 개인정보도 전혀 포함되지 않습니다.
                </li>
              </ul>
            </div>

            {/* Generated Code Display */}
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">
                생성된 맞춤 전술 코드
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={encodedCode}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-sky-300 focus:outline-none"
                />
                <button
                  onClick={handleCopyCode}
                  className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1 transition shadow-md"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? '복사됨!' : '코드 복사'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* IMPORT TAB */}
        {activeTab === 'import' && (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">
                친구가 공유한 전술 코드를 붙여넣으세요
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="예: eyJ2ZXJzaW9uIjoiMS4wIi..."
                  value={importCode}
                  onChange={(e) => setImportCode(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none font-mono"
                />
                <button
                  onClick={handleVerifyImport}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition border border-slate-700"
                >
                  코드 검증
                </button>
              </div>
            </div>

            {importError && (
              <p className="text-xs text-rose-400 font-bold bg-rose-950/50 p-2.5 rounded-xl border border-rose-800">
                {importError}
              </p>
            )}

            {importedDataPreview && (
              <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-4 text-xs">
                <h4 className="font-bold text-emerald-300 flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  감지된 친구의 전술 정보
                </h4>
                <div className="space-y-1 text-slate-300 text-[11px] mb-3">
                  <p>
                    <span className="font-bold text-white">시나리오:</span> {importedDataPreview.scenarioTitle}
                  </p>
                  <p>
                    <span className="font-bold text-white">전술명:</span> {importedDataPreview.tacticName}
                  </p>
                  <p>
                    <span className="font-bold text-white">생성일:</span> {importedDataPreview.createdDate}
                  </p>
                </div>

                <button
                  onClick={handleApplyImport}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-2 rounded-xl text-xs shadow-lg transition"
                >
                  이 전술을 내 보드에 불러와 시뮬레이션하기 ▶
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
