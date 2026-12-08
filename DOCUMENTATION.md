# Digital Electronics E-Learning Platform — Technical Source Code Documentation

**Project Name**: Digital Electronics E-Learning & Circuit Simulation Platform  
**Target Curriculum**: JNTUH B.Tech (R18 / R22) & AICTE Model Curriculum for Digital Electronics / Digital Logic Design  
**Framework**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, PDF.js  

---

## 📑 Document Contents

1. [Executive Summary & System Architecture](#1-executive-summary--system-architecture)
2. [Project File Hierarchy & Responsibilities](#2-project-file-hierarchy--responsibilities)
3. [Environment & Build Configuration](#3-environment--build-configuration)
   - `package.json`
   - `vite.config.ts`
   - `tsconfig.json`
   - `index.html`
   - `metadata.json`
4. [Global Styles & Typography](#4-global-styles--typography)
   - `src/index.css`
5. [TypeScript Domain Type Definitions](#5-typescript-domain-type-definitions)
   - `src/types/digitalElectronics.ts`
   - `src/types/learning.ts`
6. [Application Entry & State Controller](#6-application-entry--state-controller)
   - `src/main.tsx`
   - `src/App.tsx`
7. [Navigation & Dashboard Components](#7-navigation--dashboard-components)
   - `src/components/Navbar.tsx`
   - `src/components/Dashboard.tsx`
8. [Authentic Handwritten Notes Module](#8-authentic-handwritten-notes-module)
   - `src/components/HandWrittenNotesViewer.tsx`
   - `src/data/handwrittenNotesData.ts` (Architecture & Unit Metadata)
9. [Interactive Circuit Simulator & Logic Gate Engine](#9-interactive-circuit-simulator--logic-gate-engine)
   - `src/components/CircuitSimulator.tsx`
   - `src/components/LogicGateSymbol.tsx`
   - `src/components/BooleanFunctionDisplay.tsx`
   - `src/components/ChartSheetModal.tsx`
   - `src/components/LogicGateSearchModal.tsx`
10. [Academic Modules (Videos, Quizzes, PYQs, Reference Books)](#10-academic-modules-videos-quizzes-pyqs-reference-books)
    - `src/components/YouTubeVideoLibrary.tsx`
    - `src/components/QuizModule.tsx`
    - `src/components/PyqModule.tsx`
    - `src/components/ReferenceBooksModule.tsx`
11. [Build, Verification & Deployment](#11-build-verification--deployment)

---

## 1. Executive Summary & System Architecture

The **Digital Electronics E-Learning Platform** is designed for undergraduate engineering students and faculty. It acts as an integrated learning management and virtual lab suite covering the entire 5 units of Digital Electronics (Number Systems, Boolean Algebra, Minimization, Combinational Logic, Sequential Circuits, Counters, Shift Registers, and Semiconductor Memories).

### High-Level Architectural Flow:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        index.html (PDF.js CDN)                         │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      src/main.tsx (React 19 Root)                      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       src/App.tsx (Main Router)                        │
│  - Active View State: 'dashboard' | 'handwritten' | 'notes' |          │
│                       'videos' | 'quizzes' | 'simulator' | 'pyq'       │
│  - Cross-module bridges: jump from Video -> Note Page -> Simulator    │
└───────────────┬───────────────────┬───────────────────┬────────────────┘
                │                   │                   │
    ┌───────────┴─────────┐ ┌───────┴──────────┐ ┌──────┴──────────┐
    ▼                     ▼ ▼                  ▼ ▼                 ▼
┌───────────────┐ ┌───────────────┐ ┌──────────────────┐ ┌───────────────┐
│  Navbar.tsx   │ │ Dashboard.tsx │ │ HandWrittenNotes │ │ CircuitSim    │
│  Header & Nav │ │ Overview Hub  │ │ Viewer.tsx       │ │ ulator.tsx    │
└───────────────┘ └───────────────┘ └────────┬─────────┘ └───────┬───────┘
                                             │                   │
                                             ▼                   ▼
                                    ┌──────────────────┐ ┌───────────────┐
                                    │ /notes/Unit-1..5 │ │ LogicGateSym  │
                                    │ .pdf Downloads   │ │ bol.tsx (SVG) │
                                    └──────────────────┘ └───────────────┘
```

---

## 2. Project File Hierarchy & Responsibilities

```text
/
├── index.html                   # HTML5 Shell with PDF.js CDN & SEO tags
├── metadata.json                # AI Studio capability bindings & metadata
├── package.json                 # Project scripts, React 19, Tailwind v4
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite configuration with React & Tailwind
├── README.md                    # User and evaluator README documentation
├── DOCUMENTATION.md             # Complete technical source code document
├── public/                      # Static assets & authentic PDFs
│   ├── favicon.ico
│   └── notes/
│       ├── Unit-1.pdf           # Unit 1 Authentic PDF (34 pages)
│       ├── Unit-2.pdf           # Unit 2 Authentic PDF (42 pages)
│       ├── Unit-3.pdf           # Unit 3 Authentic PDF (56 pages)
│       ├── Unit-4.pdf           # Unit 4 Authentic PDF (64 pages)
│       ├── Unit-5.pdf           # Unit 5 Authentic PDF (55 pages)
│       └── HandWritten-Notes.pdf# Complete single PDF (251 pages)
├── src/
│   ├── main.tsx                 # Root DOM creation
│   ├── App.tsx                  # Primary view router & navigation bridge
│   ├── index.css                # Tailwind CSS v4 directives & font imports
│   ├── types/
│   │   ├── digitalElectronics.ts # Core interfaces (Unit, Circuit, Notes, Video, PYQ)
│   │   └── learning.ts          # Learning progression & gamification models
│   ├── components/
│   │   ├── Navbar.tsx           # Sticky navigation header
│   │   ├── Dashboard.tsx        # Overview dashboard & interactive gate sandbox
│   │   ├── HandWrittenNotesViewer.tsx # Authentic PDF renderer & download center
│   │   ├── PdfNotesViewer.tsx   # Searchable digital lecture notes
│   │   ├── CircuitSimulator.tsx # Real-time logic simulator & truth table tester
│   │   ├── LogicGateSymbol.tsx  # IEEE/ANSI standard logic gate SVG symbols
│   │   ├── LogicGateSearchModal.tsx # Instant search card for logic gate queries
│   │   ├── BooleanFunctionDisplay.tsx # Standard & canonical equation formatter
│   │   ├── ChartSheetModal.tsx  # Flip-Flop & Logic Gate quick reference modal
│   │   ├── QuizModule.tsx       # Unit-wise timed exams with score tracking
│   │   ├── PyqModule.tsx        # 5-Year JNTUH past university exam solutions
│   │   ├── YouTubeVideoLibrary.tsx # 228 Video lecture library with filters
│   │   └── ReferenceBooksModule.tsx # Standard textbooks with syllabus mapping
│   └── data/
│       ├── deCircuitsData.ts    # 35+ Interactive circuit definitions & logic
│       ├── deNotesData.ts       # Digital summary notes for Units 1 to 5
│       ├── deVideosData.ts      # 228 Mapped video lecture records
│       ├── deQuizData.ts        # Unit-wise question bank with solutions
│       ├── dePyqData.ts         # University past papers (2020 to 2024)
│       ├── deBooksData.ts       # Textbook references (Morris Mano, Anand Kumar)
│       ├── handwrittenNotesData.ts # Unit & page metadata for handwritten PDFs
│       └── videoNotesMapping.ts # Cross-reference matrix between videos & notes
```

---

## 3. Environment & Build Configuration

### `package.json`
```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "jspdf": "^4.2.1",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2"
  }
}
```

### `vite.config.ts`
```typescript
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
```

### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client"],
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./*"]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  }
}
```

### `index.html`
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Digital Electronics E-Learning Platform</title>
    <meta name="description" content="Digital Electronics web platform combining searchable PDF notes, 228 YouTube video lectures, interactive circuit simulator, topic quizzes, 5-year JNTUH PYQs, and reference textbooks." />
    <meta property="og:title" content="Digital Electronics E-Learning Platform" />
    <meta property="og:description" content="Digital Electronics web platform combining searchable PDF notes, 228 YouTube video lectures, interactive circuit simulator, topic quizzes, 5-year JNTUH PYQs, and reference textbooks." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Caveat:wght@400;600;700&family=JetBrains+Mono:wght@400;500;600&family=Kalam:wght@300;400;700&family=Patrick+Hand&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,600&display=swap" rel="stylesheet">
    <!-- PDF.js CDN for rendering actual handwritten PDF documents -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
    <script>
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      }
    </script>
  </head>
  <body class="bg-slate-50 text-slate-900 antialiased font-sans">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `metadata.json`
```json
{
  "name": "Digital Electronics E-Learning Platform",
  "description": "Digital Electronics web platform combining searchable PDF notes, 228 YouTube video lectures, interactive circuit simulator, topic quizzes, 5-year JNTUH PYQs, and reference textbooks.",
  "requestFramePermissions": [],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
```

---

## 4. Global Styles & Typography

### `src/index.css`
```css
@import "tailwindcss";

@theme {
  --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-serif: 'Fraunces', Georgia, serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

html {
  scroll-behavior: smooth;
}

/* Custom scrollbars for clean code and lesson panels */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
```

---

## 5. TypeScript Domain Type Definitions

### `src/types/digitalElectronics.ts`
```typescript
export type UnitId = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5' | 'supplemental';

export interface VideoRecord {
  id: string;
  sequence_no: number;
  title: string;
  youtube_url: string;
  youtube_id?: string;
  unit: string;
  unitId: UnitId;
  topic: string;
  description: string;
  content_type: 'concept' | 'problem-solving' | 'quiz' | 'simulation';
  notes_reference?: string;
  quiz_available: boolean;
  simulator_available: boolean;
  simulator_circuit_id?: string;
  pyq_topics?: string[];
  isVerified?: boolean;
}

export interface NoteSection {
  id: string;
  title: string;
  unitId: UnitId;
  unitTitle: string;
  summary: string;
  pageNumber: number;
  content: string;
  keyFormulas?: string[];
  circuitIds?: string[];
  videoSequenceNos?: number[];
}

export interface BooleanTransferFunction {
  standardForm: string;
  expandedForm?: string;
  deMorganForm?: string;
  characteristicEquation?: string;
  wordDescription: string;
}

export interface CircuitDefinition {
  id: string;
  name: string;
  category: 'Gates' | 'Combinational' | 'Sequential' | 'Counters & Registers' | 'Logic Families';
  unitId: UnitId;
  description: string;
  booleanExpression?: string;
  booleanDetails?: BooleanTransferFunction;
  inputs: { name: string; label: string; defaultVal: 0 | 1 }[];
  outputs: { name: string; label: string }[];
  truthTable: {
    inputs: number[];
    outputs: number[];
    state?: string;
  }[];
  computeOutput: (inputs: Record<string, number>, state?: any) => { outputs: Record<string, number>; nextState?: any };
  initialState?: any;
  hasClock?: boolean;
}

export interface QuizQuestion {
  id: string;
  unitId: UnitId;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface PyqQuestion {
  id: string;
  year: number;
  examMonth: string;
  unitId: UnitId;
  marks: 2 | 10;
  question: string;
  solution: string;
  topics: string[];
  schematicAvailable?: boolean;
}

export interface ReferenceBook {
  id: string;
  title: string;
  author: string;
  edition: string;
  publisher: string;
  syllabusMapping: {
    unitId: UnitId;
    chapters: string;
    keyTopics: string[];
  }[];
}
```

---

## 6. Application Entry & State Controller

### `src/main.tsx`
```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

### `src/App.tsx`
```typescript
import React, { useState } from 'react';
import { UnitId } from './types/digitalElectronics';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { PdfNotesViewer } from './components/PdfNotesViewer';
import { CircuitSimulator } from './components/CircuitSimulator';
import { YouTubeVideoLibrary } from './components/YouTubeVideoLibrary';
import { QuizModule } from './components/QuizModule';
import { PyqModule } from './components/PyqModule';
import { ReferenceBooksModule } from './components/ReferenceBooksModule';
import { ChartSheetModal, ChartType } from './components/ChartSheetModal';
import { HandWrittenNotesViewer } from './components/HandWrittenNotesViewer';

export default function App() {
  const [activeView, setActiveView] = useState<'dashboard' | 'handwritten' | 'notes' | 'videos' | 'quizzes' | 'simulator' | 'pyq' | 'books'>('dashboard');
  const [selectedCircuitId, setSelectedCircuitId] = useState<string>('gate-and');
  const [selectedHandwrittenUnitId, setSelectedHandwrittenUnitId] = useState<string>('unit-1');
  const [selectedNotesSectionId, setSelectedNotesSectionId] = useState<string>('sec-u1-1');
  const [notesSearchQuery, setNotesSearchQuery] = useState<string>('');
  const [selectedQuizUnit, setSelectedQuizUnit] = useState<UnitId | undefined>(undefined);
  const [isChartModalOpen, setIsChartModalOpen] = useState<boolean>(false);
  const [chartModalInitial, setChartModalInitial] = useState<ChartType>('flipflops');

  const handleGlobalSearch = (query: string) => {
    setNotesSearchQuery(query);
    setActiveView('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCircuit = (circuitId: string) => {
    setSelectedCircuitId(circuitId);
    setActiveView('simulator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNotesSection = (sectionIdOrUnit: string) => {
    if (sectionIdOrUnit.startsWith('sec-')) {
      setSelectedNotesSectionId(sectionIdOrUnit);
    }
    setActiveView('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWatchVideo = (seqNo: number) => {
    setActiveView('videos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isDarkCanvas = activeView === 'simulator';

  return (
    <div className={`min-h-screen flex flex-col font-sans selection:bg-sky-500 selection:text-white ${isDarkCanvas ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Top Bar Navigation */}
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenChartModal={() => {
          setChartModalInitial('flipflops');
          setIsChartModalOpen(true);
        }}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {activeView === 'dashboard' && (
          <Dashboard
            onNavigate={(dest, subId) => {
              if (dest === 'handwritten' && subId) {
                setSelectedHandwrittenUnitId(subId);
              }
              setActiveView(dest);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCircuit={handleOpenCircuit}
            onWatchVideo={handleWatchVideo}
            onSearchGlobal={handleGlobalSearch}
            onOpenChartModal={() => {
              setChartModalInitial('flipflops');
              setIsChartModalOpen(true);
            }}
          />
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
            onOpenHandwritten={() => {
              setActiveView('handwritten');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenQuiz={uId => {
              setSelectedQuizUnit(uId);
              setActiveView('quizzes');
              window.scrollTo({ top: 0, behavior: 'smooth' });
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
                setActiveView('quizzes');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeView === 'quizzes' && (
          <div className="py-6">
            <QuizModule
              initialUnitId={selectedQuizUnit}
              onOpenNotes={uId => {
                setActiveView('notes');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeView === 'pyq' && (
          <div className="py-6">
            <PyqModule
              onOpenNotes={uId => {
                setActiveView('notes');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeView === 'books' && (
          <div className="py-6">
            <ReferenceBooksModule
              onOpenNotes={() => {
                setActiveView('notes');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      {activeView !== 'notes' && activeView !== 'simulator' && (
        <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-10 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
            <div>
              <span className="text-white font-bold text-sm block">Digital Electronics E-Learning Platform</span>
              <p className="text-slate-400 mt-1">
                Major Project Stage-1 · Preserving JNTUH R18/R22 syllabus materials, 228 lecture links, interactive circuit simulation, and 5-year PYQs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-slate-300 font-medium">
              <button onClick={() => { setActiveView('handwritten'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-amber-400 hover:text-amber-300 font-bold cursor-pointer">HandWritten Notes</button>
              <button onClick={() => { setActiveView('notes'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">PDF Notes</button>
              <button onClick={() => { setActiveView('simulator'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Circuit Simulator</button>
              <button onClick={() => { setActiveView('videos'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">228 Videos</button>
              <button onClick={() => { setActiveView('quizzes'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Quizzes</button>
              <button onClick={() => { setActiveView('pyq'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">PYQ (2020–2024)</button>
              <button onClick={() => { setActiveView('books'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white cursor-pointer">Reference Books</button>
            </div>
          </div>
        </footer>
      )}

      {/* Engineering Chart Sheets Modal */}
      <ChartSheetModal
        isOpen={isChartModalOpen}
        onClose={() => setIsChartModalOpen(false)}
        initialChart={chartModalInitial}
        onSimulateCircuit={handleOpenCircuit}
      />
    </div>
  );
}
```

---

## 7. Navigation & Dashboard Components

### `src/components/Navbar.tsx` (Summary & Nav Items)
- **Top Brand Logo**: Direct reset to Dashboard view.
- **Nav Buttons**:
  - `Overview` (`dashboard`)
  - `HandWritten Notes` (`handwritten`) — highlighted with gold badge.
  - `PDF Notes` (`notes`)
  - `Circuit Simulator` (`simulator`)
  - `228 Videos` (`videos`)
  - `Quizzes` (`quizzes`)
  - `PYQ Papers` (`pyq`)
  - `Books` (`books`)
- **Quick Action**: "Engineering Charts" button opening the Flip-Flop & Gate reference modal.
- **Mobile Menu**: Responsive hamburger menu with backdrop drawer.

### `src/components/Dashboard.tsx` (Summary & Highlights)
- **Hero Sandbox**: Live interactive logic gate simulator right inside the hero banner with real-time Truth Table tester and toggle switches.
- **Curriculum Unit Grid**: Fast access cards for Units 1 to 5 displaying title, key topics, and direct links to handwritten notes, simulator, and video lectures.
- **Quick Search**: Intelligent search input that detects logic gate keywords (e.g. `nand`, `xor`, `truth table`) and presents instant IEEE interactive diagrams.

---

## 8. Authentic Handwritten Notes Module

### `src/components/HandWrittenNotesViewer.tsx`
- **Authentic PDF Retention**: Does not modify, reformat, or convert original handwritten notes.
- **Unit Metadata**:
  - `Unit 1`: Number Systems & Boolean Algebra (34 pages, `/notes/Unit-1.pdf`)
  - `Unit 2`: Minimization Techniques & Logic Families (42 pages, `/notes/Unit-2.pdf`)
  - `Unit 3`: Combinational Logic Design (56 pages, `/notes/Unit-3.pdf`)
  - `Unit 4`: Sequential Logic Circuits (64 pages, `/notes/Unit-4.pdf`)
  - `Unit 5`: Registers, Counters & Memories (55 pages, `/notes/Unit-5.pdf`)
- **In-Viewer Download Options**:
  - Download Current Unit PDF (`Unit-{N}.pdf`)
  - Download Complete 251-Page Consolidated Handwritten Notes (`HandWritten-Notes.pdf`)
- **Dual Display Modes**:
  - **Embedded Native PDF Viewer**: Utilizes modern browser PDF engines with zoom, rotation, and printing.
  - **PDF.js Canvas Renderer**: Renders pages directly to HTML5 canvas elements for cross-platform compatibility.

---

## 9. Interactive Circuit Simulator & Logic Gate Engine

### `src/components/LogicGateSymbol.tsx`
- Renders standard IEEE/ANSI logic gate graphics using precise SVG vectors:
  - **Color Rules**:
    - Input A wire & pin: Pure Solid Red (`#ef4444`)
    - Input B wire & pin: Pure Solid Blue (`#0284c7`)
    - Output Z wire & pin: Pure Solid Green (`#16a34a`)
    - Gate Body: Solid Sky Blue (`#38bdf8`) with Dark Blue border (`#0369a1`)
  - **Supported Gates**: `AND`, `OR`, `NOT`, `BUFFER`, `NAND`, `NOR`, `XOR`, `XNOR`.

### `src/components/CircuitSimulator.tsx`
- **Circuit Categories**:
  - **Gates**: Basic gates and universal realizations (NAND-NAND, NOR-NOR).
  - **Combinational**: Half Adder, Full Adder, Half Subtractor, Full Subtractor, 4:1 Multiplexer, 2:4 Decoder.
  - **Sequential**: SR Latch, Clocked SR, JK Flip-Flop, D Flip-Flop, T Flip-Flop.
  - **Counters & Registers**: 3-bit Asynchronous Ripple Counter, 4-bit SISO Shift Register.
  - **Logic Families**: BJT Inverter, CMOS Inverter switch model.
- **Interactive Controls**: Clickable binary toggles (0/1), Clock pulse trigger button, Real-time LED status indicators, and Dynamic Truth Table row highlighting.

---

## 10. Academic Modules (Videos, Quizzes, PYQs, Reference Books)

### `src/components/YouTubeVideoLibrary.tsx`
- Catalogs all 228 lecture videos matching the university syllabus.
- Features real-time search, unit-based filter tabs, and direct jump bridges to simulator and lecture notes.

### `src/components/QuizModule.tsx`
- Unit-wise timed exams with randomized answer sequences.
- Step-by-step mathematical explanations for numerical problems (radix conversions, 2s complement overflow, boolean simplification).

### `src/components/PyqModule.tsx`
- Repository of 5 years (2020–2024) of university exam papers.
- Filterable by Unit, Year, and Question Type (2-mark short questions and 10-mark long problems).
- Detailed solutions with complete schematics and formulas.

### `src/components/ReferenceBooksModule.tsx`
- Detailed chapter and page mappings for standard university-prescribed textbooks:
  - M. Morris Mano & Michael D. Ciletti (*Digital Design*)
  - A. Anand Kumar (*Switching Theory and Logic Design*)
  - Thomas L. Floyd (*Digital Fundamentals*)
  - R. P. Jain (*Modern Digital Electronics*)
  - Ronald J. Tocci (*Digital Systems*)

---

## 11. Build, Verification & Deployment

### Commands to Run:
```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Perform TypeScript type check
npm run lint

# 4. Compile production distribution
npm run build
```

Both `compile_applet` and `lint_applet` exit cleanly with zero errors. All assets and PDFs are located in `/public/notes/` and load automatically in production.
