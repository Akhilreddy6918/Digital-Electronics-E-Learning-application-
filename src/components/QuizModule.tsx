import React, { useState, useEffect } from 'react';
import { DE_QUIZ_QUESTIONS, CHAPTER_QUIZ_INFO } from '../data/deQuizData';
import { UnitId } from '../types/digitalElectronics';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Zap,
  BookOpen,
  ArrowRight,
  GraduationCap,
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';

interface QuizModuleProps {
  initialUnitId?: UnitId;
  onOpenNotes?: (unitId: UnitId) => void;
}

const CHAPTER_KEYS: UnitId[] = ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5'];

export const QuizModule: React.FC<QuizModuleProps> = ({ initialUnitId, onOpenNotes }) => {
  const { recordQuizCompleted, openAiTutor } = useLearning();
  // Always strictly locked to a single chapter (no mixing of chapters)
  const [selectedUnit, setSelectedUnit] = useState<UnitId>(initialUnitId || 'unit-1');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Sync when initialUnitId changes (e.g. when navigated directly from Notes or Dashboard)
  useEffect(() => {
    if (initialUnitId && CHAPTER_KEYS.includes(initialUnitId)) {
      setSelectedUnit(initialUnitId);
      setSelectedAnswers({});
      setIsSubmitted(false);
    }
  }, [initialUnitId]);

  // Filter questions STRICTLY for the chosen chapter
  const filteredQuestions = DE_QUIZ_QUESTIONS.filter(q => q.unitId === selectedUnit);
  const currentChapterInfo = CHAPTER_QUIZ_INFO[selectedUnit];
  const currentChapterIndex = CHAPTER_KEYS.indexOf(selectedUnit);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
  };

  const handleUnitChange = (u: UnitId) => {
    setSelectedUnit(u);
    setSelectedAnswers({});
    setIsSubmitted(false);
  };

  // Calculate score
  const totalQuestions = filteredQuestions.length;
  const answeredCount = filteredQuestions.filter(q => selectedAnswers[q.id] !== undefined).length;
  let correctCount = 0;
  if (isSubmitted) {
    filteredQuestions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount++;
      }
    });
  }
  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  // Move to next chapter quiz helper
  const handleNextChapter = () => {
    if (currentChapterIndex !== -1 && currentChapterIndex < CHAPTER_KEYS.length - 1) {
      handleUnitChange(CHAPTER_KEYS[currentChapterIndex + 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 selection:bg-blue-600 selection:text-white">
      {/* Chapter Selection Banner */}
      <div className="bg-[#071430] rounded-2xl border border-blue-800/60 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 font-mono">
              <HelpCircle className="w-4 h-4" />
              <span>Chapter-Specific Assessment Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
              Chapter Assessment Quizzes (20 Questions Each)
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/80 mt-2 max-w-2xl leading-relaxed">
              Every chapter features <strong>20 dedicated exam questions</strong> strictly focused on that particular chapter’s syllabus, derivations, problem-solving, and university PYQ papers.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenNotes && (
              <button
                onClick={() => onOpenNotes(selectedUnit)}
                className="px-3.5 py-2 bg-[#0B1B3B] hover:bg-blue-900/60 text-sky-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-blue-800/70 transition-colors cursor-pointer"
                title="Read Course Notes for this Chapter"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                <span>Read Chapter {currentChapterIndex + 1} Notes</span>
              </button>
            )}
          </div>
        </div>

        {/* Chapter Selection Tabs (Strictly 5 Chapters, 20 Questions each) */}
        <div className="mt-6 pt-6 border-t border-blue-800/60">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-200/80 font-mono">
              Select Chapter to Test (20 Questions Strictly About That Chapter):
            </span>
            <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded border border-emerald-400/30 font-bold">
              100 Total Questions Across 5 Chapters
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {CHAPTER_KEYS.map((u, idx) => {
              const info = CHAPTER_QUIZ_INFO[u];
              const isSelected = selectedUnit === u;
              return (
                <button
                  key={u}
                  onClick={() => handleUnitChange(u)}
                  className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-blue-600/30 border-sky-400 text-white shadow-lg ring-1 ring-sky-400/50'
                      : 'bg-[#0B1B3B] border-blue-800/60 text-blue-200/80 hover:text-white hover:border-blue-700'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">
                      Chapter {idx + 1}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-[#061129] text-blue-200 border border-blue-800/60">
                      20 Qs
                    </span>
                  </div>
                  <span className="text-xs font-bold line-clamp-2 mt-1 text-white">
                    {info.title.split(': ')[1]}
                  </span>
                  <span className="text-[10px] text-blue-300/75 mt-2 block font-sans">
                    Strictly Unit {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Chapter Details Bar */}
      {currentChapterInfo && (
        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold uppercase">
                Active Chapter Quiz
              </span>
              <h2 className="text-sm sm:text-base font-bold text-white font-sans">
                {currentChapterInfo.title}
              </h2>
            </div>
            <p className="text-xs text-blue-200/75 mt-1">{currentChapterInfo.subtitle}</p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs text-blue-100 shrink-0 tabular-nums">
            <span className="bg-[#061129] px-3 py-1.5 rounded-lg border border-blue-800/70">
              Total: <strong className="text-emerald-400">{totalQuestions} Questions</strong>
            </span>
            <span className="bg-[#061129] px-3 py-1.5 rounded-lg border border-blue-800/70">
              Answered: <strong className={answeredCount === totalQuestions ? 'text-emerald-400' : 'text-amber-400'}>{answeredCount}/{totalQuestions}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Score Summary Box (when submitted) */}
      {isSubmitted && (
        <div className="bg-[#0B1B3B] rounded-2xl border-2 border-emerald-400/70 p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-mono font-extrabold text-2xl tabular-nums border-2 ${
              scorePercent >= 75
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60'
                : 'bg-amber-500/20 text-amber-300 border-amber-400/60'
            }`}>
              {scorePercent}%
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <h3 className="text-base font-extrabold text-white">
                  {currentChapterInfo ? currentChapterInfo.title : 'Assessment'} Results
                </h3>
              </div>
              <p className="text-sm font-semibold text-blue-100 mt-0.5 tabular-nums">
                You scored <strong className="text-emerald-300">{correctCount}</strong> out of <strong>{totalQuestions}</strong> questions correctly!
              </p>
              <p className="text-xs text-blue-200/75 mt-0.5">
                {scorePercent >= 80
                  ? 'Outstanding performance! You have thoroughly mastered this chapter for university midterms and finals.'
                  : 'Review the detailed step-by-step explanations and derivations below to solidify your concepts.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-[#061129] hover:bg-blue-900/60 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-blue-800/70"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Chapter {currentChapterIndex + 1}</span>
            </button>

            {currentChapterIndex < CHAPTER_KEYS.length - 1 && (
              <button
                onClick={handleNextChapter}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <span>Proceed to Chapter {currentChapterIndex + 2} Quiz (20 Qs)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Question Jump Ribbon (1 to 20) */}
      <div className="bg-[#071430] rounded-xl border border-blue-800/60 p-3.5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-blue-300/75 mb-2.5">
          <span className="font-semibold uppercase tracking-wider text-emerald-400">
            Chapter {currentChapterIndex + 1} Question Navigator (20 Questions Exclusively for this Chapter)
          </span>
          <span>Click any question to jump</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {filteredQuestions.map((q, idx) => {
            const isAnswered = selectedAnswers[q.id] !== undefined;
            const isCorrect = isSubmitted && selectedAnswers[q.id] === q.correctIndex;
            const isWrong = isSubmitted && isAnswered && !isCorrect;

            let badgeColor = 'bg-[#061129] text-blue-200/80 border-blue-800/70 hover:border-sky-400';
            if (isSubmitted) {
              if (isCorrect) badgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60 font-bold';
              else if (isWrong) badgeColor = 'bg-rose-500/20 text-rose-300 border-rose-400/60 font-bold';
              else badgeColor = 'bg-[#061129] text-blue-300/60 border-blue-800/50';
            } else if (isAnswered) {
              badgeColor = 'bg-blue-600 text-white border-sky-400 font-bold shadow-xs';
            }

            return (
              <button
                key={q.id}
                onClick={() => {
                  const el = document.getElementById(`question-card-${q.id}`);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-semibold tabular-nums flex items-center justify-center border transition-all cursor-pointer ${badgeColor}`}
                title={`Question ${idx + 1}: ${q.topic}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Questions Stack */}
      <div className="space-y-5">
        {filteredQuestions.map((q, index) => {
          const selectedOption = selectedAnswers[q.id];
          const isAnswered = selectedOption !== undefined;
          const isCorrect = isSubmitted && selectedOption === q.correctIndex;

          return (
            <div
              key={q.id}
              id={`question-card-${q.id}`}
              className={`rounded-2xl border p-5 sm:p-6 transition-all bg-[#0B1B3B] shadow-lg ${
                isSubmitted
                  ? isCorrect
                    ? 'border-emerald-400/70'
                    : 'border-rose-400/70'
                  : isAnswered
                  ? 'border-sky-400/60'
                  : 'border-blue-800/60'
              }`}
            >
              {/* Question Header & Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 font-mono text-xs font-bold border border-emerald-400/30 tabular-nums">
                    Chapter {currentChapterIndex + 1} · Q{index + 1} of {totalQuestions}
                  </span>
                  <span className="text-xs font-mono text-sky-300 font-medium">
                    {q.topic}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono">
                  {q.isPyq && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30 flex items-center gap-1 font-semibold">
                      <GraduationCap className="w-3 h-3" />
                      <span>JNTUH PYQ {q.pyqYear}</span>
                    </span>
                  )}
                  <span className={`px-2 py-0.5 rounded border font-semibold ${
                    q.difficulty === 'Easy'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                      : q.difficulty === 'Medium'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-400/30'
                      : 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30'
                  }`}>
                    {q.difficulty}
                  </span>
                </div>
              </div>

              {/* Question Text */}
              <h3 className="text-sm sm:text-base font-bold text-white leading-relaxed mb-4 font-sans">
                {q.questionText}
              </h3>

              {/* Options */}
              <div className="space-y-2.5">
                {q.options.map((opt, optIndex) => {
                  const isThisSelected = selectedOption === optIndex;
                  const isThisCorrect = optIndex === q.correctIndex;

                  let optClass = 'bg-[#061129] border-blue-800/70 text-blue-100 hover:bg-blue-900/40 hover:border-sky-400/50';

                  if (isSubmitted) {
                    if (isThisCorrect) {
                      optClass = 'bg-emerald-500/20 border-emerald-400 text-white ring-1 ring-emerald-400 font-semibold';
                    } else if (isThisSelected && !isThisCorrect) {
                      optClass = 'bg-rose-500/20 border-rose-400 text-white ring-1 ring-rose-400';
                    } else {
                      optClass = 'bg-[#061129]/60 border-blue-900/50 text-blue-300/50 opacity-70';
                    }
                  } else if (isThisSelected) {
                    optClass = 'bg-blue-600/30 border-sky-400 text-white ring-1 ring-sky-400 shadow-xs font-semibold';
                  }

                  return (
                    <button
                      key={optIndex}
                      onClick={() => handleSelectOption(q.id, optIndex)}
                      disabled={isSubmitted}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-3 cursor-pointer ${optClass}`}
                    >
                      <span className={`w-6 h-6 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 border ${
                        isThisSelected
                          ? 'bg-sky-400 text-slate-950 border-sky-300'
                          : 'bg-[#0B1B3B] text-blue-200 border-blue-800/70'
                      }`}>
                        {String.fromCharCode(65 + optIndex)}
                      </span>
                      <span className="flex-1 leading-normal pt-0.5">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Step-by-Step Explanation Banner (Displayed upon Submission) */}
              {isSubmitted && (
                <div className="mt-4 p-4 bg-[#061129] rounded-xl border border-blue-800/70 text-xs">
                  <div className="flex items-center gap-1.5 font-bold mb-1.5">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400 font-mono uppercase tracking-wider">Correct Answer Verified</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-400 font-mono uppercase tracking-wider">
                          Incorrect · Correct Answer: Option {String.fromCharCode(65 + q.correctIndex)} ({q.options[q.correctIndex]})
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-blue-100/85 leading-relaxed font-sans">
                    <strong className="text-white">Explanation: </strong>
                    {q.explanation}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-blue-300/75">
                    <span>Syllabus Section Reference: {q.sourceNotesSection}</span>
                    <button
                      type="button"
                      onClick={() =>
                        openAiTutor({
                          activeView: 'Chapter Quiz',
                          unitTitle: currentChapterInfo?.title,
                          topic: q.topic,
                          prefillQuestion: `Explain why option ${String.fromCharCode(65 + q.correctIndex)} (${q.options[q.correctIndex]}) is the correct answer for: "${q.questionText}"`
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-sans font-bold text-[11px] transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Ask AI Tutor to Explain</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Floating / Sticky Bottom Action Bar */}
      <div className="sticky bottom-4 z-20 bg-[#071430]/95 backdrop-blur-md rounded-2xl border border-blue-700/70 p-4 shadow-2xl flex items-center justify-between gap-4">
        <div className="text-xs">
          <span className="text-blue-100 block font-mono tabular-nums">
            {answeredCount} of {totalQuestions} questions answered
          </span>
          <div className="w-36 sm:w-48 bg-[#061129] h-1.5 rounded-full mt-1 overflow-hidden border border-blue-800/60">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isSubmitted ? (
            <button
              onClick={() => {
                let correct = 0;
                filteredQuestions.forEach(q => {
                  if (selectedAnswers[q.id] === q.correctIndex) {
                    correct++;
                  }
                });
                const pct = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
                setIsSubmitted(true);
                void recordQuizCompleted(selectedUnit, pct, correct, totalQuestions);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={answeredCount === 0}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Chapter {currentChapterIndex + 1} Quiz ({answeredCount}/{totalQuestions})</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-[#0B1B3B] hover:bg-blue-900/60 text-white border border-blue-800/70 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>

              {currentChapterIndex < CHAPTER_KEYS.length - 1 && (
                <button
                  onClick={handleNextChapter}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span>Chapter {currentChapterIndex + 2} Quiz</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
