import React, { useState, useEffect, useRef } from 'react';
import { UnitId } from '../types/digitalElectronics';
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
  Sparkles,
  Upload,
  ZoomIn,
  ZoomOut,
  X,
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

  const currentSectionIndex = NOTE_SECTIONS.findIndex(s => s.id === activeSectionId);
  const activeSection = NOTE_SECTIONS[currentSectionIndex >= 0 ? currentSectionIndex : 0];
  const totalSections = NOTE_SECTIONS.length;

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

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return NOTE_SECTIONS.map(sec => {
      const titleMatches = (sec.title.toLowerCase().match(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      const contentMatches = (sec.content.toLowerCase().match(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      const summaryMatches = (sec.summary.toLowerCase().match(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
      const totalMatches = titleMatches * 3 + contentMatches + summaryMatches * 2;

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

  const handleSelectSearchResult = (secId: string) => {
    setActiveSectionId(secId);
    setViewMode('paginated');
    if (documentContainerRef.current) {
      documentContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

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
            className="bg-amber-300 text-slate-950 font-bold px-1 py-0.5 rounded shadow-2xs"
          >
            {part}
          </mark>
        );
      }
      return part;
    });
  };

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
    <div className="flex flex-col h-[calc(100vh-57px)] lg:h-[calc(100vh-102px)] bg-slate-50 text-slate-900 overflow-hidden font-sans print:bg-white print:text-slate-900">
      {/* Top Banner & PDF Search Control Bar */}
      <div className="bg-white border-b border-slate-200 text-slate-900 px-4 py-2.5 shrink-0 z-30 shadow-2xs print:hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left: View Mode Toggle & Table of Contents button */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer ${
                isSidebarOpen
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200'
              }`}
              title="Toggle Unit Outline & Index"
            >
              <List className="w-4 h-4" />
              <span>{isSidebarOpen ? 'Hide Index' : 'Show Index'}</span>
            </button>

            <div className="h-5 w-[1px] bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-1.5">
              {onOpenHandwritten && (
                <button
                  type="button"
                  onClick={onOpenHandwritten}
                  className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                  title="Switch to HandWritten Notes Viewer"
                >
                  <PenTool className="w-3.5 h-3.5 text-slate-950" />
                  <span className="hidden sm:inline">HandWritten Notes</span>
                  <span className="sm:hidden">HandWritten</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'customPdf' ? 'paginated' : 'customPdf')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors border cursor-pointer ${
                  viewMode === 'customPdf'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900'
                }`}
                title="Toggle Embedded Document View"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{viewMode === 'customPdf' ? 'Interactive View' : 'Embed Document'}</span>
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 rounded-lg text-xs transition-colors cursor-pointer border bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900"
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

          {/* Center: In-Document Search Bar */}
          <div className="flex-1 max-w-xl mx-auto w-full relative">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search topics, formulas e.g. K-Map, De Morgan, Flip-Flop, Full Adder..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 hover:border-blue-400 focus:border-blue-500 focus:bg-white rounded-lg pl-9 pr-20 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              />

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {!searchQuery && (
              <div className="hidden lg:flex items-center gap-1.5 mt-1.5 overflow-x-auto text-[10px] text-slate-500">
                <span className="shrink-0 font-medium">Try searching:</span>
                {quickSearches.slice(0, 5).map(q => (
                  <button
                    key={q}
                    onClick={() => setSearchQuery(q)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-blue-600 hover:text-white border border-slate-200 rounded text-slate-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Live Search Results Dropdown */}
            {searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 max-h-80 overflow-y-auto">
                <div className="flex items-center justify-between px-2 py-1.5 text-xs text-slate-600 border-b border-slate-200 mb-1">
                  <span className="font-semibold text-slate-900">
                    Found {searchResults.length} topic{searchResults.length === 1 ? '' : 's'} matching &ldquo;{searchQuery}&rdquo;
                  </span>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[11px] text-blue-700 hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {isGateSearchQuery(searchQuery).isGate && (
                  <div className="p-2.5 mb-2 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                        <Zap className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">
                          Logic Gate Diagram &amp; Truth Table Image
                        </span>
                        <span className="text-[10px] text-blue-700 block">
                          Displaying diagram &amp; truth table for {isGateSearchQuery(searchQuery).matchedGate || 'All Gates'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded">
                      Chart Matched
                    </span>
                  </div>
                )}

                {searchResults.length === 0 && !isGateSearchQuery(searchQuery).isGate ? (
                  <div className="p-4 text-center text-xs text-slate-500">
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
                            ? 'bg-blue-50 border-blue-300 text-slate-900'
                            : 'border-transparent hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="text-blue-700 font-semibold">{section.unitTitle.split('–')[0]}</span>
                          <span className="bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold tabular-nums">
                            {matches} hit{matches > 1 ? 's' : ''} · Page {section.pageNumber}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900">{section.title}</span>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{snippet}</p>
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
              <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 text-xs text-slate-800 font-mono">
                <button
                  onClick={handlePrevPage}
                  disabled={currentSectionIndex === 0}
                  className="p-1 hover:text-slate-950 disabled:opacity-30 transition-colors cursor-pointer"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-slate-900 font-semibold tabular-nums">
                  {currentSectionIndex + 1} / {totalSections}
                </span>
                <button
                  onClick={handleNextPage}
                  disabled={currentSectionIndex === totalSections - 1}
                  className="p-1 hover:text-slate-950 disabled:opacity-30 transition-colors cursor-pointer"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Zoom Controls */}
            <div className="hidden sm:flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 text-xs text-slate-800">
              <button
                onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                className="p-1 hover:text-slate-950 transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 text-[11px] font-mono tabular-nums">{zoomLevel}%</span>
              <button
                onClick={() => setZoomLevel(prev => Math.min(150, prev + 15))}
                className="p-1 hover:text-slate-950 transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Print / Save */}
            <button
              onClick={() => window.print()}
              className="p-1.5 bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 hover:text-slate-950 rounded-lg transition-colors cursor-pointer"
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
          <aside className="w-72 sm:w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 overflow-hidden shadow-xs print:hidden">
            {/* Unit Selector */}
            <div className="p-3 bg-slate-50 border-b border-slate-200">
              <label className="text-[11px] font-bold text-blue-700 uppercase tracking-wider block mb-1">
                Filter by Syllabus Unit
              </label>
              <select
                value={selectedUnitFilter}
                onChange={e => setSelectedUnitFilter(e.target.value as any)}
                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-medium"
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
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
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
                        ? 'bg-blue-50 border-blue-300 text-slate-900 font-semibold shadow-2xs'
                        : 'hover:bg-slate-50 text-slate-700 border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Page {sec.pageNumber}</span>
                      {matches > 0 && (
                        <span className="bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded border border-amber-200">
                          {matches} match{matches > 1 ? 'es' : ''}
                        </span>
                      )}
                    </div>
                    <span className="line-clamp-2 leading-snug text-slate-900">{sec.title}</span>
                    <span className="text-[11px] text-slate-500 line-clamp-1 font-normal">{sec.summary}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Center / Right: Reader Stage */}
        <div
          ref={documentContainerRef}
          className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-8 flex justify-center print:p-0 print:bg-white"
        >
          {/* PDF Document Embed Mode */}
          {viewMode === 'customPdf' && (
            <div className="w-full max-w-5xl h-full min-h-[80vh] flex flex-col bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200">
              <div className="bg-slate-50 border-b border-slate-200 text-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>
                    Viewing: <strong>{customPdfName || 'DIGITAL ELECTRONICS NOTES PDF (130 Pages)'}</strong>
                  </span>
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={customPdfUrl || '/digital-electronics-notes-130-pages.pdf'}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                    <span>Open in New Tab</span>
                  </a>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{customPdfUrl ? 'Upload Another' : 'Upload Exact PDF'}</span>
                  </button>
                  <button
                    onClick={() => setViewMode('paginated')}
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white font-semibold cursor-pointer"
                  >
                    Back to Interactive Notes
                  </button>
                </div>
              </div>
              <iframe
                src={customPdfUrl || '/digital-electronics-notes-130-pages.pdf'}
                className="w-full flex-1 min-h-[75vh] border-0 bg-slate-100"
                title="DIGITAL ELECTRONICS NOTES PDF"
              />
            </div>
          )}

          {/* Paginated PDF Document Page View */}
          {viewMode === 'paginated' && (
            <div
              className="w-full max-w-4xl bg-white text-slate-800 shadow-xs rounded-2xl p-6 sm:p-12 border border-slate-200 relative transition-all duration-150 print:bg-white print:text-slate-900 print:shadow-none print:border-none print:p-0 h-fit"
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
              <div className="border-b border-slate-200 pb-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-blue-700 uppercase">
                    <BookOpen className="w-4 h-4" />
                    <span>JNTUH R18 / R22 DIGITAL LOGIC DESIGN (DLD)</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-serif tracking-tight mt-1">
                    {renderHighlighted(activeSection.title)}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 font-sans">
                    {renderHighlighted(activeSection.summary)}
                  </p>
                </div>

                <div className="text-right sm:self-start shrink-0">
                  <span className="inline-block text-xs font-mono font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-md border border-blue-200 tabular-nums">
                    Page {activeSection.pageNumber} of {totalSections}
                  </span>
                </div>
              </div>

              {/* Interactive Bridges */}
              <div className="mb-8 p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
                <div className="flex items-center gap-2 text-blue-700 font-medium">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Interactive Study Integrations for this topic:</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeSection.circuitIds && activeSection.circuitIds.length > 0 && onLaunchSimulator && (
                    <button
                      onClick={() => onLaunchSimulator(activeSection.circuitIds![0])}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors shadow-2xs cursor-pointer"
                    >
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>Test in Circuit Simulator</span>
                    </button>
                  )}

                  {activeSection.videoSequenceNos && activeSection.videoSequenceNos.length > 0 && onWatchVideo && (
                    <button
                      onClick={() => onWatchVideo(activeSection.videoSequenceNos![0])}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-lg font-semibold transition-colors shadow-2xs cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current text-rose-600" />
                      <span>Watch Lecture Video #{activeSection.videoSequenceNos[0]}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Key Formulas & Theorems Callout */}
              {activeSection.keyFormulas && activeSection.keyFormulas.length > 0 && (
                <div className="mb-8 p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800 block mb-2 font-mono">
                    Key Equations, Laws &amp; Theorems:
                  </span>
                  <ul className="space-y-1 text-xs sm:text-sm font-mono text-slate-800">
                    {activeSection.keyFormulas.map((formula, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-700 font-bold">▸</span>
                        <span>{renderHighlighted(formula)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Document Text Body */}
              <div className="max-w-none text-slate-700 print:text-slate-800 leading-relaxed font-sans whitespace-pre-line text-justify">
                {renderHighlighted(activeSection.content)}
              </div>

              {/* End of Chapter Quiz Prompt */}
              {onOpenQuiz && (
                <div className="mt-10 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-slate-900 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-700 text-xs font-mono font-bold uppercase tracking-wider">
                      <HelpCircle className="w-4 h-4" />
                      <span>End-of-Chapter Assessment</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      Test Your Mastery of {activeSection.unitTitle}
                    </h3>
                    <p className="text-xs text-slate-700 max-w-lg leading-relaxed">
                      Attempt <strong>20 dedicated exam questions</strong> strictly focused on this chapter with instant scoring, step-by-step rationales, and past university PYQs.
                    </p>
                  </div>

                  <button
                    onClick={() => onOpenQuiz(activeSection.unitId)}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer whitespace-nowrap self-start sm:self-auto shrink-0"
                  >
                    <span>Attempt Chapter Quiz (20 Qs)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Bottom Pagination Bar */}
              <div className="mt-12 pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 print:hidden">
                <button
                  onClick={handlePrevPage}
                  disabled={currentSectionIndex === 0}
                  className="flex items-center gap-1 font-semibold text-slate-700 hover:text-blue-700 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Page</span>
                </button>

                <span className="font-mono text-slate-500">
                  {activeSection.unitTitle} · Page {activeSection.pageNumber}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={currentSectionIndex === totalSections - 1}
                  className="flex items-center gap-1 font-semibold text-slate-700 hover:text-blue-700 disabled:opacity-40 cursor-pointer"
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
                  className="bg-white text-slate-800 shadow-xs rounded-2xl p-6 sm:p-10 border border-slate-200 print:bg-white print:text-slate-900"
                >
                  <div className="border-b border-slate-200 pb-3 mb-6 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-mono font-bold text-blue-700 uppercase">
                        {sec.unitTitle}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold font-serif text-slate-900 mt-1">
                        {renderHighlighted(sec.title)}
                      </h2>
                    </div>
                    <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2.5 py-1 rounded border border-blue-200 tabular-nums">
                      Page {sec.pageNumber}
                    </span>
                  </div>

                  <div className="max-w-none text-slate-700 leading-relaxed font-sans whitespace-pre-line text-justify">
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
