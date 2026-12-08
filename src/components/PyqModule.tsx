import React, { useState } from 'react';
import { PYQ_PAPERS } from '../data/dePyqData';
import { PYQPaper, UnitId } from '../types/digitalElectronics';
import {
  FileText,
  Search,
  Printer,
  Download,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';

interface PyqModuleProps {
  onOpenNotes?: (unitId: UnitId) => void;
}

export const PyqModule: React.FC<PyqModuleProps> = ({ onOpenNotes }) => {
  const { recordPyqReviewed, openAiTutor } = useLearning();
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [selectedUnit, setSelectedUnit] = useState<string>('All');

  const activePaper = PYQ_PAPERS.find(p => p.year === selectedYear) || PYQ_PAPERS[0];

  const toggleSolution = (qNum: string, unitId: UnitId, topic: string) => {
    const nextOpen = !expandedSolutions[qNum];
    setExpandedSolutions(prev => ({
      ...prev,
      [qNum]: nextOpen
    }));
    if (nextOpen) {
      void recordPyqReviewed(unitId, `${activePaper.year}-${qNum}`, topic);
    }
  };

  // Filter questions by search or unit
  const filteredQuestions = activePaper.questions.filter(q => {
    const matchesUnit = selectedUnit === 'All' || q.unitId === selectedUnit;
    const matchesSearch =
      searchQuery.trim() === '' ||
      q.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.solutionHint.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesUnit && matchesSearch;
  });

  const partAQuestions = filteredQuestions.filter(q => q.part === 'Part-A');
  const partBQuestions = filteredQuestions.filter(q => q.part === 'Part-B');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-slate-100">
      {/* Header Banner */}
      <div className="bg-[#071430] rounded-2xl border border-blue-800/60 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider mb-2">
            <FileText className="w-4 h-4" />
            <span>JNTUH University Examination Archive</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
            5-Year Previous Question Papers (2020–2024)
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/80 mt-2 max-w-2xl leading-relaxed">
            Authentic examination papers for Digital Logic Design (DLD) and Digital System Design (DSD), complete with marks distribution, syllabus topic mappings, and step-by-step solution keys.
          </p>
        </div>

        {/* Year Selector Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-[#050E24] rounded-xl border border-blue-800/60 self-start md:self-auto shrink-0">
          {[2024, 2023, 2022, 2021, 2020].map(yr => (
            <button
              key={yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-3 py-1.5 text-xs font-mono font-bold rounded-lg transition-colors cursor-pointer ${
                selectedYear === yr
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-blue-200/75 hover:text-white'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Filter and Paper Header Card */}
      <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-6 space-y-4 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-blue-800/60">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200/80 font-mono mb-1">
              <span className="font-bold text-white">Code No: {activePaper.code}</span>
              <span>·</span>
              <span className="bg-[#061129] text-sky-300 border border-blue-800/70 px-2 py-0.5 rounded font-bold">{activePaper.regulation}</span>
              <span>·</span>
              <span>Max Marks: {activePaper.maxMarks}</span>
            </div>
            <h2 className="text-lg font-bold text-white">{activePaper.title}</h2>
            <div className="text-xs text-blue-200/75 font-medium mt-0.5">
              Subject: {activePaper.subject} · {activePaper.branch}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#061129] hover:bg-[#122958] border border-blue-700/60 text-blue-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Paper</span>
            </button>
          </div>
        </div>

        {/* Search in PYQ Questions */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-400" />
            <input
              type="text"
              placeholder="Search question keywords (e.g. Hamming, K-map, JK flip-flop, MUX)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#061129] border border-blue-800/70 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto">
            {['All', 'unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5'].map(u => (
              <button
                key={u}
                onClick={() => setSelectedUnit(u)}
                className={`px-2.5 py-1.5 text-[11px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedUnit === u
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-[#061129] text-blue-200/80 hover:text-white border border-blue-800/60'
                }`}
              >
                {u === 'All' ? 'All Units' : u.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Part A Section */}
      {partAQuestions.length > 0 && (
        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 overflow-hidden shadow-lg">
          <div className="p-4 bg-[#071430] border-b border-blue-800/60 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
              PART – A (Compulsory Short Answer Questions · 10 Marks)
            </span>
            <span className="text-xs font-mono text-blue-300/75">{partAQuestions.length} Questions</span>
          </div>

          <div className="divide-y divide-blue-900/60 p-4 space-y-4">
            {partAQuestions.map(q => {
              const isExpanded = expandedSolutions[q.questionNumber];
              return (
                <div key={q.questionNumber} className="pt-3 first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[#061129] border border-blue-800/70 font-mono text-xs font-bold flex items-center justify-center text-sky-300 shrink-0">
                        {q.questionNumber}
                      </span>
                      <div>
                        <div className="text-xs text-blue-300/75 font-mono mb-0.5">
                          {q.unitId.toUpperCase()} · {q.topic}
                        </div>
                        <p className="text-sm font-semibold text-white">{q.text}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono font-bold text-blue-200 bg-[#061129] border border-blue-800/60 px-2 py-0.5 rounded">
                        [{q.marks} Mark{q.marks > 1 ? 's' : ''}]
                      </span>
                      <button
                        onClick={() => toggleSolution(q.questionNumber, q.unitId, q.topic)}
                        className="px-2.5 py-1 text-xs font-medium text-sky-200 hover:text-white bg-blue-600/30 hover:bg-blue-600 border border-blue-700/60 rounded transition-colors cursor-pointer"
                      >
                        {isExpanded ? 'Hide Solution' : 'View Solution'}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 ml-10 p-3.5 bg-[#061129] rounded-lg border border-blue-800/70 text-xs text-blue-100 leading-relaxed font-mono space-y-2.5">
                      <div>
                        <strong className="text-sky-300 block mb-1">Key Examination Solution / Hint:</strong>
                        {q.solutionHint}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openAiTutor({
                            activeView: 'PYQ Papers',
                            unitTitle: q.unitId.toUpperCase(),
                            topic: q.topic,
                            prefillQuestion: `Write a complete exam-ready ${q.marks}-mark step-by-step solution for this JNTUH ${activePaper.year} question: "${q.text}"`
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-sans font-bold text-[11px] cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ask AI for Full {q.marks}-Mark Answer</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Part B Section */}
      {partBQuestions.length > 0 && (
        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 overflow-hidden shadow-lg">
          <div className="p-4 bg-[#071430] border-b border-blue-800/60 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
              PART – B (Long Answer Descriptive Questions · 50 Marks)
            </span>
            <span className="text-xs font-mono text-blue-300/75">{partBQuestions.length} Questions</span>
          </div>

          <div className="divide-y divide-blue-900/60 p-4 space-y-4">
            {partBQuestions.map(q => {
              const isExpanded = expandedSolutions[q.questionNumber];
              return (
                <div key={q.questionNumber} className="pt-3 first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[#061129] font-mono text-xs font-bold text-sky-300 flex items-center justify-center shrink-0 border border-blue-800/70">
                        {q.questionNumber}
                      </span>
                      <div>
                        <div className="text-xs text-blue-300/75 font-mono mb-0.5">
                          {q.unitId.toUpperCase()} · {q.topic} {q.orWith && `(Internal Choice: ${q.orWith})`}
                        </div>
                        <p className="text-sm font-semibold text-white leading-snug">{q.text}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono font-bold text-blue-200 bg-[#061129] border border-blue-800/60 px-2 py-0.5 rounded">
                        [{q.marks} Marks]
                      </span>
                      <button
                        onClick={() => toggleSolution(q.questionNumber, q.unitId, q.topic)}
                        className="px-2.5 py-1 text-xs font-medium text-sky-200 hover:text-white bg-blue-600/30 hover:bg-blue-600 border border-blue-700/60 rounded transition-colors cursor-pointer"
                      >
                        {isExpanded ? 'Hide Solution' : 'View Solution'}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 ml-10 p-3.5 bg-[#061129] rounded-lg border border-blue-800/70 text-xs text-blue-100 leading-relaxed font-mono space-y-2.5">
                      <div>
                        <strong className="text-sky-300 block mb-1">Key Examination Solution / Hint:</strong>
                        {q.solutionHint}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openAiTutor({
                            activeView: 'PYQ Papers',
                            unitTitle: q.unitId.toUpperCase(),
                            topic: q.topic,
                            prefillQuestion: `Write a complete exam-ready ${q.marks}-mark step-by-step solution for this JNTUH ${activePaper.year} question: "${q.text}"`
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-sans font-bold text-[11px] cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ask AI for Full {q.marks}-Mark Answer</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
