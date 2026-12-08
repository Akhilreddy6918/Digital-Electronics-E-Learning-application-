import React, { useState } from 'react';
import { UnitId } from './types/digitalElectronics';
import { Navbar, AppView } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { PdfNotesViewer } from './components/PdfNotesViewer';
import { CircuitSimulator } from './components/CircuitSimulator';
import { YouTubeVideoLibrary } from './components/YouTubeVideoLibrary';
import { QuizModule } from './components/QuizModule';
import { PyqModule } from './components/PyqModule';
import { ReferenceBooksModule } from './components/ReferenceBooksModule';
import { ChartSheetModal, ChartType } from './components/ChartSheetModal';
import { HandWrittenNotesViewer } from './components/HandWrittenNotesViewer';
import { StudentProgressView } from './components/StudentProgressView';
import { AiTutorDrawer } from './components/AiTutorDrawer';
import {
  NotificationCenterDrawer,
  ToastNotificationStack
} from './components/NotificationCenterDrawer';
import { AuthGateScreen } from './components/AuthGateScreen';
import { AiBitmojiHelper } from './components/AiBitmojiHelper';
import { useLearning } from './contexts/LearningContext';

export default function App() {
  const { authReady, isAuthenticated } = useLearning();
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedCircuitId, setSelectedCircuitId] = useState<string>('gate-and');
  const [selectedHandwrittenUnitId, setSelectedHandwrittenUnitId] = useState<string>('unit-1');
  const [selectedNotesSectionId, setSelectedNotesSectionId] = useState<string>('sec-u1-1');
  const [notesSearchQuery, setNotesSearchQuery] = useState<string>('');
  const [selectedQuizUnit, setSelectedQuizUnit] = useState<UnitId | undefined>(undefined);
  const [isChartModalOpen, setIsChartModalOpen] = useState<boolean>(false);
  const [chartModalInitial, setChartModalInitial] = useState<ChartType>('flipflops');

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#040B1B] text-blue-100 flex items-center justify-center font-sans text-sm">
        Loading your learning workspace...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <AuthGateScreen />
        <ToastNotificationStack onNavigateView={() => {}} />
      </>
    );
  }

  const navigateToView = (view: AppView, subId?: string) => {
    if (view === 'handwritten' && subId) {
      setSelectedHandwrittenUnitId(subId);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Global search handler from Dashboard
  const handleGlobalSearch = (query: string) => {
    setNotesSearchQuery(query);
    setActiveView('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Launch Simulator with specific circuit
  const handleOpenCircuit = (circuitId: string) => {
    setSelectedCircuitId(circuitId);
    setActiveView('simulator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Open Notes for a specific section
  const handleOpenNotesSection = (sectionIdOrUnit: string) => {
    if (sectionIdOrUnit.startsWith('sec-')) {
      setSelectedNotesSectionId(sectionIdOrUnit);
    }
    setActiveView('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Watch video by sequence number
  const handleWatchVideo = (_seqNo: number) => {
    setActiveView('videos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans bg-[#040B1B] text-slate-100 selection:bg-sky-500 selection:text-white">
      {/* Top Bar Navigation */}
      <Navbar
        activeView={activeView}
        setActiveView={view => navigateToView(view)}
        onOpenChartModal={() => {
          setChartModalInitial('flipflops');
          setIsChartModalOpen(true);
        }}
      />

      {/* Main View Router */}
      <main className="flex-1 w-full min-w-0">
        {activeView === 'dashboard' && (
          <Dashboard
            onNavigate={navigateToView}
            onOpenCircuit={handleOpenCircuit}
            onWatchVideo={handleWatchVideo}
            onSearchGlobal={handleGlobalSearch}
            onOpenChartModal={() => {
              setChartModalInitial('flipflops');
              setIsChartModalOpen(true);
            }}
          />
        )}

        {activeView === 'progress' && (
          <StudentProgressView onNavigateView={navigateToView} />
        )}

        {activeView === 'handwritten' && (
          <HandWrittenNotesViewer
            key={selectedHandwrittenUnitId}
            initialUnitId={selectedHandwrittenUnitId}
            onNavigateToSimulator={handleOpenCircuit}
          />
        )}

        {activeView === 'notes' && (
          <PdfNotesViewer
            initialSectionId={selectedNotesSectionId}
            initialSearchQuery={notesSearchQuery}
            onLaunchSimulator={handleOpenCircuit}
            onWatchVideo={handleWatchVideo}
            onOpenHandwritten={() => navigateToView('handwritten')}
            onOpenQuiz={uId => {
              setSelectedQuizUnit(uId);
              navigateToView('quizzes');
            }}
          />
        )}

        {activeView === 'simulator' && (
          <CircuitSimulator
            initialCircuitId={selectedCircuitId}
            onOpenNotes={handleOpenNotesSection}
            onWatchVideo={handleWatchVideo}
          />
        )}

        {activeView === 'videos' && (
          <div className="py-6">
            <YouTubeVideoLibrary
              onOpenNotes={handleOpenNotesSection}
              onOpenSimulator={handleOpenCircuit}
              onOpenQuiz={uId => {
                setSelectedQuizUnit(uId);
                navigateToView('quizzes');
              }}
            />
          </div>
        )}

        {activeView === 'quizzes' && (
          <div className="py-6">
            <QuizModule
              initialUnitId={selectedQuizUnit}
              onOpenNotes={() => navigateToView('notes')}
            />
          </div>
        )}

        {activeView === 'pyq' && (
          <div className="py-6">
            <PyqModule onOpenNotes={() => navigateToView('notes')} />
          </div>
        )}

        {activeView === 'books' && (
          <div className="py-6">
            <ReferenceBooksModule onOpenNotes={() => navigateToView('notes')} />
          </div>
        )}
      </main>

      {/* Footer */}
      {activeView !== 'notes' && activeView !== 'simulator' && (
        <footer className="bg-[#071430] border-t border-blue-900/60 text-blue-200/80 py-10 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
            <div>
              <span className="text-white font-bold text-sm block">
                Digital Electronics E-Learning Platform
              </span>
              <p className="text-blue-300/75 mt-1">
                AI Bitmoji Helper, Saved Student Progress Tracking, Alert Notifications, HandWritten Notes, 228 Lectures, Simulator &amp; 5-Year PYQs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-blue-200 font-medium">
              <button onClick={() => navigateToView('progress')} className="text-emerald-300 hover:text-emerald-200 font-bold cursor-pointer">Student Progress</button>
              <button onClick={() => navigateToView('handwritten')} className="text-amber-300 hover:text-amber-200 font-bold cursor-pointer">HandWritten Notes</button>
              <button onClick={() => navigateToView('notes')} className="hover:text-white cursor-pointer">PDF Notes</button>
              <button onClick={() => navigateToView('simulator')} className="hover:text-white cursor-pointer">Circuit Simulator</button>
              <button onClick={() => navigateToView('videos')} className="hover:text-white cursor-pointer">228 Videos</button>
              <button onClick={() => navigateToView('quizzes')} className="hover:text-white cursor-pointer">Quizzes</button>
              <button onClick={() => navigateToView('pyq')} className="hover:text-white cursor-pointer">PYQ (2020–2024)</button>
              <button onClick={() => navigateToView('books')} className="hover:text-white cursor-pointer">Reference Books</button>
            </div>
          </div>
        </footer>
      )}

      {/* Global Engineering Chart Sheets Modal */}
      <ChartSheetModal
        isOpen={isChartModalOpen}
        onClose={() => setIsChartModalOpen(false)}
        initialChart={chartModalInitial}
        onSimulateCircuit={handleOpenCircuit}
      />

      {/* Always-On Floating AI Helper Bitmoji (Opens AI Tutor Chatbot) */}
      <AiBitmojiHelper activeViewLabel={activeView} />

      {/* Global AI Tutor Slide-Over Drawer */}
      <AiTutorDrawer />

      {/* Global Notification Center Drawer & Live Alert Toasts */}
      <NotificationCenterDrawer onNavigateView={view => navigateToView(view as AppView)} />
      <ToastNotificationStack onNavigateView={view => navigateToView(view as AppView)} />
    </div>
  );
}
