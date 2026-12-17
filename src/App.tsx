import React, { useState, useEffect } from 'react';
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
import { ProfileView } from './components/ProfileView';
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
  const [viewHistory, setViewHistory] = useState<AppView[]>([]);
  const [selectedCircuitId, setSelectedCircuitId] = useState<string>('gate-and');
  const [selectedHandwrittenUnitId, setSelectedHandwrittenUnitId] = useState<string>('unit-1');
  const [selectedNotesSectionId, setSelectedNotesSectionId] = useState<string>('sec-u1-1');
  const [notesSearchQuery, setNotesSearchQuery] = useState<string>('');
  const [selectedQuizUnit, setSelectedQuizUnit] = useState<UnitId | undefined>(undefined);
  const [isChartModalOpen, setIsChartModalOpen] = useState<boolean>(false);
  const [chartModalInitial, setChartModalInitial] = useState<ChartType>('flipflops');

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const stateView = event.state?.appView as AppView | undefined;
      if (stateView) {
        setActiveView(stateView);
        setViewHistory(prev => prev.slice(0, -1));
      } else {
        setActiveView('dashboard');
        setViewHistory([]);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-700 dark:text-slate-300 flex items-center justify-center font-sans text-sm font-medium">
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

  const pushHistoryAndSwitch = (nextView: AppView) => {
    if (nextView !== activeView) {
      setViewHistory(prev => [...prev.slice(-24), activeView]);
      try {
        window.history.pushState({ appView: nextView }, '', `#${nextView}`);
      } catch {
        // ignore sandboxed history restrictions
      }
    }
    setActiveView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (viewHistory.length > 0) {
      const previousView = viewHistory[viewHistory.length - 1];
      setViewHistory(prev => prev.slice(0, -1));
      setActiveView(previousView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (activeView !== 'dashboard') {
      setActiveView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToView = (view: AppView, subId?: string) => {
    if (view === 'handwritten' && subId) {
      setSelectedHandwrittenUnitId(subId);
    }
    pushHistoryAndSwitch(view);
  };

  // Global search handler from Dashboard
  const handleGlobalSearch = (query: string) => {
    setNotesSearchQuery(query);
    pushHistoryAndSwitch('notes');
  };

  // Launch Simulator with specific circuit
  const handleOpenCircuit = (circuitId: string) => {
    setSelectedCircuitId(circuitId);
    pushHistoryAndSwitch('simulator');
  };

  // Open Notes for a specific section
  const handleOpenNotesSection = (sectionIdOrUnit: string) => {
    if (sectionIdOrUnit.startsWith('sec-')) {
      setSelectedNotesSectionId(sectionIdOrUnit);
    }
    pushHistoryAndSwitch('notes');
  };

  // Watch video by sequence number
  const handleWatchVideo = (_seqNo: number) => {
    pushHistoryAndSwitch('videos');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col font-sans bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white transition-colors duration-200">
      {/* Top Bar Navigation with Top-Left Back Button & Dark Mode Toggle */}
      <Navbar
        activeView={activeView}
        setActiveView={view => navigateToView(view)}
        canGoBack={viewHistory.length > 0 || activeView !== 'dashboard'}
        onGoBack={handleGoBack}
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

        {activeView === 'profile' && (
          <ProfileView onNavigateView={navigateToView} />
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
        <footer className="bg-white border-t border-slate-200 text-slate-600 py-10 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
            <div>
              <span className="text-slate-900 font-bold text-sm block">
                Digital Electronics E-Learning Platform
              </span>
              <p className="text-slate-500 mt-1">
                AI Bitmoji Helper, Saved Student Progress Tracking, Alert Notifications, HandWritten Notes, 228 Lectures, Simulator &amp; 5-Year PYQs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-slate-600 font-medium">
              <button onClick={() => navigateToView('profile')} className="text-blue-700 hover:text-blue-800 font-bold cursor-pointer">Profile</button>
              <button onClick={() => navigateToView('progress')} className="text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer">Student Progress</button>
              <button onClick={() => navigateToView('handwritten')} className="text-amber-700 hover:text-amber-800 font-bold cursor-pointer">HandWritten Notes</button>
              <button onClick={() => navigateToView('notes')} className="hover:text-blue-600 cursor-pointer">PDF Notes</button>
              <button onClick={() => navigateToView('simulator')} className="hover:text-blue-600 cursor-pointer">Circuit Simulator</button>
              <button onClick={() => navigateToView('videos')} className="hover:text-blue-600 cursor-pointer">228 Videos</button>
              <button onClick={() => navigateToView('quizzes')} className="hover:text-blue-600 cursor-pointer">Quizzes</button>
              <button onClick={() => navigateToView('pyq')} className="hover:text-blue-600 cursor-pointer">PYQ (2020–2024)</button>
              <button onClick={() => navigateToView('books')} className="hover:text-blue-600 cursor-pointer">Reference Books</button>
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
