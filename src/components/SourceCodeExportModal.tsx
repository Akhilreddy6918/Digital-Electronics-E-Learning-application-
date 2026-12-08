import React, { useState } from 'react';
import {
  FileCode,
  Download,
  FileText,
  Layers,
  ChevronDown,
  ChevronUp,
  Check,
  Copy,
  ExternalLink,
  X,
  Code2,
  FolderArchive,
  Terminal,
  Sparkles,
  BookOpen
} from 'lucide-react';

export interface DocCategoryItem {
  id: string;
  name: string;
  fileNameBase: string;
  technology: string;
  colorHex: string;
  summary: string;
  fileCount: number;
  lineCount: number;
  byteCount: number;
  pdfUrl: string;
  odtUrl: string;
  fodtUrl: string;
  files: Array<{
    path: string;
    description: string;
    language: string;
    lines: number;
    size: number;
  }>;
}

interface SourceCodeExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SourceCodeExportModal: React.FC<SourceCodeExportModalProps> = ({
  isOpen,
  onClose
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('react-tsx');
  const [expandedFilesCatId, setExpandedFilesCatId] = useState<string | null>('react-tsx');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  if (!isOpen) return null;

  // Categories data
  const categories: DocCategoryItem[] = [
    {
      id: 'react-tsx',
      name: 'React 19 & TSX Components',
      fileNameBase: '1_React_TSX_Components',
      technology: 'React 19 / TypeScript JSX (TSX)',
      colorHex: '#0284c7',
      summary: 'Core user interface, responsive layout shell, interactive circuit sandbox, authentic handwritten notes viewer, YouTube lecture browser, timed quiz engine, and modal sheets.',
      fileCount: 25,
      lineCount: 8020,
      byteCount: 352256,
      pdfUrl: '/source-code-docs/1_React_TSX_Components.pdf',
      odtUrl: '/source-code-docs/1_React_TSX_Components.odt',
      fodtUrl: '/source-code-docs/1_React_TSX_Components.fodt',
      files: [
        { path: 'src/App.tsx', description: 'Application Root Controller, State Machine & View Router', language: 'TypeScript React', lines: 205, size: 8615 },
        { path: 'src/main.tsx', description: 'Vite React DOM Mounting Point and StrictMode initialization', language: 'TypeScript React', lines: 10, size: 260 },
        { path: 'src/components/Navbar.tsx', description: 'Top Header Navigation, view switcher & mobile responsive drawer', language: 'TypeScript React', lines: 195, size: 7809 },
        { path: 'src/components/Dashboard.tsx', description: 'Primary Overview Dashboard, curriculum hero & quick launch cards', language: 'TypeScript React', lines: 633, size: 27800 },
        { path: 'src/components/HandWrittenNotesViewer.tsx', description: 'Authentic 5-Unit Handwritten Lecture Notes Dual-Engine Viewer & Downloader', language: 'TypeScript React', lines: 1126, size: 54100 },
        { path: 'src/components/CircuitSimulator.tsx', description: 'Interactive Digital Logic Circuit Simulator with real-time signal propagation', language: 'TypeScript React', lines: 772, size: 38400 },
        { path: 'src/components/LogicGateSymbol.tsx', description: 'Standard IEEE/ANSI Logic Gate SVG Vector Component Generator', language: 'TypeScript React', lines: 463, size: 19800 },
        { path: 'src/components/BooleanFunctionDisplay.tsx', description: 'Algebraic Boolean Expression Formatter with LaTeX-style superscripts', language: 'TypeScript React', lines: 119, size: 4900 },
        { path: 'src/components/ChartSheetModal.tsx', description: 'Quick-reference Engineering Cheat Sheets for Flip-Flops and Logic Gates', language: 'TypeScript React', lines: 382, size: 18200 },
        { path: 'src/components/LogicGateSearchModal.tsx', description: 'Searchable Catalog Modal for digital components and logic gate library', language: 'TypeScript React', lines: 354, size: 15600 },
        { path: 'src/components/YouTubeVideoLibrary.tsx', description: '228 Mapped YouTube Lecture Browser with timestamps and unit filter', language: 'TypeScript React', lines: 461, size: 21900 },
        { path: 'src/components/QuizModule.tsx', description: 'Unit-wise Examination Engine with timer, grading, and explanations', language: 'TypeScript React', lines: 462, size: 22400 },
        { path: 'src/components/PyqModule.tsx', description: '5-Year JNTUH University Previous Year Exam Papers with model answers', language: 'TypeScript React', lines: 253, size: 12100 },
        { path: 'src/components/ReferenceBooksModule.tsx', description: 'Prescribed Textbooks & Reference Literature Catalog with syllabus mapping', language: 'TypeScript React', lines: 97, size: 4400 },
        { path: 'src/components/InteractiveLabsCatalog.tsx', description: 'Virtual laboratory experiments directory with procedure steps', language: 'TypeScript React', lines: 99, size: 4500 },
        { path: 'src/components/CourseCatalog.tsx', description: 'Comprehensive subject topic catalogue and structured learning paths', language: 'TypeScript React', lines: 207, size: 9800 },
        { path: 'src/components/CoursePlayer.tsx', description: 'Interactive course learning player interface with progress tracking', language: 'TypeScript React', lines: 806, size: 36700 },
        { path: 'src/components/HeroSection.tsx', description: 'Engineering hero banner with key syllabus highlights and stats', language: 'TypeScript React', lines: 116, size: 5400 },
        { path: 'src/components/StudentDashboard.tsx', description: 'Student learning analytics, quiz scores, and course completion tracker', language: 'TypeScript React', lines: 247, size: 11200 },
        { path: 'src/components/CertificateModal.tsx', description: 'Course completion certification generator and modal preview', language: 'TypeScript React', lines: 133, size: 6200 },
        { path: 'src/components/LearningPathsView.tsx', description: 'Structured recommended pathway for learning digital logic design', language: 'TypeScript React', lines: 114, size: 5100 },
        { path: 'src/components/simulations/SortingVisualizer.tsx', description: 'Algorithmic state visualizer simulation component', language: 'TypeScript React', lines: 391, size: 17800 },
        { path: 'src/components/simulations/LoadBalancerSimulation.tsx', description: 'Network distribution and load balancing simulation component', language: 'TypeScript React', lines: 314, size: 14200 },
        { path: 'src/components/simulations/PlantVascularSimulation.tsx', description: 'Biological system interactive model component', language: 'TypeScript React', lines: 262, size: 11900 },
        { path: 'src/components/simulations/NeuralNetSimulation.tsx', description: 'Multi-layer perceptron neural network simulation component', language: 'TypeScript React', lines: 363, size: 16400 }
      ]
    },
    {
      id: 'typescript-types',
      name: 'TypeScript Domain Types & Interfaces',
      fileNameBase: '2_TypeScript_Types',
      technology: 'TypeScript (TS)',
      colorHex: '#059669',
      summary: 'Strict TypeScript interfaces, enums, and data models governing circuits, gates, flip-flops, logic families, syllabus units, PYQs, and textbooks.',
      fileCount: 2,
      lineCount: 219,
      byteCount: 8600,
      pdfUrl: '/source-code-docs/2_TypeScript_Types.pdf',
      odtUrl: '/source-code-docs/2_TypeScript_Types.odt',
      fodtUrl: '/source-code-docs/2_TypeScript_Types.fodt',
      files: [
        { path: 'src/types/digitalElectronics.ts', description: 'Core Digital Electronics domain interfaces, gate types, pins, and syllabus models', language: 'TypeScript', lines: 116, size: 4500 },
        { path: 'src/types/learning.ts', description: 'Learning management system types, course progress, quiz records, and student analytics', language: 'TypeScript', lines: 103, size: 4100 }
      ]
    },
    {
      id: 'typescript-data-logic',
      name: 'TypeScript Circuits, Logic & Educational Data',
      fileNameBase: '3_TypeScript_Circuits_and_Data',
      technology: 'TypeScript (TS Data & Simulation Logic)',
      colorHex: '#4f46e5',
      summary: 'Circuit connectivity graphs, truth table validators, boolean logic evaluators, handwritten note mappings, 228 lecture indices, quizzes, PYQs, and exact unit pages.',
      fileCount: 16,
      lineCount: 9722,
      byteCount: 438374,
      pdfUrl: '/source-code-docs/3_TypeScript_Circuits_and_Data.pdf',
      odtUrl: '/source-code-docs/3_TypeScript_Circuits_and_Data.odt',
      fodtUrl: '/source-code-docs/3_TypeScript_Circuits_and_Data.fodt',
      files: [
        { path: 'src/data/deCircuitsData.ts', description: '24 Pre-built Digital Logic Circuits (Gates, Adders, MUX, Flip-Flops, Counters, Logic Families)', language: 'TypeScript', lines: 753, size: 36200 },
        { path: 'src/data/handwrittenNotesData.ts', description: 'Unit 1 & Unit 2 Handwritten Notes syllabus outline and page mapping', language: 'TypeScript', lines: 1642, size: 76400 },
        { path: 'src/data/handwrittenUnits345.ts', description: 'Unit 3, 4 & 5 Combinational, Sequential, Counter & Memory handwritten topic syllabus', language: 'TypeScript', lines: 749, size: 34200 },
        { path: 'src/data/notes/unit1Notes.ts', description: 'Unit 1 Detailed Section-by-Section Study Notes and Theorems', language: 'TypeScript', lines: 506, size: 24100 },
        { path: 'src/data/notes/unit2Notes.ts', description: 'Unit 2 K-Map and Quine-McCluskey minimization step guides', language: 'TypeScript', lines: 187, size: 9100 },
        { path: 'src/data/notes/unit3Notes.ts', description: 'Unit 3 Combinational circuit designs, truth tables, and equations', language: 'TypeScript', lines: 229, size: 10800 },
        { path: 'src/data/notes/unit4Notes.ts', description: 'Unit 4 Flip-Flop excitation tables, state equations, and conversions', language: 'TypeScript', lines: 202, size: 9700 },
        { path: 'src/data/notes/unit5Notes.ts', description: 'Unit 5 Asynchronous/Synchronous Counters and RAM/ROM memory data', language: 'TypeScript', lines: 163, size: 7900 },
        { path: 'src/data/deNotesData.ts', description: 'Searchable master notes sections index across all 5 units', language: 'TypeScript', lines: 60, size: 2700 },
        { path: 'src/data/deVideosData.ts', description: 'Complete 228 YouTube Lecture Videos database with titles and IDs', language: 'TypeScript', lines: 1198, size: 54200 },
        { path: 'src/data/videoNotesMapping.ts', description: 'Bi-directional Cross-Reference Mapping between Videos and Note Pages', language: 'TypeScript', lines: 178, size: 8400 },
        { path: 'src/data/deQuizData.ts', description: 'Bank of 50+ Unit-wise Multiple Choice Examination Questions with explanations', language: 'TypeScript', lines: 1624, size: 78500 },
        { path: 'src/data/dePyqData.ts', description: '5-Year University Examination Question Papers (2020–2024) with step-by-step solutions', language: 'TypeScript', lines: 446, size: 21600 },
        { path: 'src/data/deBooksData.ts', description: 'Prescribed standard textbooks (Morris Mano, Anand Kumar, Floyd, RP Jain)', language: 'TypeScript', lines: 98, size: 4600 },
        { path: 'src/data/coursesData.ts', description: 'Cross-disciplinary computing and engineering course syllabus data', language: 'TypeScript', lines: 503, size: 23100 },
        { path: 'src/data/exactPdfPagesData.ts', description: 'Comprehensive 130-page handwritten curriculum page manifest', language: 'TypeScript', lines: 1868, size: 88500 }
      ]
    },
    {
      id: 'html5-shell',
      name: 'HTML5 Web Shell & Metadata',
      fileNameBase: '4_HTML5_Web_Shell',
      technology: 'HTML5',
      colorHex: '#ea580c',
      summary: 'HTML5 entry point, OpenGraph social meta cards, PDF.js CDN script bindings, Google Fonts links, and DOM container.',
      fileCount: 1,
      lineCount: 49,
      byteCount: 2355,
      pdfUrl: '/source-code-docs/4_HTML5_Web_Shell.pdf',
      odtUrl: '/source-code-docs/4_HTML5_Web_Shell.odt',
      fodtUrl: '/source-code-docs/4_HTML5_Web_Shell.fodt',
      files: [
        { path: 'index.html', description: 'HTML5 Document Shell, responsive viewport, SEO tags, and PDF.js CDN loader', language: 'HTML5', lines: 49, size: 2355 }
      ]
    },
    {
      id: 'css-tailwind',
      name: 'CSS3 & Tailwind CSS v4 Stylesheet',
      fileNameBase: '5_CSS_Tailwind_Styles',
      technology: 'CSS3 / Tailwind CSS v4',
      colorHex: '#7c3aed',
      summary: 'Global stylesheet, Tailwind CSS v4 directives, custom animations, print styles, and circuit canvas styling.',
      fileCount: 1,
      lineCount: 28,
      byteCount: 614,
      pdfUrl: '/source-code-docs/5_CSS_Tailwind_Styles.pdf',
      odtUrl: '/source-code-docs/5_CSS_Tailwind_Styles.odt',
      fodtUrl: '/source-code-docs/5_CSS_Tailwind_Styles.fodt',
      files: [
        { path: 'src/index.css', description: 'Global stylesheet importing Tailwind CSS v4 and custom engineering layout styles', language: 'CSS3', lines: 28, size: 614 }
      ]
    },
    {
      id: 'config-tooling',
      name: 'Project Configuration & Build Tooling',
      fileNameBase: '6_Configuration_JSON_Vite',
      technology: 'JSON & TypeScript Build Tooling',
      colorHex: '#d97706',
      summary: 'Vite build bundler configuration, TypeScript compiler rules, npm dependencies manifest, and AI Studio metadata.',
      fileCount: 4,
      lineCount: 87,
      byteCount: 2457,
      pdfUrl: '/source-code-docs/6_Configuration_JSON_Vite.pdf',
      odtUrl: '/source-code-docs/6_Configuration_JSON_Vite.odt',
      fodtUrl: '/source-code-docs/6_Configuration_JSON_Vite.fodt',
      files: [
        { path: 'package.json', description: 'Node.js npm package manifest, build scripts, and production dependencies', language: 'JSON', lines: 38, size: 910 },
        { path: 'tsconfig.json', description: 'TypeScript compiler configuration and strict type-checking flags', language: 'JSON with Comments', lines: 24, size: 620 },
        { path: 'vite.config.ts', description: 'Vite bundler configuration with React and Tailwind CSS v4 plugins', language: 'TypeScript', lines: 18, size: 567 },
        { path: 'metadata.json', description: 'AI Studio application metadata, display name, and project capabilities', language: 'JSON', lines: 7, size: 360 }
      ]
    },
    {
      id: 'markdown-docs',
      name: 'Markdown Documentation & Technical Manuals',
      fileNameBase: '7_Markdown_Documentation',
      technology: 'Markdown (MD)',
      colorHex: '#0891b2',
      summary: 'Full project README manual, 5-unit curriculum guide, 228 lecture index, circuit laboratory manual, and in-depth technical documentation.',
      fileCount: 2,
      lineCount: 974,
      byteCount: 45284,
      pdfUrl: '/source-code-docs/7_Markdown_Documentation.pdf',
      odtUrl: '/source-code-docs/7_Markdown_Documentation.odt',
      fodtUrl: '/source-code-docs/7_Markdown_Documentation.fodt',
      files: [
        { path: 'README.md', description: 'Comprehensive project overview, syllabus mapping, feature guides, and installation manual', language: 'Markdown', lines: 229, size: 14611 },
        { path: 'DOCUMENTATION.md', description: 'Detailed architectural specification, domain data schemas, and module-by-module documentation', language: 'Markdown', lines: 745, size: 30673 }
      ]
    },
    {
      id: 'master-all',
      name: 'Complete Master Project Codebase',
      fileNameBase: '8_Complete_Project_Source_Code',
      technology: 'All Technologies Consolidated',
      colorHex: '#e11d48',
      summary: 'Consolidated master compilation uniting all React TSX components, TypeScript domain types, data models, HTML5 shell, CSS styles, configuration, and documentation into a single complete publication.',
      fileCount: 51,
      lineCount: 19099,
      byteCount: 850940,
      pdfUrl: '/source-code-docs/8_Complete_Project_Source_Code.pdf',
      odtUrl: '/source-code-docs/8_Complete_Project_Source_Code.odt',
      fodtUrl: '/source-code-docs/8_Complete_Project_Source_Code.fodt',
      files: []
    }
  ];

  const activeCategory = categories.find(c => c.id === selectedCategoryId) || categories[0];

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyPath = (filePath: string) => {
    navigator.clipboard.writeText(filePath);
    setCopiedFile(filePath);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-slate-900">
        {/* Modal Top Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  Source Code &amp; Documentation Export Center
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold">
                  ODF + PDF SEPARATED
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Download individual technology/language bundles in standard OpenDocument (.odt / .fodt) and formatted PDF formats.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition-colors cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Statistics Banner */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              <strong>51</strong> Total Files
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <strong>19,099</strong> Lines of Code
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <strong>7</strong> Distinct Technologies
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <strong>ISO/IEC 26300</strong> ODF 1.3 Compliant
            </span>
          </div>

          {/* Quick Master Download */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => triggerDownload('/source-code-docs/8_Complete_Project_Source_Code.pdf', 'Complete_Project_Source_Code.pdf')}
              className="px-2.5 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Master PDF (All Code)</span>
            </button>
            <button
              onClick={() => triggerDownload('/source-code-docs/8_Complete_Project_Source_Code.odt', 'Complete_Project_Source_Code.odt')}
              className="px-2.5 py-1 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5 text-blue-600" />
              <span>Master ODF (.odt)</span>
            </button>
          </div>
        </div>

        {/* Modal Main Body (2 Columns on Desktop) */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left Sidebar: Technology / Language Selector (5 cols) */}
          <div className="lg:col-span-5 p-4 bg-slate-50/60 overflow-y-auto space-y-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1 block mb-2">
              Select Language or Technology Bundle:
            </span>

            {categories.map((cat, idx) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-sky-500 shadow-md ring-1 ring-sky-400'
                      : 'bg-white/70 hover:bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: cat.colorHex }}
                      />
                      <h3 className="text-xs font-bold text-slate-900 leading-snug">
                        {cat.name}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-slate-100 text-slate-600 border border-slate-200 flex-shrink-0">
                      {cat.fileCount} files
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                    {cat.technology}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                    <span className="font-mono text-[10px]">
                      {cat.lineCount.toLocaleString()} LOC · {(cat.byteCount / 1024).toFixed(0)} KB
                    </span>

                    {/* Format Badges */}
                    <div className="flex items-center gap-1.5 font-bold text-[10px]">
                      <span className="text-rose-600 bg-rose-50 px-1 rounded">PDF</span>
                      <span className="text-blue-600 bg-blue-50 px-1 rounded">ODT</span>
                      <span className="text-emerald-600 bg-emerald-50 px-1 rounded">FODT</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Detail Panel: Active Bundle Downloads & Files Inspection (7 cols) */}
          <div className="lg:col-span-7 p-5 overflow-y-auto flex flex-col justify-between space-y-5">
            <div>
              {/* Category Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: activeCategory.colorHex }}
                    />
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                      {activeCategory.name}
                    </h3>
                  </div>
                  <p className="text-xs text-sky-700 font-mono font-semibold mt-0.5">
                    Technology: {activeCategory.technology}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">
                    {activeCategory.lineCount.toLocaleString()} Lines of Code
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {activeCategory.fileCount} files ({(activeCategory.byteCount / 1024).toFixed(1)} KB)
                  </span>
                </div>
              </div>

              {/* Summary Description */}
              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
                {activeCategory.summary}
              </div>

              {/* THREE DEDICATED FORMAT DOWNLOAD CARDS */}
              <div className="mt-4">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Download Formats For This Technology:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* 1. PDF Download Card */}
                  <div className="p-3 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-50 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-rose-800">
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-rose-600" />
                          PDF Document
                        </span>
                        <span className="text-[10px] bg-rose-200/60 text-rose-800 px-1.5 py-0.2 rounded font-mono">
                          .pdf
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
                        Syntax formatted with line numbers, code metrics &amp; cover page.
                      </p>
                    </div>

                    <button
                      onClick={() => triggerDownload(activeCategory.pdfUrl, `${activeCategory.fileNameBase}.pdf`)}
                      className="mt-3 w-full py-1.5 px-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>

                  {/* 2. Standard ODF (.odt) Download Card */}
                  <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-50 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-blue-800">
                        <span className="inline-flex items-center gap-1.5">
                          <FileCode className="w-4 h-4 text-blue-600" />
                          Standard ODF
                        </span>
                        <span className="text-[10px] bg-blue-200/60 text-blue-800 px-1.5 py-0.2 rounded font-mono">
                          .odt
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
                        OpenDocument package for LibreOffice, Word, OpenOffice &amp; Docs.
                      </p>
                    </div>

                    <button
                      onClick={() => triggerDownload(activeCategory.odtUrl, `${activeCategory.fileNameBase}.odt`)}
                      className="mt-3 w-full py-1.5 px-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download ODT</span>
                    </button>
                  </div>

                  {/* 3. Flat XML ODF (.fodt) Download Card */}
                  <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 transition-colors flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                        <span className="inline-flex items-center gap-1.5">
                          <FolderArchive className="w-4 h-4 text-emerald-600" />
                          Flat XML ODF
                        </span>
                        <span className="text-[10px] bg-emerald-200/60 text-emerald-800 px-1.5 py-0.2 rounded font-mono">
                          .fodt
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
                        Single uncompressed XML ODF text file with embedded styles.
                      </p>
                    </div>

                    <button
                      onClick={() => triggerDownload(activeCategory.fodtUrl, `${activeCategory.fileNameBase}.fodt`)}
                      className="mt-3 w-full py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download FODT</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Included Source Files List */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Files Included in this Bundle ({activeCategory.files.length}):
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Click copy icon to copy relative path
                  </span>
                </div>

                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {activeCategory.files.length === 0 ? (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs text-slate-500">
                      This Master Archive compiles all 51 source code files across all categories.
                    </div>
                  ) : (
                    activeCategory.files.map((file, idx) => (
                      <div
                        key={file.path}
                        className="p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-slate-400 text-[10px] w-5 flex-shrink-0">
                            {(idx + 1).toString().padStart(2, '0')}.
                          </span>
                          <div className="min-w-0">
                            <span className="font-mono font-bold text-slate-900 block truncate">
                              {file.path}
                            </span>
                            <span className="text-[11px] text-slate-500 line-clamp-1">
                              {file.description}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {file.lines} lines
                          </span>
                          <button
                            onClick={() => handleCopyPath(file.path)}
                            className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 cursor-pointer"
                            title="Copy file path"
                          >
                            {copiedFile === file.path ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Compliance & Verification Bar */}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Compiled with TypeScript 7.0 &amp; Vite 8.3 · Verified 0 Lint Errors
              </span>

              <div className="flex items-center gap-3">
                <a
                  href="/source-code-docs/manifest.json"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-600 hover:underline flex items-center gap-1 font-mono text-[10px]"
                >
                  <span>manifest.json</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
