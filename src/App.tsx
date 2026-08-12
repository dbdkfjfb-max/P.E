import React, { useState, useEffect } from 'react';
import {
  Scenario,
  RouteStep,
  DefenderPreset,
  SimulationResult,
  StudentProgress,
} from './types';
import { SCENARIOS } from './data/scenarios';
import {
  loadStudentProgress,
  updateProgressAfterSimulation,
  saveTacticToLocal,
} from './utils/storage';
import { Header } from './components/Header';
import { ScenarioSelector } from './components/ScenarioSelector';
import { TacticalBoard } from './components/TacticalBoard';
import { SimulationCanvas } from './components/SimulationCanvas';
import { FeedbackPanel } from './components/FeedbackPanel';
import { ProgressModal } from './components/ProgressModal';
import { ShareModal } from './components/ShareModal';
import { QuizModal } from './components/QuizModal';
import { SoccerStrategyGuideModal } from './components/SoccerStrategyGuideModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { AiCoachModal } from './components/AiCoachModal';

export default function App() {
  const [progress, setProgress] = useState<StudentProgress>(loadStudentProgress());
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(SCENARIOS[0]);

  // Simulation execution state
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [currentCustomSteps, setCurrentCustomSteps] = useState<RouteStep[]>([]);
  const [chosenDefense, setChosenDefense] = useState<DefenderPreset>(
    SCENARIOS[0].defenderPresets[0]
  );
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(
    null
  );

  // Modals state
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);
  const [showProgressModal, setShowProgressModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [showQuizModal, setShowQuizModal] = useState<boolean>(false);
  const [showSoccerGuideModal, setShowSoccerGuideModal] = useState<boolean>(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);
  const [showAiCoachModal, setShowAiCoachModal] = useState<boolean>(false);

  // Reload progress state when updated
  const handleProgressUpdate = (updated: StudentProgress) => {
    setProgress(updated);
  };

  // Launch Simulation from Board
  const handleRunSimulation = (
    steps: RouteStep[],
    defense: DefenderPreset
  ) => {
    setCurrentCustomSteps(steps);
    setChosenDefense(defense);
    setIsSimulating(true);
  };

  // Callback when Simulation Finishes
  const handleFinishSimulation = (result: SimulationResult) => {
    setSimulationResult(result);

    // Update local storage progress
    const updated = updateProgressAfterSimulation(
      selectedScenario.id,
      selectedScenario.sport,
      result.success
    );
    setProgress(updated);

    // Show Feedback Modal after short delay or immediately
    setShowFeedbackModal(true);
  };

  // Save Tactic
  const handleSaveTactic = (steps: RouteStep[], defenseId: string) => {
    const tacticObj = {
      id: `tactic_${Date.now()}`,
      scenarioId: selectedScenario.id,
      title: `${selectedScenario.title} 맞춤 전술`,
      createdAt: new Date().toLocaleDateString('ko-KR'),
      offenseRoutes: steps.map((s) => ({
        playerId: s.playerId,
        path: [s.from, s.to],
        action: s.action,
      })),
      defensePresetId: defenseId,
      lastSuccessRate: 100,
    };
    const updated = saveTacticToLocal(tacticObj);
    setProgress(updated);
  };

  // Import friend's strategy
  const handleImportTactic = (importedSteps: RouteStep[]) => {
    setCurrentCustomSteps(importedSteps);
    // Find scenario matching if needed or update board
  };

  // Select Next Scenario
  const handleNextScenario = () => {
    setShowFeedbackModal(false);
    const currentIndex = SCENARIOS.findIndex((s) => s.id === selectedScenario.id);
    const nextIndex = (currentIndex + 1) % SCENARIOS.length;
    setSelectedScenario(SCENARIOS[nextIndex]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Application Header Bar */}
      <Header
        progress={progress}
        onProgressUpdate={handleProgressUpdate}
        onOpenProgressModal={() => setShowProgressModal(true)}
        onOpenQuizModal={() => setShowQuizModal(true)}
        onOpenSoccerGuideModal={() => setShowSoccerGuideModal(true)}
        onOpenApiKeyModal={() => setShowApiKeyModal(true)}
        onOpenAiCoachModal={() => setShowAiCoachModal(true)}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Scenario Category & Card Picker */}
        <ScenarioSelector
          completedScenarioIds={progress.completedScenarioIds}
          selectedScenario={selectedScenario}
          onSelectScenario={(sc) => setSelectedScenario(sc)}
        />

        {/* Tactical Strategy Board */}
        <TacticalBoard
          scenario={selectedScenario}
          onRunSimulation={handleRunSimulation}
          onSaveTactic={handleSaveTactic}
          onOpenShareModal={(steps) => {
            setCurrentCustomSteps(steps);
            setShowShareModal(true);
          }}
        />
      </main>

      {/* Animated 2D Simulation Modal */}
      {isSimulating && (
        <SimulationCanvas
          scenario={selectedScenario}
          steps={currentCustomSteps}
          defensePreset={chosenDefense}
          onFinishSimulation={handleFinishSimulation}
          onClose={() => setIsSimulating(false)}
        />
      )}

      {/* Educational Feedback Modal */}
      {showFeedbackModal && simulationResult && (
        <FeedbackPanel
          scenario={selectedScenario}
          result={simulationResult}
          onRetry={() => {
            setShowFeedbackModal(false);
            setIsSimulating(true);
          }}
          onNextScenario={handleNextScenario}
          onClose={() => setShowFeedbackModal(false)}
          onOpenApiKeyModal={() => setShowApiKeyModal(true)}
        />
      )}

      {/* Student Progress Modal */}
      {showProgressModal && (
        <ProgressModal
          progress={progress}
          onClose={() => setShowProgressModal(false)}
        />
      )}

      {/* Strategy Share & Import Modal */}
      {showShareModal && (
        <ShareModal
          scenario={selectedScenario}
          currentSteps={currentCustomSteps}
          onImportTactic={handleImportTactic}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {/* Tactical Quiz Modal */}
      {showQuizModal && (
        <QuizModal
          onCompleteQuiz={(score) => {
            if (score >= 3) {
              const updated = {
                ...progress,
                earnedBadges: Array.from(new Set([...progress.earnedBadges, '퀴즈_박사'])),
              };
              setProgress(updated);
            }
          }}
          onClose={() => setShowQuizModal(false)}
        />
      )}

      {/* Soccer Strategy Guide Modal */}
      {showSoccerGuideModal && (
        <SoccerStrategyGuideModal
          onClose={() => setShowSoccerGuideModal(false)}
        />
      )}

      {/* Gemini API Key Settings Modal */}
      {showApiKeyModal && (
        <ApiKeyModal
          onClose={() => setShowApiKeyModal(false)}
        />
      )}

      {/* AI Tactical Coach Q&A Modal */}
      {showAiCoachModal && (
        <AiCoachModal
          onClose={() => setShowAiCoachModal(false)}
          onOpenApiKeyModal={() => setShowApiKeyModal(true)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-4 text-center text-xs text-slate-500">
        <p>체육 수업 전술 전략 시뮬레이터 • 초·중·고 체육과 경쟁 영역 교육용 디지털 교구</p>
        <p className="text-[11px] text-slate-600 mt-0.5">
          학생 개인정보를 수집하지 않으며 모든 전술과 현황은 기기에 안전하게 보관됩니다.
        </p>
      </footer>
    </div>
  );
}
