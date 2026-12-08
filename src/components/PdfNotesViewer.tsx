import React, { useState, useEffect, useRef } from 'react';
import { NoteSection, UnitId } from '../types/digitalElectronics';
import { NOTE_SECTIONS, UNIT_OVERVIEWS } from '../data/deNotesData';
import { LogicGateSearchCard, isGateSearchQuery } from './LogicGateSearchModal';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Printer,
  FlaskConical,
  Play,
  FileText,
  List,
  CheckCircle2,
  Sparkles,
  Upload,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  X,
  FileUp,
  Layers,
  ArrowRight,
  ExternalLink,
  Zap,
  HelpCircle,
  PenTool
} from 'lucide-react';

interface PdfNotesViewerProps {
  initialSectionId?: string;
  initialSearchQuery?: string;
  onLaunchSimulator?: (circuitId: string) => void;
  onWatchVideo?: (videoSeq: number) => void;
  onOpenQuiz?: (unitId: UnitId) => void;
  onOpenHandwritten?: () => void;
}

export const PdfNotesViewer: React.FC<PdfNotesViewerProps> = ({
  initialSectionId,
  initialSearchQuery = '',
  onLaunchSimulator,
  onWatchVideo,
  onOpenQuiz,
  onOpenHandwritten
}) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(initialSectionId || NOTE_SECTIONS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [selectedUnitFilter, setSelectedUnitFilter] = useState<UnitId | 'all'>('all');
  const [viewMode, setViewMode] = useState<'paginated' | 'continuous' | 'customPdf'>('paginated');
  const [customPdfUrl, setCustomPdfUrl] = useState<string | null>(null);
  const [customPdfName, setCustomPdfName] = useState<string>('');

  const documentContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Active section index and reference
  const currentSectionIndex = NOTE_SECTIONS.findIndex(s => s.id === activeSectionId);
  const activeSection = NOTE_SECTIONS[currentSectionIndex >= 0 ? currentSectionIndex : 0];
  const totalSections = NOTE_SECTIONS.length;

  // Sync initial props
  useEffect(() => {
    if (initialSectionId && NOTE_SECTIONS.some(s => s.id === initialSectionId)) {
      setActiveSectionId(initialSectionId);
    }
  }, [initialSectionId]);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  // Global search across ALL sections in all units
  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return NOTE_SECTIONS.map(sec => {
      const titleMatches = (sec.title.toLowerCase().match(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      const contentMatches = (sec.content.toLowerCase().match(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      const summaryMatches = (sec.summary.toLowerCase().match(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      const totalMatches = titleMatches * 3 + contentMatches + summaryMatches * 2;

      // Extract a relevant snippet around the first occurrence
      let snippet = sec.summary;
      const idx = sec.content.toLowerCase().indexOf(q);
      if (idx !== -1) {
        const start = Math.max(0, idx - 45);
        const end = Math.min(sec.content.length, idx + q.length + 65);
        snippet = (start > 0 ? '...' : '') + sec.content.substring(start, end).replace(/\n/g, ' ') + (end < sec.content.length ? '...' : '');
      }

      return {
        section: sec,
        matches: totalMatches,
        snippet
      };
    }).filter(res => res.matches > 0);
  }, [searchQuery]);

  // When search query is typed and results exist, if current section has no match, auto-jump to the top matching section!
  const handleSelectSearchResult = (secId: string) => {
    setActiveSectionId(secId);
    setViewMode('paginated');
    if (documentContainerRef.current) {
      documentContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Quick search keywords for easy demonstration
  const quickSearches = [
    'Karnaugh Map',
    'De Morgan',
    'JK Flip-Flop',
    'Full Adder',
    'Multiplexer',
    'Shift Register',
    'Gray Code',
    'Quine-McCluskey',
    'Universal Gates'
  ];

  // Pagination handlers
  const handlePrevPage = () => {
    if (currentSectionIndex > 0) {
      setActiveSectionId(NOTE_SECTIONS[currentSectionIndex - 1].id);
      if (documentContainerRef.current) {
        documentContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleNextPage = () => {
    if (currentSectionIndex < totalSections - 1) {
      setActiveSectionId(NOTE_SECTIONS[currentSectionIndex + 1].id);
      if (documentContainerRef.current) {
        documentContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  // Text highlighting renderer
  const renderHighlighted = (text: string) => {
    if (!searchQuery.trim()) return text;
    const escaped = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) => {
      if (part.toLowerCase() === searchQuery.toLowerCase()) {
        return (
          <mark
            key={i}
            className="bg-amber-300 text-slate-950 font-bold px-1 py-0.5 rounded shadow-xs"
          >
            {part}
          </mark>
        );
      }
      return part;
    });
  };

  // Handle custom PDF upload
  const handlePdfFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      const url = URL.createObjectURL(file);
      setCustomPdfUrl(url);
      setCustomPdfName(file.name);
      setViewMode('customPdf');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-57px)] lg:h-[calc(100vh-102px)] bg-[#040B1B] text-slate-100 overflow-hidden font-sans print:bg-white print:text-slate-900">
      {/* Top Banner & PDF Search Control Bar */}
      <div className="bg-[#071430] border-b border-blue-800/60 text-white px-4 py-2.5 shrink-0 z-30 shadow-md print:hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left: View Mode Toggle & Table of Contents button */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer ${
                isSidebarOpen
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'bg-[#0B1B3B] text-blue-200 hover:text-white border-blue-800/70'
              }`}
              title="Toggle Unit Outline & Index"
            >
              <List className="w-4 h-4" />
              <span>{isSidebarOpen ? 'Hide Index' : 'Show Index'}</span>
            </button>

            <div className="h-5 w-[1px] bg-blue-800/70 hidden sm:block" />

            {/* HandWritten Notes Switcher */}
            <div className="flex items-center gap-1.5">
              {onOpenHandwritten && (
                <button
                  type="button"
                  onClick={onOpenHandwritten}
                  className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  title="Switch to HandWritten Notes Viewer"
                >
                  <PenTool className="w-3.5 h-3.5 text-slate-950" />
                  <span className="hidden sm:inline">HandWritten Notes</span>
                  <span className="sm:hidden">HandWritten</span>
                </button>
              )}

              {/* View PDF File Embedded Toggle */}
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'customPdf' ? 'paginated' : 'customPdf')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors border cursor-pointer ${
                  viewMode === 'customPdf'
                    ? 'bg-blue-600 border-sky-400 text-white'
                    : 'bg-[#0B1B3B] border-blue-800/70 text-blue-200 hover:text-white'
                }`}
                title="Toggle Embedded Document View"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden md:inline">{viewMode === 'customPdf' ? 'Interactive View' : 'Embed Document'}</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 rounded-lg text-xs transition-colors cursor-pointer border bg-[#0B1B3B] border-blue-800/70 text-blue-200 hover:text-white"
                title="Upload & attach your exact local PDF file"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handlePdfFileUpload}
              />
            </div>
          </div>

          {/* Center: PROMINENT IN-DOCUMENT SEARCH BAR */}
          <div className="flex-1 max-w-xl mx-auto w-full relative">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-sky-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search topics, formulas e.g. K-Map, De Morgan, Flip-Flop, Full Adder..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#061129] border border-blue-800/80 hover:border-sky-500 focus:border-sky-400 rounded-lg pl-9 pr-20 py-2 text-xs text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500/40 transition-all shadow-inner"
              />

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 p-1 text-blue-300 hover:text-white transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {!searchQuery && (
              <div className="hidden lg:flex items-center gap-1.5 mt-1.5 overflow-x-auto text-[10px] text-blue-300/75">
                <span className="shrink-0 font-medium">Try searching:</span>
                {quickSearches.slice(0, 5).map(q => (
                  <button
                    key={q}
                    onClick={() => setSearchQuery(q)}
                    className="px-2 py-0.5 bg-[#0B1B3B] hover:bg-blue-600 hover:text-white border border-blue-800/60 rounded text-blue-100 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Live Search Results Dropdown */}
            {searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-[#0B1B3B] border border-blue-700/80 rounded-xl shadow-2xl p-2 z-50 max-h-80 overflow-y-auto">
                <div className="flex items-center justify-between px-2 py-1.5 text-xs text-blue-200/80 border-b border-blue-800/60 mb-1">
                  <span className="font-semibold text-white">
                    Found {searchResults.length} topic{searchResults.length === 1 ? '' : 's'} matching &ldquo;{searchQuery}&rdquo;
                  </span>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[11px] text-sky-300 hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {/* Gate Search Indicator */}
                {isGateSearchQuery(searchQuery).isGate && (
                  <div className="p-2.5 mb-2 bg-[#071430] border border-sky-400/60 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                        <Zap className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Logic Gate Diagram & Truth Table Image
                        </span>
                        <span className="text-[10px] text-sky-300 block">
                          Displaying diagram & truth table for {isGateSearchQuery(searchQuery).matchedGate || 'All Gates'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded">
                      Chart Matched
                    </span>
                  </div>
                )}

                {searchResults.length === 0 && !isGateSearchQuery(searchQuery).isGate ? (
                  <div className="p-4 text-center text-xs text-blue-200/75">
                    No matching topics found in the 5 units for &ldquo;{searchQuery}&rdquo;. Try searching for <em>AND</em>, <em>NAND</em>, <em>XOR</em>, <em>K-Map</em>, or <em>Adder</em>.
                  </div>
                ) : (
                  <div className="space-y-1">
                    {searchResults.map(({ section, matches, snippet }) => (
                      <button
                        key={section.id}
                        onClick={() => handleSelectSearchResult(section.id)}
                        className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex flex-col gap-0.5 border cursor-pointer ${
                          section.id === activeSectionId
                            ? 'bg-blue-600/25 border-sky-400 text-white'
                            : 'border-transparent hover:bg-[#071430] text-blue-100'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="text-sky-300 font-semibold">{section.unitTitle.split('–')[0]}</span>
                          <span className="bg-amber-400/20 text-amber-300 px-1.5 py-0.2 rounded font-bold tabular-nums">
                            {matches} hit{matches > 1 ? 's' : ''} · Page {section.pageNumber}
                          </span>
                        </div>
                        <span className="font-bold text-white">{section.title}</span>
                        <p className="text-[11px] text-blue-200/75 line-clamp-1">{snippet}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Page Navigation, Zoom, and Actions */}
          <div className="flex items-center gap-2 justify-end">
            {viewMode === 'paginated' && (
              <div className="flex items-center bg-[#0B1B3B] border border-blue-800/70 rounded-lg p-0.5 text-xs text-blue-100 font-mono">
                <button
                  onClick={handlePrevPage}
                  disabled={currentSectionIndex === 0}
                  className="p-1 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-white font-medium tabular-nums">
                  {currentSectionIndex + 1} / {totalSections}
                </span>
                <button
                  onClick={handleNextPage}
                  disabled={currentSectionIndex === totalSections - 1}
                  className="p-1 hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Zoom Controls */}
            <div className="hidden sm:flex items-center bg-[#0B1B3B] border border-blue-800/70 rounded-lg p-0.5 text-xs text-blue-100">
              <button
                onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                className="p-1 hover:text-white transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 text-[11px] font-mono tabular-nums">{zoomLevel}%</span>
              <button
                onClick={() => setZoomLevel(prev => Math.min(150, prev + 15))}
                className="p-1 hover:text-white transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Print / Save */}
            <button
              onClick={() => window.print()}
              className="p-1.5 bg-[#0B1B3B] border border-blue-800/70 hover:bg-blue-900/60 text-blue-100 hover:text-white rounded-lg transition-colors cursor-pointer"
              title="Print Document or Save as PDF"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Table of Contents & Unit Hierarchy */}
        {isSidebarOpen && (
          <aside className="w-72 sm:w-80 bg-[#071430] border-r border-blue-800/60 flex flex-col shrink-0 overflow-hidden shadow-lg print:hidden">
            {/* Unit Selector */}
            <div className="p-3 bg-[#0B1B3B]/60 border-b border-blue-800/60">
              <label className="text-[11px] font-bold text-sky-300 uppercase tracking-wider block mb-1">
                Filter by Syllabus Unit
              </label>
              <select
                value={selectedUnitFilter}
                onChange={e => setSelectedUnitFilter(e.target.value as any)}
                className="w-full bg-[#061129] border border-blue-800/80 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-medium"
              >
                <option value="all">All 5 Units (Full Syllabus)</option>
                {UNIT_OVERVIEWS.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.number}: {u.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic List */}
            <div className="flex-1 overflow-y-auto divide-y divide-blue-900/50 p-2 space-y-1">
              {NOTE_SECTIONS.filter(
                s => selectedUnitFilter === 'all' || s.unitId === selectedUnitFilter
              ).map(sec => {
                const isActive = sec.id === activeSectionId;
                const matches = searchQuery.trim()
                  ? (sec.content.match(new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length
                  : 0;

                return (
                  <button
                    key={sec.id}
                    onClick={() => {
                      setActiveSectionId(sec.id);
                      setViewMode('paginated');
                    }}
                    className={`w-full text-left p-2.5 rounded-lg text-xs transition-all flex flex-col gap-1 border cursor-pointer ${
                      isActive
                        ? 'bg-blue-600/25 border-sky-400 text-white font-semibold shadow-xs'
                        : 'hover:bg-[#0B1B3B] text-blue-100/85 border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-blue-300/75 font-mono">
                      <span>Page {sec.pageNumber}</span>
                      {matches > 0 && (
                        <span className="bg-amber-400/20 text-amber-300 font-bold px-1.5 py-0.2 rounded border border-amber-400/30">
                          {matches} match{matches > 1 ? 'es' : ''}
                        </span>
                      )}
                    </div>
                    <span className="line-clamp-2 leading-snug text-white">{sec.title}</span>
                    <span className="text-[11px] text-blue-200/70 line-clamp-1 font-normal">{sec.summary}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Center / Right: Reader Stage */}
        <div
          ref={documentContainerRef}
          className="flex-1 overflow-y-auto bg-[#040B1B] p-4 sm:p-8 flex justify-center print:p-0 print:bg-white"
        >
          {/* PDF Document Embed Mode */}
          {viewMode === 'customPdf' && (
            <div className="w-full max-w-5xl h-full min-h-[80vh] flex flex-col bg-[#0B1B3B] rounded-xl shadow-2xl overflow-hidden border border-blue-800/70">
              <div className="bg-[#071430] border-b border-blue-800/60 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-sky-400" />
                  <span>
                    Viewing: <strong>{customPdfName || 'DIGITAL ELECTRONICS NOTES PDF (130 Pages)'}</strong>
                  </span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={customPdfUrl || '/digital-electronics-notes-130-pages.pdf'}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 bg-[#0B1B3B] hover:bg-blue-900/60 border border-blue-800/70 rounded text-blue-100 inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                    <span>Open in New Tab</span>
                  </a>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 bg-[#0B1B3B] hover:bg-blue-900/60 border border-blue-800/70 rounded text-blue-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{customPdfUrl ? 'Upload Another' : 'Upload Exact PDF'}</span>
                  </button>
                  <button
                    onClick={() => setViewMode('paginated')}
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 rounded text-white font-semibold cursor-pointer"
                  >
                    Back to Interactive Notes
                  </button>
                </div>
              </div>
              <iframe
                src={customPdfUrl || '/digital-electronics-notes-130-pages.pdf'}
                className="w-full flex-1 min-h-[75vh] border-0 bg-[#040B1B]"
                title="DIGITAL ELECTRONICS NOTES PDF"
              />
            </div>
          )}

          {/* Paginated PDF Document Page View */}
          {viewMode === 'paginated' && (
            <div
              className="w-full max-w-4xl bg-[#0B1B3B] text-slate-100 shadow-2xl rounded-2xl p-6 sm:p-12 border border-blue-800/60 relative transition-all duration-150 print:bg-white print:text-slate-900 print:shadow-none print:border-none print:p-0 h-fit"
              style={{ fontSize: `${(zoomLevel / 100) * 14}px` }}
            >
              {(isGateSearchQuery(searchQuery).isGate || activeSection.id === 'sec-u1-5') && (
                <div className="mb-6">
                  <LogicGateSearchCard
                    matchedGate={isGateSearchQuery(searchQuery).matchedGate}
                    onLaunchSimulator={onLaunchSimulator}
                  />
                </div>
              )}

              {/* Academic Top Header */}
              <div className="border-b border-blue-800/70 pb-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-sky-400 uppercase">
                    <BookOpen className="w-4 h-4" />
                    <span>JNTUH R18 / R22 DIGITAL LOGIC DESIGN (DLD)</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white print:text-slate-900 font-serif tracking-tight mt-1">
                    {renderHighlighted(activeSection.title)}
                  </h1>
                  <p className="text-xs sm:text-sm text-blue-100/80 print:text-slate-600 mt-1 font-sans">
                    {renderHighlighted(activeSection.summary)}
                  </p>
                </div>

                <div className="text-right sm:self-start shrink-0">
                  <span className="inline-block text-xs font-mono font-semibold text-sky-300 bg-[#061129] px-3 py-1 rounded-md border border-blue-800/70 tabular-nums">
                    Page {activeSection.pageNumber} of {totalSections}
                  </span>
                </div>
              </div>

              {/* Interactive Bridges */}
              <div className="mb-8 p-3.5 bg-[#061129] rounded-xl border border-blue-800/70 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
                <div className="flex items-center gap-2 text-sky-300 font-medium">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  <span>Interactive Study Integrations for this topic:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeSection.circuitIds && activeSection.circuitIds.length > 0 && onLaunchSimulator && (
                    <button
                      onClick={() => onLaunchSimulator(activeSection.circuitIds![0])}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-colors shadow-xs cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>Test in Circuit Simulator</span>
                    </button>
                  )}

                  {activeSection.videoSequenceNos && activeSection.videoSequenceNos.length > 0 && onWatchVideo && (
                    <button
                      onClick={() => onWatchVideo(activeSection.videoSequenceNos![0])}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0B1B3B] hover:bg-blue-900/60 border border-blue-700/70 text-white rounded-lg font-semibold transition-colors shadow-xs cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current text-rose-400" />
                      <span>Watch Lecture Video #{activeSection.videoSequenceNos[0]}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Key Formulas & Theorems Callout */}
              {activeSection.keyFormulas && activeSection.keyFormulas.length > 0 && (
                <div className="mb-8 p-4 bg-[#061129] border border-amber-400/40 rounded-xl">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300 block mb-2 font-mono">
                    Key Equations, Laws & Theorems:
                  </span>
                  <ul className="space-y-1 text-xs sm:text-sm font-mono text-blue-100">
                    {activeSection.keyFormulas.map((formula, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">▸</span>
                        <span>{renderHighlighted(formula)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Document Text Body */}
              <div className="max-w-none text-blue-100/90 print:text-slate-800 leading-relaxed font-sans whitespace-pre-line text-justify">
                {renderHighlighted(activeSection.content)}
              </div>

              {/* End of Chapter Quiz Prompt */}
              {onOpenQuiz && (
                <div className="mt-10 p-5 bg-[#071430] border border-emerald-400/50 rounded-2xl text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
                      <HelpCircle className="w-4 h-4" />
                      <span>End-of-Chapter Assessment</span>
                    </div>
                    <h3 className="text-base font-bold text-white">
                      Test Your Mastery of {activeSection.unitTitle}
                    </h3>
                    <p className="text-xs text-blue-100/80 max-w-lg leading-relaxed">
                      Attempt <strong>20 dedicated exam questions</strong> strictly focused on this chapter with instant scoring, step-by-step rationales, and past university PYQs.
                    </p>
                  </div>

                  <button
                    onClick={() => onOpenQuiz(activeSection.unitId)}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer whitespace-nowrap self-start sm:self-auto shrink-0"
                  >
                    <span>Attempt Chapter Quiz (20 Qs)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Bottom Pagination Bar */}
              <div className="mt-12 pt-6 border-t border-blue-800/60 flex items-center justify-between text-xs text-blue-300/75 print:hidden">
                <button
                  onClick={handlePrevPage}
                  disabled={currentSectionIndex === 0}
                  className="flex items-center gap-1 font-semibold text-blue-100 hover:text-sky-300 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Page</span>
                </button>

                <span className="font-mono text-blue-300/75">
                  {activeSection.unitTitle} · Page {activeSection.pageNumber}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={currentSectionIndex === totalSections - 1}
                  className="flex items-center gap-1 font-semibold text-blue-100 hover:text-sky-300 disabled:opacity-40 cursor-pointer"
                >
                  <span>Next Page</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Continuous All-Units View Mode */}
          {viewMode === 'continuous' && (
            <div
              className="w-full max-w-4xl space-y-8 print:space-y-4"
              style={{ fontSize: `${(zoomLevel / 100) * 14}px` }}
            >
              {NOTE_SECTIONS.filter(
                s => selectedUnitFilter === 'all' || s.unitId === selectedUnitFilter
              ).map(sec => (
                <div
                  key={sec.id}
                  className="bg-[#0B1B3B] text-slate-100 shadow-lg rounded-2xl p-6 sm:p-10 border border-blue-800/60 print:bg-white print:text-slate-900"
                >
                  <div className="border-b border-blue-800/60 pb-3 mb-6 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-mono font-bold text-sky-400 uppercase">
                        {sec.unitTitle}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold font-serif text-white mt-1">
                        {renderHighlighted(sec.title)}
                      </h2>
                    </div>
                    <span className="text-xs font-mono bg-[#061129] text-sky-300 px-2.5 py-1 rounded border border-blue-800/70 tabular-nums">
                      Page {sec.pageNumber}
                    </span>
                  </div>

                  <div className="max-w-none text-blue-100/90 leading-relaxed font-sans whitespace-pre-line text-justify">
                    {renderHighlighted(sec.content)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
