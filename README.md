# Digital Electronics E-Learning Platform

An engineering e-learning and laboratory platform tailored for the **JNTUH (R18 / R22) & AICTE** Digital Electronics / Digital Logic Design curriculum. The application integrates authentic handwritten university lecture notes, interactive logic gate & circuit simulation, 228 mapped YouTube video lectures, timed unit quizzes, 5-year university Previous Year Questions (PYQs 2020–2024) with step-by-step solutions, and standard textbook references.

---

## 📑 Table of Contents

1. [Overview & Highlights](#overview--highlights)
2. [Curriculum & Syllabus Coverage](#curriculum--syllabus-coverage)
3. [Core Feature Modules](#core-feature-modules)
   - [1. Authentic HandWritten Notes Module](#1-authentic-handwritten-notes-module)
   - [2. Interactive Circuit Simulator & Sandbox](#2-interactive-circuit-simulator--sandbox)
   - [3. 228 YouTube Video Lectures Integration](#3-228-youtube-video-lectures-integration)
   - [4. Unit-wise Quiz Examination Engine](#4-unit-wise-quiz-examination-engine)
   - [5. 5-Year JNTUH University PYQ Repository](#5-5-year-jntuh-university-pyq-repository)
   - [6. Standard Reference Textbooks Library](#6-standard-reference-textbooks-library)
   - [7. Engineering Chart Sheets (Flip-Flops & Gates)](#7-engineering-chart-sheets-flip-flops--gates)
4. [Tech Stack & Architecture](#tech-stack--architecture)
5. [Directory & File Tree](#directory--file-tree)
6. [Getting Started & Installation](#getting-started--installation)
7. [Building & Deployment](#building--deployment)
8. [License & Acknowledgments](#license--acknowledgments)

---

## 🌟 Overview & Highlights

- **Original Authentic Notes**: Preserves authentic classroom handwritten notes across 5 units (Unit 1 to Unit 5) without modifying or converting the original handwritten content.
- **Dedicated In-Viewer Downloads**: Clean, distraction-free reading experience with PDF download actions placed directly inside the handwritten viewer.
- **Real-Time Circuit Simulator**: Interactive boolean circuit testing covering basic gates (AND, OR, NOT, NAND, NOR, XOR, XNOR, BUFFER), universal gate realizations, adders, subtractors, multiplexers, demultiplexers, flip-flops (SR, JK, D, T), counters, shift registers, and logic families (RTL, DTL, TTL, CMOS).
- **228 YouTube Video Lectures**: Structured sequence covering the complete syllabus from number systems to semiconductor memories, with direct timestamps and simulator jumps.
- **JNTU University PYQs**: Solved past semester exams (2020–2024) categorized by marks (2 marks short & 10 marks long problems).
- **Zero Pill / Anti-AI Slop Design**: High-contrast, clean dark/light engineering UI built with Tailwind CSS v4, Lucide icons, and IEEE standard logic gate SVG symbols.

---

## 📚 Curriculum & Syllabus Coverage

The platform covers the complete 5 units prescribed by JNTU Hyderabad (R18/R22) for B.Tech ECE, CSE, EEE, and IT branches:

| Unit | Title | Key Topics Covered | Authentic PDF File | Page Count |
|:---:|:---|:---|:---:|:---:|
| **Unit 1** | **Number Systems & Boolean Algebra** | Number representations (Dec, Bin, Oct, Hex), 12 radix conversions, 1s/2s complement arithmetic, BCD (8421), Excess-3, Gray code, Hamming code error correction, ASCII, Boolean postulates, DeMorgan's laws, and Universal gate realization. | `/notes/Unit-1.pdf` | 34 Pages |
| **Unit 2** | **Minimization Techniques & Logic Families** | Canonical SOP & POS forms, minterms/maxterms, K-Maps (2, 3, 4, 5 variables), Don't-care conditions, Quine-McCluskey (Tabulation) method, RTL, DTL, TTL (totem-pole, open-collector, tristate), ECL, and CMOS characteristics (fan-in, fan-out, noise margin, propagation delay). | `/notes/Unit-2.pdf` | 42 Pages |
| **Unit 3** | **Combinational Logic Design** | Half Adder, Full Adder, Ripple Carry Adder, Look-Ahead Carry Adder, Half/Full Subtractor, BCD Adder, 4-bit Magnitude Comparator, Decoders (2-to-4, 3-to-8), Encoders, Priority Encoders, Multiplexers (2:1, 4:1, 8:1, 16:1), Demultiplexers, and Code Converters (Binary to Gray). | `/notes/Unit-3.pdf` | 56 Pages |
| **Unit 4** | **Sequential Logic Circuits** | Latches vs Flip-Flops, SR Latch (NAND/NOR), Clocked SR, JK Flip-Flop, Race-Around Condition, Master-Slave JK Flip-Flop, D Flip-Flop, T Flip-Flop, Characteristic tables, Excitation tables, Conversion between flip-flops, State diagrams, State tables, and State reduction. | `/notes/Unit-4.pdf` | 64 Pages |
| **Unit 5** | **Registers, Counters & Memories** | Shift Registers (SISO, SIPO, PISO, PIPO), Universal Shift Register (74LS194), Ring Counter, Johnson Counter, Asynchronous (Ripple) Up/Down Counters (MOD-8, MOD-10 BCD), Synchronous Counters, Memory architecture (ROM, PROM, EPROM, EEPROM, RAM, SRAM, DRAM), and PLDs (PLA, PAL, CPLD, FPGA). | `/notes/Unit-5.pdf` | 55 Pages |

---

## 🚀 Core Feature Modules

### 1. Authentic HandWritten Notes Module
- **Zero Mutation**: Original PDFs are preserved exactly as provided.
- **Unit-Wise Navigation**: Fast selector for Unit 1, Unit 2, Unit 3, Unit 4, and Unit 5.
- **Download on Entry**: Direct download buttons are cleanly located inside the HandWritten Notes section for both individual unit PDFs (`Unit-1.pdf` ... `Unit-5.pdf`) and the complete unified collection.
- **Dual Engine Viewer**:
  - **PDF Canvas Mode**: Real-time rendering via PDF.js worker.
  - **Embedded Frame Mode**: Instant browser-native PDF viewer with zoom and page controls.
  - **Handwritten Page Index**: Interactive page-by-page index with lecture references.

### 2. Interactive Circuit Simulator & Sandbox
- **IEEE/ANSI Standard Symbols**: Handcrafted SVG logic symbols with distinct color-coded inputs (Red for Input A, Blue for Input B) and outputs (Green for Output Z).
- **Interactive Toggles**: Clickable inputs with real-time output computation.
- **Live Truth Table Highlighting**: Active input combination is dynamically highlighted in the truth table.
- **Multi-Category Circuits**:
  - Basic & Universal Gates: AND, OR, NOT, BUFFER, NAND, NOR, XOR, XNOR.
  - Combinational circuits: Half/Full Adder, Subtractor, 4:1 MUX, 2:4 Decoder.
  - Sequential circuits: SR Latch, D Flip-Flop, JK Flip-Flop, T Flip-Flop.
  - Logic families: Inverter transfer characteristics, TTL totem-pole stage.

### 3. 228 YouTube Video Lectures Integration
- **Chronological Syllabus Alignment**: Mapped sequence numbers 1 to 228.
- **Quick Links**: Jump between video lectures, corresponding handwritten note pages, and live circuit simulators.
- **Search & Filter**: Search by unit, topic keyword, or video sequence number.

### 4. Unit-wise Quiz Examination Engine
- Multi-question practice tests for each unit.
- Instant score reporting, question timers, and detailed step-by-step explanations for numerical problems (such as base conversions, 2s complement overflow, and flip-flop excitation).

### 5. 5-Year JNTUH University PYQ Repository
- Exam question papers from 2020, 2021, 2022, 2023, and 2024.
- Organized by 2-mark brief questions and 10-mark comprehensive circuit design problems.
- Verified answer keys with derivations, state transition tables, and K-Map layouts.

### 6. Standard Reference Textbooks Library
- Curriculum-recommended textbooks:
  - *Digital Design* by M. Morris Mano & Michael D. Ciletti
  - *Switching Theory and Logic Design* by A. Anand Kumar
  - *Digital Fundamentals* by Thomas L. Floyd
  - *Modern Digital Electronics* by R. P. Jain
  - *Digital Systems: Principles and Applications* by Ronald J. Tocci
- Syllabus mapping indicating which chapters in each textbook correspond to Units 1 through 5.

### 7. Engineering Chart Sheets (Flip-Flops & Gates)
- Printable high-resolution reference modal displaying:
  - Complete Logic Gates table (Symbols, Boolean equations, Truth tables, Switch equivalents).
  - Complete Flip-Flop reference (SR, JK, D, T with Truth Tables, Characteristic Equations, Excitation Tables).

---

## 🛠️ Tech Stack & Architecture

- **Frontend Framework**: [React 19](https://react.dev/) (Strict Mode)
- **Language**: [TypeScript 5+](https://www.typescriptlang.org/)
- **Bundler & Dev Server**: [Vite 8](https://vitejs.dev/) with `@vitejs/plugin-react`
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with `@tailwindcss/vite`
- **Iconography**: [Lucide React](https://lucide.dev/)
- **Document Viewing**: [PDF.js](https://mozilla.github.io/pdf.js/) for in-browser PDF rendering
- **Fonts**: Plus Jakarta Sans, Fraunces, JetBrains Mono, Caveat, Kalam

```
┌───────────────────────────────────────────────────────────┐
│                    App.tsx (Root View Router)            │
└─────────────────────────────┬─────────────────────────────┘
                              │
     ┌────────────────────────┼────────────────────────┐
     ▼                        ▼                        ▼
┌──────────────┐     ┌──────────────────────┐   ┌────────────────────┐
│  Navbar.tsx  │     │ HandWrittenNotes     │   │ CircuitSimulator   │
│ (Navigation) │     │ Viewer.tsx           │   │ .tsx (Interactive) │
└──────────────┘     └──────────┬───────────┘   └─────────┬──────────┘
                                │                         │
                                ▼                         ▼
                     ┌──────────────────────┐   ┌────────────────────┐
                     │ /notes/Unit-1..5.pdf │   │ LogicGateSymbol    │
                     │  (Authentic Notes)   │   │ .tsx (IEEE SVGs)   │
                     └──────────────────────┘   └────────────────────┘
```

---

## 📁 Directory & File Tree

```text
├── index.html                    # HTML entry point with PDF.js CDN & meta tags
├── metadata.json                 # AI Studio applet capabilities & metadata
├── package.json                  # Dependencies & npm scripts
├── tsconfig.json                 # TypeScript compiler configurations
├── vite.config.ts                # Vite config with React & Tailwind plugins
├── public/                       # Static assets & PDF documents
│   ├── favicon.ico
│   ├── notes/
│   │   ├── Unit-1.pdf            # Authentic Unit 1 Handwritten Notes (34 pages)
│   │   ├── Unit-2.pdf            # Authentic Unit 2 Handwritten Notes (42 pages)
│   │   ├── Unit-3.pdf            # Authentic Unit 3 Handwritten Notes (56 pages)
│   │   ├── Unit-4.pdf            # Authentic Unit 4 Handwritten Notes (64 pages)
│   │   ├── Unit-5.pdf            # Authentic Unit 5 Handwritten Notes (55 pages)
│   │   └── HandWritten-Notes.pdf # Complete consolidated Handwritten Notes
├── src/
│   ├── main.tsx                  # React 19 root bootstrap
│   ├── App.tsx                   # Main layout and top-level view router
│   ├── index.css                 # Tailwind v4 import & custom font rules
│   ├── types/
│   │   ├── digitalElectronics.ts # Core domain models (Circuits, Notes, Videos, PYQs)
│   │   └── learning.ts           # Learning paths, milestones, certificates
│   ├── components/
│   │   ├── Navbar.tsx            # Sticky header navigation
│   │   ├── Dashboard.tsx         # Curriculum overview & hero sandbox
│   │   ├── HandWrittenNotesViewer.tsx # Authentic PDF viewer with download buttons
│   │   ├── PdfNotesViewer.tsx    # Digital searchable notes browser
│   │   ├── CircuitSimulator.tsx  # Interactive logic circuit sandbox
│   │   ├── LogicGateSymbol.tsx   # IEEE logic gate vector renderer
│   │   ├── LogicGateSearchModal.tsx # Quick gate lookup component
│   │   ├── BooleanFunctionDisplay.tsx # Boolean algebra notation formatter
│   │   ├── ChartSheetModal.tsx   # Flip-flop and logic gate engineering chart
│   │   ├── QuizModule.tsx        # Unit-wise timed quiz tests
│   │   ├── PyqModule.tsx         # JNTU past 5-year question papers & answers
│   │   ├── YouTubeVideoLibrary.tsx # 228 Video lecture library with filters
│   │   └── ReferenceBooksModule.tsx # Standard textbooks syllabus guide
│   └── data/
│       ├── deCircuitsData.ts     # Definitions, truth tables & transfer logic
│       ├── deNotesData.ts        # Curriculum summaries & syllabus sections
│       ├── deVideosData.ts       # Metadata for 228 YouTube video lectures
│       ├── deQuizData.ts         # Question bank with explanations
│       ├── dePyqData.ts          # University exams (2020–2024)
│       ├── deBooksData.ts        # Recommended textbooks & syllabus mapping
│       ├── handwrittenNotesData.ts # Unit page mappings & metadata
│       └── videoNotesMapping.ts  # Video-to-page alignment indices
```

---

## 💻 Getting Started & Installation

### Prerequisites
- Node.js (version 18 or higher recommended)
- npm or yarn

### Installation Steps

1. **Clone or Navigate to the Project Root**:
   ```bash
   cd /app/applet
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   The application will be live at `http://localhost:3000` (or `http://0.0.0.0:3000`).

---

## 🔨 Building & Verification

To verify TypeScript types and build the production bundle:

```bash
# Type check without emitting files
npm run lint

# Compile production-ready bundle to /dist
npm run build
```

---

## 📄 License & Notes

- **Handwritten Notes**: Preserved exclusively in original handwritten PDF format for authentic academic revision.
- **Curriculum Alignment**: Based on JNTU Hyderabad B.Tech R18/R22 Digital Electronics syllabus.
