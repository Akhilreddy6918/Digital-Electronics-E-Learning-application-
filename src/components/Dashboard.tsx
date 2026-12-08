import React, { useState } from 'react';
import {
  FileText,
  Video,
  HelpCircle,
  Zap,
  GraduationCap,
  BookOpen,
  ArrowRight,
  Search,
  Sparkles,
  Layers,
  PenTool,
  TrendingUp,
  Bell
} from 'lucide-react';
import { UNIT_OVERVIEWS } from '../data/deNotesData';
import { LogicGateSearchCard, isGateSearchQuery } from './LogicGateSearchModal';
import { LogicGateSymbol, SupportedGate } from './LogicGateSymbol';
import { useLearning } from '../contexts/LearningContext';

interface DashboardProps {
  onNavigate: (destination: 'notes' | 'handwritten' | 'videos' | 'quizzes' | 'simulator' | 'pyq' | 'books' | 'progress', unitOrSectionId?: string) => void;
  onOpenCircuit: (circuitId: string) => void;
  onWatchVideo: (seqNo: number) => void;
  onSearchGlobal: (query: string) => void;
  onOpenChartModal?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onNavigate,
  onOpenCircuit,
  onSearchGlobal,
  onOpenChartModal,
}) => {
  const [localSearch, setLocalSearch] = useState('');
  const {
    overallReadinessPercent,
    totalVideosCompleted,
    totalCircuitsTested,
    profile,
    unreadAlertsCount,
    openAiTutor,
    setIsNotificationsOpen
  } = useLearning();

  // Interactive Mini-Demo in the Hero/Spotlight
  const [demoInputA, setDemoInputA] = useState<number>(1);
  const [demoInputB, setDemoInputB] = useState<number>(0);
  const [demoGate, setDemoGate] = useState<SupportedGate>('AND');

  const computeDemoOutput = (gate: SupportedGate, a: number, b: number): number => {
    switch (gate) {
      case 'AND': return a & b;
      case 'OR': return a | b;
      case 'NOT': return a ? 0 : 1;
      case 'BUFFER': return a;
      case 'NAND': return (a & b) ? 0 : 1;
      case 'NOR': return (a | b) ? 0 : 1;
      case 'XOR': return a ^ b;
      case 'XNOR': return (a ^ b) ? 0 : 1;
      default: return 0;
    }
  };

  const demoOutput = computeDemoOutput(demoGate, demoInputA, demoInputB);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      onSearchGlobal(localSearch.trim());
    } else {
      onNavigate('notes');
    }
  };

  const quickSearchTopics = [
    'Karnaugh Map',
    'De Morgan Theorems',
    'JK Flip-Flop',
    'Full Adder',
    'Multiplexer 4:1',
    'Shift Registers',
    'Universal Gates'
  ];

  const stats = [
    { label: 'Syllabus Units', value: '5 Units', desc: 'JNTUH R18 / R22 Aligned' },
    { label: 'Searchable Topics', value: '28 Notes', desc: 'In-Depth Page View & Formulas' },
    { label: 'Video Catalog', value: '228 Lectures', desc: 'Step-by-Step Problem Solving' },
    { label: 'Virtual Breadboard', value: '12+ Circuits', desc: 'Real-Time Logic Gate Testing' },
    { label: 'University PYQs', value: '2020–2024', desc: '5-Year Past Examination Papers' }
  ];

  const modules = [
    {
      id: 'handwritten',
      title: 'HandWritten Notes',
      subtitle: 'All 5 Units · Student Notebook',
      description: 'Original handwritten classroom notes covering Units 1 to 5. Includes derivations, truth tables, K-map minimizations, Quine-McCluskey method, TTL/CMOS circuits, and PLDs.',
      icon: PenTool,
      badgeText: 'Handwritten Notes',
      actionText: 'Explore HandWritten Notes',
      iconBg: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
      subtitleColor: 'text-amber-300'
    },
    {
      id: 'notes',
      title: 'PDF Notes & Reader',
      subtitle: '5 Units · Instant Search Option',
      description: 'Comprehensive academic lecture notes organized across Units I to V with instant in-document keyword search, highlighted formulas, and printable pages.',
      icon: FileText,
      badgeText: 'Searchable Notes',
      actionText: 'Read Notes',
      iconBg: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
      subtitleColor: 'text-sky-300'
    },
    {
      id: 'simulator',
      title: 'Circuit Simulator',
      subtitle: 'Real-Time Logic Gates & Flip-Flops',
      description: 'Interactive virtual breadboard to toggle inputs (0/1), test gates (AND, OR, NAND, NOR, XOR), Full Adders, MUX, and Flip-Flops with live LEDs.',
      icon: Zap,
      badgeText: 'Interactive Canvas',
      actionText: 'Launch Simulator',
      iconBg: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
      subtitleColor: 'text-blue-300'
    },
    {
      id: 'videos',
      title: 'YouTube Video Library',
      subtitle: '228 Curated Syllabus Lectures',
      description: 'Complete 228-video catalog mapped unit-by-unit with direct YouTube links, concept explanations, and problem-solving walkthroughs.',
      icon: Video,
      badgeText: '228 Videos',
      actionText: 'Browse Video Lectures',
      iconBg: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
      subtitleColor: 'text-rose-300'
    },
    {
      id: 'quizzes',
      title: 'Chapter Assessment Quizzes',
      subtitle: '20 Dedicated Questions per Chapter',
      description: 'Strictly chapter-specific assessments (20 questions per chapter, 100 questions total) with instant score calculation, step-by-step rationales, and past university PYQs.',
      icon: HelpCircle,
      badgeText: '20 Qs per Chapter',
      actionText: 'Attempt Chapter Quiz',
      iconBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
      subtitleColor: 'text-emerald-300'
    },
    {
      id: 'pyq',
      title: 'Previous-Year Papers',
      subtitle: 'JNTUH 5-Year Archive (2020–2024)',
      description: 'Official university examination question papers for DLD / DSD (R18 & R22 regulations) with marks distributions and solution hints.',
      icon: GraduationCap,
      badgeText: '2020–2024 Archive',
      actionText: 'View PYQ Papers',
      iconBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
      subtitleColor: 'text-cyan-300'
    },
    {
      id: 'books',
      title: 'Reference Textbooks',
      subtitle: '4 Standard Recommended Books',
      description: 'Morris Mano, Thomas Floyd, Anand Kumar, and Kohavi/Jha with syllabus unit mappings, chapter indexes, and key reading tips.',
      icon: BookOpen,
      badgeText: '4 Prescribed Texts',
      actionText: 'Explore Textbooks',
      iconBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
      subtitleColor: 'text-indigo-300'
    }
  ];

  return (
    <div className="bg-[#040B1B] text-slate-100 pb-20 space-y-12">
      {/* Hero Section (Deep Dark Blue with Subtle Cobalt Ambient Lighting) */}
      <section className="bg-[#071430] text-white border-b border-blue-800/60 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.22),transparent_55%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(14,165,233,0.12),transparent_50%)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Description & Search */}
            <div className="lg:col-span-7 space-y-6 min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Digital Logic Design</span>
                <span aria-hidden="true">·</span>
                <span>Interactive Circuit Lab</span>
                <span aria-hidden="true">·</span>
                <span>AI Study Tutor</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight font-sans text-balance">
                Master Digital Electronics through Theory &amp; Live Simulation.
              </h1>

              <p className="text-base sm:text-lg text-blue-100/80 leading-relaxed font-normal max-w-2xl">
                A unified academic platform combining <strong className="text-white">HandWritten &amp; PDF Notes</strong>, an <strong className="text-white">Interactive Circuit Simulator</strong>, <strong className="text-white">228 Video Lectures</strong>, <strong className="text-white">Chapter Quizzes</strong>, and <strong className="text-white">5-Year JNTUH Papers</strong>.
              </p>

              {/* In-Document Search Form */}
              <form onSubmit={handleSearchSubmit} className="pt-1 space-y-3.5">
                <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-400" />
                    <input
                      type="text"
                      placeholder="Search any gate (AND, XOR, NAND) or topic (K-Map, Full Adder)..."
                      value={localSearch}
                      onChange={e => setLocalSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-[#050E24] border border-blue-800/70 hover:border-sky-500/70 focus:border-sky-400 rounded-xl text-sm text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500/40 shadow-inner"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap shadow-md cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search Notes</span>
                  </button>
                </div>

                {/* Quick Search Topics */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-blue-200/70">
                  <span className="font-medium mr-1">Quick topics:</span>
                  {quickSearchTopics.map(q => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setLocalSearch(q);
                        if (!isGateSearchQuery(q).isGate) {
                          onSearchGlobal(q);
                        }
                      }}
                      className="px-2.5 py-1 bg-[#0B1B3B] hover:bg-blue-600 hover:text-white border border-blue-800/60 rounded-lg text-blue-100/90 text-xs transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Primary Hero Actions (No Code Hub) */}
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('handwritten')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-all shadow-md cursor-pointer"
                    title="Open HandWritten Notes (Unit 1 to Unit 5)"
                  >
                    <PenTool className="w-4 h-4 text-slate-950" />
                    <span>HandWritten Notes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openAiTutor({ activeView: 'Dashboard', unitTitle: 'Digital Electronics' })}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                    title="Ask AI Tutor any Digital Electronics or study question"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Ask AI Tutor</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('progress')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0B1B3B] hover:bg-[#122958] text-emerald-300 border border-blue-800/70 text-xs font-bold transition-all cursor-pointer tabular-nums"
                    title="Track unit mastery, XP points, and exam readiness"
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span>Progress: {overallReadinessPercent}%</span>
                  </button>

                  {onOpenChartModal && (
                    <button
                      type="button"
                      onClick={onOpenChartModal}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#0B1B3B] hover:bg-[#122958] text-sky-200 border border-sky-500/40 text-xs font-bold transition-all cursor-pointer"
                      title="View Official Chart Sheets (Flip-Flops & Logic Gates)"
                    >
                      <Layers className="w-4 h-4 text-sky-400" />
                      <span>Engineering Charts</span>
                    </button>
                  )}
                </div>

                {/* 5 Original Unit Notes */}
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-blue-300/80 text-[11px] font-bold uppercase tracking-wider">Unit Wise Notes:</span>
                  {[
                    { id: 'unit-1', name: 'Unit 1', label: 'Number Systems' },
                    { id: 'unit-2', name: 'Unit 2', label: 'K-Maps & Logic' },
                    { id: 'unit-3', name: 'Unit 3', label: 'Combinational' },
                    { id: 'unit-4', name: 'Unit 4', label: 'Sequential' },
                    { id: 'unit-5', name: 'Unit 5', label: 'Memories & PLDs' }
                  ].map(u => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => onNavigate('handwritten', u.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#0B1B3B] hover:bg-[#132C5E] text-blue-100 hover:text-white border border-blue-800/60 transition-colors flex items-center gap-1.5 cursor-pointer font-semibold text-xs"
                      title={`Open ${u.name} HandWritten Notes`}
                    >
                      <span className="text-amber-300 font-bold">{u.name}</span>
                      <span className="text-[11px] text-blue-300/75 hidden sm:inline">· {u.label}</span>
                    </button>
                  ))}
                </div>
              </form>

              {isGateSearchQuery(localSearch).isGate && (
                <div className="pt-2 max-w-2xl">
                  <LogicGateSearchCard
                    matchedGate={isGateSearchQuery(localSearch).matchedGate}
                    onLaunchSimulator={onOpenCircuit}
                    onClose={() => setLocalSearch('')}
                  />
                </div>
              )}
            </div>

            {/* Right Column: Live Interactive Circuit Simulator Preview Box */}
            <div className="lg:col-span-5 min-w-0">
              <div className="bg-[#050E24] border border-blue-800/70 rounded-2xl p-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-blue-900/70 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-mono font-semibold text-blue-100">
                      Live Logic Gate Sandbox
                    </span>
                  </div>
                  <button
                    onClick={() => onOpenCircuit(`gate-${demoGate.toLowerCase()}`)}
                    className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Open Simulator</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Gate Selector Tabs */}
                <div className="flex items-center gap-1.5 mb-3 overflow-x-auto pb-1 text-xs">
                  {(['AND', 'OR', 'NOT', 'BUFFER', 'NAND', 'NOR', 'XOR', 'XNOR'] as const).map(gate => (
                    <button
                      key={gate}
                      onClick={() => setDemoGate(gate)}
                      className={`px-2 py-1 rounded-md font-mono text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        demoGate === gate
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-[#0B1B3B] text-blue-300/80 hover:text-white border border-blue-900/60'
                      }`}
                    >
                      {gate}
                    </button>
                  ))}
                </div>

                {/* Gate Visual Canvas */}
                <div className="bg-[#0B1B3B] rounded-xl p-3 border border-blue-800/60 flex flex-col items-center gap-3">
                  <div className="w-full flex items-center justify-center py-1">
                    <LogicGateSymbol
                      gate={demoGate}
                      inputA={demoInputA}
                      inputB={demoInputB}
                      output={demoOutput}
                      showLabels={false}
                      className="w-full max-w-[260px] h-auto"
                    />
                  </div>

                  {/* Interactive Input Toggle Buttons & Output */}
                  <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-blue-800/60 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setDemoInputA(demoInputA === 1 ? 0 : 1)}
                        className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-colors border cursor-pointer tabular-nums ${
                          demoInputA === 1
                            ? 'bg-rose-600 text-white border-rose-400'
                            : 'bg-[#050E24] text-blue-200 border-blue-800/60'
                        }`}
                      >
                        A: {demoInputA}
                      </button>

                      {demoGate !== 'NOT' && demoGate !== 'BUFFER' && (
                        <button
                          onClick={() => setDemoInputB(demoInputB === 1 ? 0 : 1)}
                          className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-colors border cursor-pointer tabular-nums ${
                            demoInputB === 1
                              ? 'bg-blue-600 text-white border-blue-400'
                              : 'bg-[#050E24] text-blue-200 border-blue-800/60'
                          }`}
                        >
                          B: {demoInputB}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 bg-[#050E24] px-3 py-1.5 rounded-lg border border-blue-800/60">
                      <span className="text-[10px] text-blue-300/75 font-mono">OUTPUT:</span>
                      <span className={`font-mono font-bold text-sm tabular-nums ${demoOutput === 1 ? 'text-emerald-400' : 'text-slate-400'}`}>
                        {demoOutput}
                      </span>
                      <div
                        className={`w-3 h-3 rounded-full border ${
                          demoOutput === 1 ? 'bg-emerald-400 border-emerald-200' : 'bg-[#0E2147] border-blue-700'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Boolean Transfer Function */}
                  <div className="w-full pt-2 border-t border-blue-800/60 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-sky-300 font-mono font-bold uppercase tracking-wider">
                        Function:
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-300 bg-[#050E24] px-2 py-0.5 rounded border border-amber-400/30">
                        {demoGate === 'AND' && 'Z = A · B'}
                        {demoGate === 'OR' && 'Z = A + B'}
                        {demoGate === 'NOT' && "Z = Ā"}
                        {demoGate === 'BUFFER' && 'Z = A'}
                        {demoGate === 'NAND' && 'Z = (A · B)̄'}
                        {demoGate === 'NOR' && 'Z = (A + B)̄'}
                        {demoGate === 'XOR' && 'Z = A ⊕ B'}
                        {demoGate === 'XNOR' && 'Z = (A ⊕ B)̄'}
                      </span>
                    </div>

                    <button
                      onClick={() => onOpenCircuit(`gate-${demoGate.toLowerCase()}`)}
                      className="text-[11px] font-bold text-sky-300 hover:text-sky-200 transition-colors cursor-pointer"
                    >
                      Open in Simulator →
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-blue-300/75">
                  <span>Toggle A/B inputs to test outputs live.</span>
                  <button
                    onClick={() => onOpenCircuit('cir-full-adder')}
                    className="text-amber-300 hover:underline font-semibold cursor-pointer"
                  >
                    Adders &amp; Flip-Flops →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quantitative Curriculum Strip */}
          <div className="mt-10 pt-8 border-t border-blue-800/50 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {stats.map(s => (
              <div key={s.label} className="bg-[#0B1B3B]/90 rounded-xl p-3.5 border border-blue-800/60">
                <span className="text-lg sm:text-2xl font-bold font-mono text-white block tabular-nums">
                  {s.value}
                </span>
                <span className="text-xs font-semibold text-sky-300 block mt-0.5">
                  {s.label}
                </span>
                <span className="text-[11px] text-blue-200/70 block mt-0.5 line-clamp-1">
                  {s.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Student Readiness & Alerts Strip (Cohesive Dark Blue Surface) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        <div className="bg-[#0B1B3B] rounded-2xl border border-blue-700/60 shadow-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
            <div className="sm:border-r border-blue-800/60 pr-3">
              <span className="text-[11px] font-semibold text-blue-300/75 uppercase tracking-wider block">Readiness</span>
              <span className="text-xl font-bold font-mono text-white tabular-nums">{overallReadinessPercent}%</span>
            </div>
            <div className="sm:border-r border-blue-800/60 pr-3">
              <span className="text-[11px] font-semibold text-blue-300/75 uppercase tracking-wider block">Videos Done</span>
              <span className="text-xl font-bold font-mono text-white tabular-nums">{totalVideosCompleted}/228</span>
            </div>
            <div className="sm:border-r border-blue-800/60 pr-3">
              <span className="text-[11px] font-semibold text-blue-300/75 uppercase tracking-wider block">Circuits Tested</span>
              <span className="text-xl font-bold font-mono text-white tabular-nums">{totalCircuitsTested}</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-blue-300/75 uppercase tracking-wider block">XP · Streak</span>
              <span className="text-xl font-bold font-mono text-sky-300 tabular-nums">{profile.xpPoints} · {profile.streakDays}d</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openAiTutor({ activeView: 'Dashboard', prefillQuestion: 'Create a 5-day revision schedule for Digital Electronics Units 1 to 5.' })}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Study Plan</span>
            </button>
            <button
              type="button"
              onClick={() => setIsNotificationsOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#061129] hover:bg-[#132959] text-blue-100 border border-blue-700/60 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer tabular-nums"
            >
              <Bell className="w-3.5 h-3.5 text-sky-400" />
              <span>Alerts ({unreadAlertsCount})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Full Analytics</span>
            </button>
          </div>
        </div>
      </section>

      {/* Core Learning Modules Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-blue-800/60 gap-2 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Platform Core Learning Modules
            </h2>
            <p className="text-xs sm:text-sm text-blue-200/75 mt-0.5">
              Explore lecture notes, test interactive circuits, watch curated video playlists, and solve past exam questions.
            </p>
          </div>
          <button
            onClick={() => onNavigate('notes')}
            className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <span>Browse Complete Curriculum</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map(mod => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                onClick={() => onNavigate(mod.id as any)}
                className="group cursor-pointer rounded-2xl border border-blue-800/60 hover:border-sky-400/70 bg-[#0B1B3B] hover:bg-[#0F234B] p-6 shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${mod.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono text-blue-200 bg-[#061129] px-2.5 py-0.5 rounded-md font-semibold border border-blue-800/60">
                      {mod.badgeText}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-sky-300 transition-colors">
                    {mod.title}
                  </h3>
                  <div className={`text-xs font-semibold ${mod.subtitleColor} mt-0.5`}>
                    {mod.subtitle}
                  </div>

                  <p className="mt-2.5 text-xs sm:text-sm text-blue-100/75 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-blue-800/50 flex items-center justify-between text-xs font-bold text-blue-100 group-hover:text-sky-300">
                  <span>{mod.actionText}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Syllabus 5-Unit Structure & Direct Navigation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-6 sm:p-8 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-blue-800/60 gap-2 mb-6">
            <div>
              <h3 className="text-lg font-bold text-white">
                Digital Electronics Syllabus Architecture (Units I to V)
              </h3>
              <p className="text-xs text-blue-200/75">
                Mapped against standard JNTUH R18/R22 university guidelines with topic notes and lab linkages.
              </p>
            </div>
            <button
              onClick={() => onNavigate('notes')}
              className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
            >
              <span>Browse Notes Reader</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-blue-900/60 space-y-3">
            {UNIT_OVERVIEWS.map(unit => (
              <div key={unit.id} className="pt-3 first:pt-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="font-bold text-sky-300 bg-[#061129] px-2 py-0.5 rounded border border-blue-800/70">
                      {unit.number}
                    </span>
                    <span className="text-blue-300/80 font-semibold">{unit.sectionsCount} Topics</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1.5">{unit.title}</h4>
                  <p className="text-xs text-blue-200/75 mt-0.5 leading-relaxed">{unit.scope}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => onNavigate('notes')}
                    className="px-3 py-1.5 bg-[#061129] hover:bg-blue-600 text-blue-100 hover:text-white border border-blue-800/70 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Read Notes
                  </button>
                  <button
                    onClick={() => onNavigate('simulator')}
                    className="px-3 py-1.5 bg-[#061129] hover:bg-amber-500 text-blue-100 hover:text-slate-950 border border-blue-800/70 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Simulate
                  </button>
                  <button
                    onClick={() => onNavigate('videos')}
                    className="px-3 py-1.5 bg-[#061129] hover:bg-rose-600 text-blue-100 hover:text-white border border-blue-800/70 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Videos
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended Study Roadmap */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#071430] text-white rounded-2xl p-6 sm:p-8 border border-blue-800/60 shadow-xl">
          <div className="max-w-2xl mb-6">
            <h3 className="text-lg font-bold text-white">Recommended Study Roadmap</h3>
            <p className="text-xs text-blue-200/75 mt-1">
              Follow this 4-step pedagogical workflow to build complete conceptual mastery and practical intuition.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="bg-[#0B1B3B] p-4 rounded-xl border border-blue-800/60 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">1</div>
              <h4 className="font-bold text-white text-sm">Study Theory Notes</h4>
              <p className="text-blue-200/80 leading-relaxed">
                Review detailed proofs, Boolean theorems, K-Map grouping rules, and state tables in the Notes Reader.
              </p>
            </div>

            <div className="bg-[#0B1B3B] p-4 rounded-xl border border-blue-800/60 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold">2</div>
              <h4 className="font-bold text-white text-sm">Test in Simulator</h4>
              <p className="text-blue-200/80 leading-relaxed">
                Build and toggle virtual logic gates, observe glowing connection wires, and verify truth tables in real time.
              </p>
            </div>

            <div className="bg-[#0B1B3B] p-4 rounded-xl border border-blue-800/60 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold">3</div>
              <h4 className="font-bold text-white text-sm">Watch Video Lectures</h4>
              <p className="text-blue-200/80 leading-relaxed">
                Watch curated 228 YouTube lectures for step-by-step numerical calculations, circuit derivations, and examples.
              </p>
            </div>

            <div className="bg-[#0B1B3B] p-4 rounded-xl border border-blue-800/60 space-y-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">4</div>
              <h4 className="font-bold text-white text-sm">Quizzes &amp; PYQ Papers</h4>
              <p className="text-blue-200/80 leading-relaxed">
                Validate conceptual retention through instant quizzes and practice with 5-year JNTUH university examination papers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
