import React, { useState, useEffect, useRef } from 'react';
import {
  PenTool,
  Video,
  Play,
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Search,
  BookOpen,
  Printer,
  Sparkles,
  Layers,
  ArrowRight,
  Maximize2,
  Minimize2,
  CheckCircle2,
  X,
  Clock,
  HelpCircle,
  Zap,
  SplitSquareVertical,
  RotateCw,
  FileText
} from 'lucide-react';
import {
  HANDWRITTEN_UNITS,
  ALL_HANDWRITTEN_PAGES,
  HandwrittenPage
} from '../data/handwrittenNotesData';
import { getVideoLectureMetaForPage, VideoLectureNoteMeta } from '../data/videoNotesMapping';
import { useLearning } from '../contexts/LearningContext';
import { UnitId } from '../types/digitalElectronics';

export interface UnitNotesMeta {
  id: string;
  unitNum: number;
  name: string;
  title: string;
  topicsSummary: string;
  pdfPath: string;
  pageCount: number;
  keyTopics: string[];
}

export const ORIGINAL_UNIT_NOTES: UnitNotesMeta[] = [
  {
    id: 'unit-1',
    unitNum: 1,
    name: 'Unit 1',
    title: 'Unit 1: Number Systems and Boolean Algebra',
    topicsSummary: 'Number Systems, 12 Conversions, Binary Arithmetic, 1s/2s Complements, Codes, Logic Gates, Boolean Laws & Universal Gates',
    pdfPath: '/notes/Unit-1.pdf',
    pageCount: 34,
    keyTopics: [
      'Decimal, Binary, Octal, Hexadecimal, Radix & Weights',
      '12 Number System Conversions with Solved Steps',
      'Digital Logic Gates: NOT, AND, OR, NAND, NOR, XOR, XNOR',
      'Boolean Algebra Postulates & Laws (Identity, Distributive, Absorption, DeMorgan)',
      'Signed Binary Numbers: Sign-Magnitude, 1s & 2s Complement Subtraction',
      'Binary Codes: BCD (8421), 2421, Excess-3, Gray Code & Self-Complementing Codes',
      'Error Detection & Correction: Hamming Code (7-bit Encoding/Decoding)',
      'ASCII 7-bit Character Encoding Table',
      'Universal Gates: NAND-NAND & NOR-NOR Realization of AOI Circuits'
    ]
  },
  {
    id: 'unit-2',
    unitNum: 2,
    name: 'Unit 2',
    title: 'Unit 2: Minimization Techniques & Logic Families',
    topicsSummary: '2, 3, 4, 5-Variable K-Maps, Don\'t Care, POS/SOP, Quine-McCluskey (Tabular Method), TTL & CMOS Families, Interfacing',
    pdfPath: '/notes/Unit-2.pdf',
    pageCount: 18,
    keyTopics: [
      'Karnaugh Maps (K-Maps): 2, 3, 4 & 5-Variable Cell Grouping Rules',
      'Prime Implicants, Essential PIs & Redundant Terms',
      'Don\'t Care Conditions (d/X) & POS Simplification',
      'Quine-McCluskey (QM) Tabular Minimization Method with PI Chart',
      'Standard Digital IC Gates: 7400, 7402, 7404, 7408, 7432, 7486',
      'Digital IC Characteristics: Propagation Delay, Power Dissipation, Noise Margin, Fan-in, Fan-out, SPP',
      'Bipolar & MOS Logic Families: RTL, DTL, TTL, ECL, CMOS, NMOS',
      'Two-Input TTL NAND Gate with Totem-Pole Output Stage',
      'CMOS Inverter, CMOS NAND & CMOS NOR Gate Implementations',
      'Comparison between TTL and CMOS Logic Families',
      'IC Interfacing (TTL driving CMOS & CMOS driving TTL) & Tristate Logic'
    ]
  },
  {
    id: 'unit-3',
    unitNum: 3,
    name: 'Unit 3',
    title: 'Unit 3: Combinational Logic Circuits',
    topicsSummary: 'Adders, Look-Ahead Carry, Subtractors, Comparators, Code Converters, MUX (2:1 to 16:1), DeMUX, Decoders & Priority Encoders',
    pdfPath: '/notes/Unit-3.pdf',
    pageCount: 36,
    keyTopics: [
      'Half Adder & Full Adder (Truth Tables, K-Maps, AOI & XOR Realization)',
      '4-bit Parallel Binary Adder & Full Adder using Two Half Adders',
      'Look-Ahead Carry Adder (Carry Generate Gi & Carry Propagate Pi)',
      'Half Subtractor, Full Subtractor & 4-bit Parallel Subtractor',
      'BCD Arithmetic: BCD Addition (correction with +6) & 9s Complement Subtraction',
      'Magnitude Comparators: 1-Bit & 2-Bit (A>B, A<B, A=B Logic)',
      'Code Converters: Binary to Gray, BCD to Excess-3, Binary to BCD',
      'Multiplexers: 2:1, 4:1, 8:1, 16:1 MUX & MUX Tree Expansion',
      'Boolean Function Implementation using Multiplexers',
      'DeMultiplexers: 1:2, 1:4, 1:8 DeMUX & Full Adder using DeMUX',
      'Decoders: 3 to 8 Line Decoder with Active-High/Low Enable',
      'Encoders: 4 to 2, 8 to 3 & 4 to 2 Priority Encoder with Don\'t Cares',
      'Parity Bit Generators: 2-bit & 3-bit Even and Odd Parity Checkers'
    ]
  },
  {
    id: 'unit-4',
    unitNum: 4,
    name: 'Unit 4',
    title: 'Unit 4: Sequential Logic Circuits',
    topicsSummary: 'Latches, SR, JK, D, T Flip-Flops, Excitation Tables, State Tables/Diagrams, Ripple & Synchronous Counters, Shift Registers',
    pdfPath: '/notes/Unit-4.pdf',
    pageCount: 30,
    keyTopics: [
      'Combinational vs Sequential Circuits & Feedback Memory Elements',
      'Clock Pulses: Level-Triggered vs Edge-Triggered (+ve / -ve Edges)',
      'SR Latch using NOR Gates and NAND Gates',
      'Clocked SR, JK, D, and T Flip-Flops (Truth & Characteristic Tables)',
      'Characteristic Equations & Excitation Tables for all Flip-Flops',
      'Sequential Circuit Analysis: State Tables & State Diagrams',
      'Asynchronous (Ripple) Up and Down Counters',
      'MOD-N Counters: MOD-6, MOD-10 Decade Counter using JK Flip-Flops',
      'Synchronous Counter Design: 2-bit Up, 2-bit Down & MOD-6 Counters',
      'Shift Registers: SISO, SIPO, PIPO, PISO Operations',
      'Ring Counter (4:1) & Twisted Ring (Johnson) Counter',
      'Serial Binary Adder using Shift Registers & Sequence Generators (10110, 110010)'
    ]
  },
  {
    id: 'unit-5',
    unitNum: 5,
    name: 'Unit 5',
    title: 'Unit 5: Semiconductor Memories and PLDs',
    topicsSummary: 'RAM, ROM, SRAM, DRAM, PROM, EPROM, EEPROM, Flash Memory, PLD Classification, PROM, PLA, PAL Realization',
    pdfPath: '/notes/Unit-5.pdf',
    pageCount: 25,
    keyTopics: [
      'Memory Architecture: Capacity, Words, Bytes, Address & Data Lines',
      'Classification of Semiconductor Memories: RAM (Volatile) vs ROM (Non-volatile)',
      'ROM Types: Masked ROM, PROM, EPROM (UV Quartz Window), EEPROM, Flash',
      'Static RAM (SRAM): Architecture, Address/Control Registers, Single & Burst Transfer',
      'Dynamic RAM (DRAM): 1-Transistor 1-Capacitor Cell & Refresh Cycles',
      'Programmable Logic Devices (PLDs): Advantages over Fixed ICs',
      'PLD Classification: PROM (Fixed AND + Programmable OR), PAL (Programmable AND + Fixed OR), PLA (Programmable AND + Programmable OR)',
      'Logic Realization using PROM: 32x8 ROM, 8x3 PROM & Binary-to-Excess-3',
      'Logic Realization using PLA: Full Adder & 3-bit Binary-to-Gray Converter',
      'Logic Realization using PAL: Fusible Links & Multiple Output Realizations'
    ]
  }
];

interface HandWrittenNotesViewerProps {
  initialUnitId?: string;
  onNavigateToSimulator?: (circuitId: string) => void;
}

export const HandWrittenNotesViewer: React.FC<HandWrittenNotesViewerProps> = ({
  initialUnitId = 'unit-1',
  onNavigateToSimulator
}) => {
  const { recordNotePageView, openAiTutor } = useLearning();
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isVideoOpen, setIsVideoOpen] = useState<boolean>(false);
  const [activeTimestampSeconds, setActiveTimestampSeconds] = useState<number | null>(null);
  // Default to 'originalPdf' mode so the original handwritten notes are immediately displayed
  const [viewMode, setViewMode] = useState<'originalPdf' | 'notebook' | 'sideBySide'>('originalPdf');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const notebookRef = useRef<HTMLDivElement | null>(null);
  const viewerContainerRef = useRef<HTMLDivElement | null>(null);

  // Filter pages belonging to selected unit
  const currentUnitPages = ALL_HANDWRITTEN_PAGES.filter(p => p.unitId === selectedUnitId);

  // Search filtering
  const matchingPages = searchQuery.trim()
    ? ALL_HANDWRITTEN_PAGES.filter(p => {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          p.sections.some(s => s.heading.toLowerCase().includes(q) || s.points?.some(pt => pt.toLowerCase().includes(q)))
        );
      })
    : currentUnitPages;

  // Active page
  const safeIndex = Math.min(Math.max(0, currentPageIndex), Math.max(0, matchingPages.length - 1));
  const activePage: HandwrittenPage = matchingPages[safeIndex] || currentUnitPages[0] || ALL_HANDWRITTEN_PAGES[0];

  // Linked video lecture meta
  const lectureMeta: VideoLectureNoteMeta = getVideoLectureMetaForPage(activePage);

  // Reset index when unit changes
  useEffect(() => {
    setCurrentPageIndex(0);
  }, [selectedUnitId]);

  // Keyboard navigation (← and →)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (safeIndex < matchingPages.length - 1) {
          setCurrentPageIndex(prev => prev + 1);
          window.scrollTo({ top: 280, behavior: 'smooth' });
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (safeIndex > 0) {
          setCurrentPageIndex(prev => prev - 1);
          window.scrollTo({ top: 280, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [safeIndex, matchingPages.length]);

  // Current unit info
  const currentUnitInfo = HANDWRITTEN_UNITS.find(u => u.id === selectedUnitId) || HANDWRITTEN_UNITS[0];
  const originalPdfMeta = ORIGINAL_UNIT_NOTES.find(u => u.id === selectedUnitId) || ORIGINAL_UNIT_NOTES[0];

  // Track study progress when navigating unit / handwritten page
  useEffect(() => {
    if (selectedUnitId && activePage?.pageNumber) {
      void recordNotePageView(selectedUnitId as UnitId, activePage.pageNumber);
    }
  }, [selectedUnitId, activePage?.pageNumber, recordNotePageView]);

  // Parse mm:ss to seconds
  const parseSeconds = (tStr: string) => {
    const parts = tStr.split(':');
    if (parts.length === 2) {
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    }
    return 0;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 font-sans">
      {/* Top Banner: Authentic Handwritten Notes based on 228 YouTube Videos */}
      <div className="bg-linear-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold font-mono">
                <PenTool className="w-3.5 h-3.5 text-amber-400" />
                <span>HANDWRITTEN NOTEBOOK</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-bold">
                <Video className="w-3.5 h-3.5 text-red-400" />
                <span>Based on 228 YouTube Video Lectures</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white flex items-center gap-3">
              <span>HandWritten Notes</span>
              <span
                className="text-amber-400 text-2xl sm:text-3xl font-normal hidden sm:inline"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                (Student Classroom Notebook)
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
              Authentic handwritten classroom notes covering all 5 syllabus units, structured directly from the
              video lectures with step-by-step derivations, hand-drawn logic diagrams, K-Map groupings, and solved exam problems.
            </p>
          </div>

          {/* Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Ask AI About Unit / Page */}
            <button
              onClick={() =>
                openAiTutor({
                  activeView: 'HandWritten Notes',
                  unitTitle: originalPdfMeta.title,
                  topic: activePage.title,
                  prefillQuestion: `Explain "${activePage.title}" from ${originalPdfMeta.name} (${originalPdfMeta.title}) clearly with definitions and a solved example.`
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg transition-all cursor-pointer"
              title="Ask AI Tutor about this unit or handwritten page"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI About {originalPdfMeta.name}</span>
            </button>

            {/* Watch Linked Video Button */}
            <button
              onClick={() => {
                if (viewMode === 'sideBySide') {
                  setViewMode('notebook');
                } else {
                  setViewMode('sideBySide');
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm shadow-lg hover:shadow-red-500/20 transition-all cursor-pointer"
              title="Watch the linked YouTube video lecture for this note"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{viewMode === 'sideBySide' ? 'Hide Lecture Video' : `Watch Video #${lectureMeta.videoSeq}`}</span>
            </button>

            {/* Print / Save Sheet */}
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition-colors cursor-pointer"
              title="Print or Save this Handwritten Page as PDF"
            >
              <Printer className="w-4 h-4 text-slate-300" />
              <span className="hidden sm:inline">Print / Save Page</span>
            </button>

            {/* Download Options for HandWritten Notes */}
            <a
              href={originalPdfMeta.pdfPath}
              download={`${originalPdfMeta.name}-Handwritten-Notes.pdf`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer"
              title={`Download ${originalPdfMeta.name} Handwritten Notes PDF`}
            >
              <Download className="w-4 h-4 text-slate-950" />
              <span>Download {originalPdfMeta.name} PDF</span>
            </a>

            <a
              href="/HandWritten-Notes.pdf"
              download="HandWritten_Notes_Complete_Units_1_to_5.pdf"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              title="Download Complete 5-Unit Handwritten Notes PDF"
            >
              <Download className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Download All Units PDF</span>
              <span className="sm:hidden">All Units</span>
            </a>
          </div>
        </div>
      </div>

      {/* 5 Units Navigation Tabs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-600" />
            <span>Select Course Unit (Unit Wise Notes):</span>
          </span>
          <span className="text-xs text-slate-500 font-medium">
            Active: <strong>{originalPdfMeta.name}</strong> ({originalPdfMeta.pageCount} Pages)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ORIGINAL_UNIT_NOTES.map(unit => {
            const isSelected = unit.id === selectedUnitId;
            return (
              <div
                key={unit.id}
                className={`p-3.5 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-50/90 border-amber-500 shadow-md ring-2 ring-amber-500/25'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-2xs'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUnitId(unit.id);
                    setSearchQuery('');
                  }}
                  className="w-full text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-xs font-extrabold uppercase tracking-wider ${isSelected ? 'text-amber-800' : 'text-slate-600'}`}>
                      {unit.name}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {unit.pageCount} pgs
                    </span>
                  </div>
                  <div className="font-extrabold text-xs text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-2 min-h-[32px]">
                    {unit.title}
                  </div>
                </button>

                <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUnitId(unit.id);
                      setSearchQuery('');
                    }}
                    className={`text-[11px] font-bold cursor-pointer ${
                      isSelected ? 'text-amber-700' : 'text-slate-600 hover:text-amber-700'
                    }`}
                  >
                    {isSelected ? '✓ Viewing' : 'View Notes'}
                  </button>

                  <a
                    href={unit.pdfPath}
                    download={`${unit.name}-Handwritten-Notes.pdf`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-[10px] font-bold transition-colors cursor-pointer"
                    title={`Download ${unit.name} PDF`}
                  >
                    <Download className="w-3 h-3 text-amber-600" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search Bar & Viewer Mode Selector Toolbar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search handwritten topics (e.g. 2's complement, K-Map, JK Flip Flop, Full Adder)..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setCurrentPageIndex(0);
            }}
            className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:border-amber-500 focus:bg-white transition-all text-slate-800"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
          <button
            onClick={() => setViewMode('originalPdf')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'originalPdf'
                ? 'bg-sky-600 text-white shadow-xs font-black'
                : 'hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Original Unit PDF</span>
            <span className="px-1.5 py-0.2 text-[9px] bg-amber-400 text-slate-950 rounded font-black">
              ORIGINAL
            </span>
          </button>

          <button
            onClick={() => setViewMode('notebook')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'notebook'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            <PenTool className="w-3.5 h-3.5 text-amber-600" />
            <span>Interactive View</span>
          </button>

          <button
            onClick={() => setViewMode('sideBySide')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'sideBySide'
                ? 'bg-red-600 text-white shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            <span>Video + Notes</span>
          </button>
        </div>

        {/* Page Switcher Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-xl border border-slate-200">
          <button
            onClick={() => {
              if (safeIndex > 0) setCurrentPageIndex(safeIndex - 1);
            }}
            disabled={safeIndex <= 0}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-30 cursor-pointer transition-colors"
            title="Previous Page (Left Arrow)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono font-bold text-slate-700 px-2">
            Page {safeIndex + 1} / {matchingPages.length}
          </span>

          <button
            onClick={() => {
              if (safeIndex < matchingPages.length - 1) setCurrentPageIndex(safeIndex + 1);
            }}
            disabled={safeIndex >= matchingPages.length - 1}
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-30 cursor-pointer transition-colors"
            title="Next Page (Right Arrow)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'originalPdf' ? (
        /* Original PDF Document Mode (Embedded viewer directly rendering the authentic handwritten Unit PDF file) */
        <div
          ref={viewerContainerRef}
          className={`bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden p-4 sm:p-6 space-y-5 transition-all ${
            isFullscreen ? 'fixed inset-0 z-50 rounded-none p-4 bg-slate-900 border-none' : ''
          }`}
        >
          {/* Header & Controls Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 text-xs font-bold font-mono">
                  AUTHENTIC HANDWRITTEN PDF
                </span>
                <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">
                  {originalPdfMeta.pageCount} Handwritten Pages
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                <FileText className="w-6 h-6 text-sky-600 shrink-0" />
                <span>{originalPdfMeta.title}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                {originalPdfMeta.topicsSummary}
              </p>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (!viewerContainerRef.current) return;
                  if (!document.fullscreenElement) {
                    viewerContainerRef.current.requestFullscreen().catch(() => {});
                    setIsFullscreen(true);
                  } else {
                    document.exitFullscreen().catch(() => {});
                    setIsFullscreen(false);
                  }
                }}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title={isFullscreen ? 'Exit Fullscreen' : 'View Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span>{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
              </button>

              {/* Download Options (Inside HandWritten Notes) */}
              <a
                href={originalPdfMeta.pdfPath}
                download={`${originalPdfMeta.name}-Handwritten-Notes.pdf`}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black inline-flex items-center gap-2 transition-all shadow-md hover:shadow-amber-500/25 cursor-pointer"
                title={`Download ${originalPdfMeta.name} PDF`}
              >
                <Download className="w-4 h-4 text-slate-950" />
                <span>Download {originalPdfMeta.name} PDF</span>
              </a>

              <a
                href="/HandWritten-Notes.pdf"
                download="HandWritten_Notes_All_Units_1_to_5.pdf"
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-slate-200 border border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
                title="Download All 5 Units Combined PDF"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Download All Units</span>
                <span className="sm:hidden">All Units</span>
              </a>
            </div>
          </div>

          {/* Quick Unit Switcher Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 shrink-0">
              Unit Wise Notes:
            </span>
            {ORIGINAL_UNIT_NOTES.map(u => {
              const active = u.id === selectedUnitId;
              return (
                <div key={u.id} className="inline-flex items-center rounded-xl overflow-hidden shrink-0 border border-slate-200">
                  <button
                    onClick={() => setSelectedUnitId(u.id)}
                    className={`px-3 py-1.5 text-xs font-black whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <span>{u.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${active ? 'bg-slate-950/15 text-slate-950' : 'bg-slate-200 text-slate-600'}`}>
                      {u.pageCount}p
                    </span>
                  </button>
                  <a
                    href={u.pdfPath}
                    download={`${u.name}-Handwritten-Notes.pdf`}
                    className={`px-2 py-1.5 border-l transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-300 text-slate-950 border-amber-500/40 hover:bg-amber-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:text-slate-800 hover:bg-slate-200'
                    }`}
                    title={`Download ${u.name} PDF`}
                  >
                    <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>

          {/* Key Topics Covered in this Handwritten PDF */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
            <div className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600" />
              <span>Key Topics & Solved Derivations in {originalPdfMeta.name} Handwritten Notes:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {originalPdfMeta.keyTopics.map((topic, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 text-xs text-slate-700 bg-white p-2 rounded-xl border border-slate-200/60 shadow-2xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{topic}</span>
                </div>
              ))}
            </div>
          </div>

          {/* PDF Object & IFrame Container */}
          <div className="relative w-full rounded-2xl border border-slate-300 shadow-inner bg-slate-900 overflow-hidden min-h-[750px] lg:min-h-[880px]">
            <object
              data={`${originalPdfMeta.pdfPath}#toolbar=1&navpanes=1&scrollbar=1&view=FitH`}
              type="application/pdf"
              className="w-full h-[750px] lg:h-[880px] rounded-2xl"
            >
              <iframe
                src={`${originalPdfMeta.pdfPath}#toolbar=1&navpanes=1`}
                title={originalPdfMeta.title}
                className="w-full h-[750px] lg:h-[880px] rounded-2xl border-none"
              >
                <div className="p-8 text-center text-white space-y-4">
                  <p className="text-sm font-semibold">
                    Your browser does not support inline PDF viewing.
                  </p>
                  <a
                    href={originalPdfMeta.pdfPath}
                    download
                    className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-xl text-sm font-bold"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download {originalPdfMeta.name} PDF</span>
                  </a>
                </div>
              </iframe>
            </object>
          </div>
        </div>
      ) : (
        /* Handwritten Notebook View (or Side-by-Side Video + Notebook) */
        <div className={`grid grid-cols-1 ${viewMode === 'sideBySide' ? 'lg:grid-cols-12 gap-6' : 'gap-6'}`}>
          {/* Left Column: YouTube Video Player (when in sideBySide mode) */}
          {viewMode === 'sideBySide' && (
            <div className="lg:col-span-5 space-y-4">
              <div className="sticky top-20 bg-slate-900 rounded-3xl p-5 border border-slate-800 text-white shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white">
                      <Play className="w-3.5 h-3.5 fill-white" />
                    </div>
                    <div>
                      <span className="text-xs font-extrabold text-white block">
                        Video #{lectureMeta.videoSeq} Lecture
                      </span>
                      <span className="text-[10px] text-slate-400 block line-clamp-1">
                        {lectureMeta.videoTitle}
                      </span>
                    </div>
                  </div>
                  <a
                    href={lectureMeta.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-red-400 hover:text-red-300 font-bold flex items-center gap-1"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Embedded Video */}
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black shadow-lg">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${lectureMeta.youtubeId}?autoplay=1&enablejsapi=1`}
                    title={lectureMeta.videoTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>

                {/* Video Key Timestamps */}
                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-red-400" />
                    <span>Lecture Timestamps & Key Moments:</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {lectureMeta.lectureTimestamps.map((ts, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:border-red-500/50 transition-colors flex items-center gap-2"
                      >
                        <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-300 font-mono font-bold text-[10px]">
                          {ts.time}
                        </span>
                        <span className="text-slate-300 text-[11px] line-clamp-1 font-medium">
                          {ts.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Teacher's Note Alert */}
                <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-600/40 text-xs text-amber-200 leading-relaxed">
                  <strong className="text-amber-400 font-bold block mb-0.5">Exam Note from Lecturer:</strong>
                  {lectureMeta.marginTip}
                </div>
              </div>
            </div>
          )}

          {/* Right Column: Authentic Student Handwritten Notebook Sheet */}
          <div className={`${viewMode === 'sideBySide' ? 'lg:col-span-7' : 'w-full'} space-y-4`}>
            {/* The Notebook Page */}
            <div
              ref={notebookRef}
              className="relative bg-[#fdfbf7] rounded-3xl shadow-2xl border border-[#e5e0d3] overflow-hidden text-slate-900 transition-all print:shadow-none print:border-none"
              style={{
                backgroundImage: 'repeating-linear-gradient(transparent, transparent 29px, #e8edf5 30px)'
              }}
            >
              {/* Spiral Binder Ring Graphic Simulation on Far Left */}
              <div className="absolute left-0 top-0 bottom-0 w-8 flex flex-col justify-around py-6 pointer-events-none z-20 border-r border-[#eddcc4]">
                {Array.from({ length: 22 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-center">
                    <div className="w-3.5 h-3.5 rounded-full bg-[#f3efe6] border border-[#d6cdbd] shadow-inner flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-400/40" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Red Vertical Margin Line */}
              <div className="absolute left-14 sm:left-18 top-0 bottom-0 w-0.5 bg-rose-400/70 pointer-events-none z-10" />

              {/* Notebook Content Container */}
              <div className="pl-16 sm:pl-22 pr-6 sm:pr-10 pt-6 pb-12 space-y-6">
                {/* Header Information: Date, Lecture Number, Unit */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2d5c1] pb-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span
                      className="text-rose-700 font-bold text-base sm:text-lg"
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      {activePage.unitName}: {activePage.unitTitle}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    <span
                      className="text-blue-900 font-bold text-sm"
                      style={{ fontFamily: "'Patrick Hand', cursive" }}
                    >
                      Lecture Note #{lectureMeta.videoSeq}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px]">
                    <span className="bg-amber-100/90 text-amber-900 px-2 py-0.5 rounded border border-amber-300 font-bold">
                      Page {activePage.pageNumber}
                    </span>
                    <span className="text-slate-400 hidden sm:inline">
                      CamScanner Verified
                    </span>
                  </div>
                </div>

                {/* Notebook Page Title in Red Pen Handwriting */}
                <div className="space-y-2">
                  <h2
                    className="text-2xl sm:text-4xl font-bold text-rose-700 leading-snug"
                    style={{ fontFamily: "'Kalam', cursive" }}
                  >
                    {activePage.title}
                  </h2>

                  {/* Summary Callout with Yellow Marker Pen Effect */}
                  <div className="p-3 bg-amber-100/80 border-l-4 border-amber-500 rounded-r-xl shadow-xs">
                    <p
                      className="text-amber-950 text-base sm:text-lg leading-relaxed font-semibold"
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      Concept: {activePage.summary}
                    </p>
                  </div>
                </div>

                {/* Video Reference Link Pill right inside the notes */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-white/90 border border-slate-200/80 shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-extrabold text-red-700 block">
                        Linked YouTube Video Lecture #{lectureMeta.videoSeq}
                      </span>
                      <span className="text-xs font-bold text-slate-800 line-clamp-1">
                        {lectureMeta.videoTitle}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewMode(viewMode === 'sideBySide' ? 'notebook' : 'sideBySide')}
                      className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      <span>{viewMode === 'sideBySide' ? 'Watching Now' : 'Watch Lecture'}</span>
                    </button>
                    <a
                      href={lectureMeta.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Open on YouTube directly"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Handwritten Topic Sections (Written in smooth blue student pen) */}
                <div className="space-y-8 pt-2">
                  {activePage.sections.map((sec, secIdx) => (
                    <div key={secIdx} className="space-y-3">
                      {/* Section Heading in Red Pen */}
                      <h3
                        className="text-xl sm:text-2xl font-bold text-rose-700 flex items-center gap-2"
                        style={{ fontFamily: "'Kalam', cursive" }}
                      >
                        <span className="text-rose-500">▶</span>
                        <span>{sec.heading} : -</span>
                      </h3>

                      {/* Handwritten Bullet Points in Blue Pen */}
                      {sec.points && sec.points.length > 0 && (
                        <div className="space-y-2 pl-3">
                          {sec.points.map((pt, ptIdx) => (
                            <div key={ptIdx} className="flex items-start gap-2.5">
                              <span
                                className="text-blue-600 text-lg leading-none select-none font-bold"
                                style={{ fontFamily: "'Caveat', cursive" }}
                              >
                                •
                              </span>
                              <p
                                className="text-blue-950 text-xl sm:text-2xl leading-relaxed font-medium"
                                style={{ fontFamily: "'Caveat', cursive" }}
                              >
                                {pt}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Formulas in Hand-drawn Highlight Box */}
                      {sec.equations && sec.equations.length > 0 && (
                        <div className="my-3 p-4 bg-sky-50/90 border-2 border-dashed border-sky-400 rounded-2xl space-y-2 shadow-xs">
                          <span
                            className="text-xs font-bold uppercase tracking-wider text-sky-800 block"
                            style={{ fontFamily: "'Patrick Hand', cursive" }}
                          >
                            ⚡ Important Mathematical Formula / Boolean Equation:
                          </span>
                          {sec.equations.map((eq, eqIdx) => (
                            <div
                              key={eqIdx}
                              className="font-mono text-sm sm:text-base font-extrabold text-blue-950 bg-white px-3 py-1.5 rounded-lg border border-sky-200 inline-block mr-2 mb-1 shadow-2xs"
                            >
                              {eq}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Truth Tables or Data Tables with Hand-drawn styling */}
                      {sec.table && (
                        <div className="my-4 overflow-x-auto bg-white/90 p-4 rounded-2xl border border-slate-300 shadow-xs">
                          <span
                            className="text-xs font-bold uppercase tracking-wider text-rose-700 block mb-2"
                            style={{ fontFamily: "'Patrick Hand', cursive" }}
                          >
                            📋 Characteristic / Truth Table:
                          </span>
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-amber-100/80 border-b-2 border-slate-800">
                                {sec.table.headers.map((h, hIdx) => (
                                  <th
                                    key={hIdx}
                                    className="p-2 sm:p-3 text-xs sm:text-sm font-bold text-slate-900 font-mono"
                                  >
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {sec.table.rows.map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className="border-b border-slate-200 hover:bg-amber-50/50 transition-colors"
                                >
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className="p-2 sm:p-3 font-mono text-xs sm:text-sm text-blue-900 font-semibold"
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {/* Solved Numerical Problem Card */}
                      {sec.example && (
                        <div className="my-4 p-5 rounded-2xl bg-amber-50/80 border-2 border-amber-300/80 shadow-xs space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold text-xs">
                              SOLVED LECTURE PROBLEM
                            </span>
                          </div>

                          <div
                            className="text-rose-800 font-bold text-lg sm:text-xl"
                            style={{ fontFamily: "'Kalam', cursive" }}
                          >
                            Q) {sec.example.problem}
                          </div>

                          <div className="space-y-1.5 pl-3 border-l-2 border-amber-400">
                            <span
                              className="text-xs font-bold uppercase text-slate-500 block"
                              style={{ fontFamily: "'Patrick Hand', cursive" }}
                            >
                              Step-by-Step Solution:
                            </span>
                            {sec.example.solution.map((step, sIdx) => (
                              <p
                                key={sIdx}
                                className="text-blue-950 text-lg sm:text-xl font-medium"
                                style={{ fontFamily: "'Caveat', cursive" }}
                              >
                                {step}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Teacher's Marginal Tips & Exam Alerts Box */}
                <div className="pt-6 border-t-2 border-dashed border-[#e2d5c1] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Exam Alert in Red Pen */}
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
                    <span
                      className="text-xs font-bold text-rose-700 uppercase tracking-wider block mb-1"
                      style={{ fontFamily: "'Patrick Hand', cursive" }}
                    >
                      ★ Examination Alert:
                    </span>
                    <p
                      className="text-rose-950 text-lg font-bold leading-snug"
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      {lectureMeta.examAlert}
                    </p>
                  </div>

                  {/* Teacher's Secret Tip in Green Pen */}
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <span
                      className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-1"
                      style={{ fontFamily: "'Patrick Hand', cursive" }}
                    >
                      💡 Teacher's Shortcut & Advice:
                    </span>
                    <p
                      className="text-emerald-950 text-lg font-bold leading-snug"
                      style={{ fontFamily: "'Caveat', cursive" }}
                    >
                      {lectureMeta.marginTip}
                    </p>
                  </div>
                </div>

                {/* Key Takeaways Checklist */}
                {activePage.keyTakeaways && activePage.keyTakeaways.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                    <span
                      className="text-xs font-bold uppercase tracking-wider text-slate-700 block"
                      style={{ fontFamily: "'Patrick Hand', cursive" }}
                    >
                      ✓ Key Notes Takeaways:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activePage.keyTakeaways.map((takeaway, tIdx) => (
                        <div key={tIdx} className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span
                            className="text-blue-900 text-lg font-bold"
                            style={{ fontFamily: "'Caveat', cursive" }}
                          >
                            {takeaway}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Page Navigation Controls */}
            <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <button
                onClick={() => {
                  if (safeIndex > 0) {
                    setCurrentPageIndex(safeIndex - 1);
                    window.scrollTo({ top: 280, behavior: 'smooth' });
                  }
                }}
                disabled={safeIndex <= 0}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Note</span>
              </button>

              <div className="text-center">
                <span className="text-xs font-bold text-slate-800 block">
                  {activePage.title}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  Page {safeIndex + 1} of {matchingPages.length} · {activePage.unitName}
                </span>
              </div>

              <button
                onClick={() => {
                  if (safeIndex < matchingPages.length - 1) {
                    setCurrentPageIndex(safeIndex + 1);
                    window.scrollTo({ top: 280, behavior: 'smooth' });
                  }
                }}
                disabled={safeIndex >= matchingPages.length - 1}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5"
              >
                <span>Next Note</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Jump Page Strip */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>Quick Jumper: {currentUnitInfo.name} Pages ({matchingPages.length} Total)</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            Click any page number to open note
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {matchingPages.map((page, idx) => (
            <button
              key={page.id}
              onClick={() => {
                setCurrentPageIndex(idx);
                window.scrollTo({ top: 280, behavior: 'smooth' });
              }}
              className={`min-w-8 h-8 px-2 rounded-lg font-mono text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center justify-center ${
                idx === safeIndex
                  ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400/50'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              title={page.title}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
