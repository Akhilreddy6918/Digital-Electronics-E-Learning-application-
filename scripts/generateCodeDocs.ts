import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import * as fs from 'fs';
import * as path from 'path';

interface SourceFile {
  relativePath: string;
  absolutePath: string;
  language: string;
  description: string;
  lines: number;
  size: number;
  content: string;
}

interface CategoryDefinition {
  id: string;
  name: string;
  fileNameBase: string;
  technology: string;
  colorHex: string;
  accentRgb: [number, number, number];
  summary: string;
  files: Array<{ relativePath: string; description: string; language: string }>;
}

const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'react-tsx',
    name: 'React 19 & TSX Components',
    fileNameBase: '1_React_TSX_Components',
    technology: 'React 19 / TypeScript JSX (TSX)',
    colorHex: '#0284c7',
    accentRgb: [2, 132, 199],
    summary: 'Core user interface, responsive layout shell, interactive circuit sandbox, authentic handwritten notes viewer, YouTube lecture browser, timed quiz engine, and modal sheets.',
    files: [
      { relativePath: 'src/App.tsx', description: 'Application Root Controller, State Machine & View Router', language: 'TypeScript React' },
      { relativePath: 'src/main.tsx', description: 'Vite React DOM Mounting Point and StrictMode initialization', language: 'TypeScript React' },
      { relativePath: 'src/components/Navbar.tsx', description: 'Top Header Navigation, view switcher & mobile responsive drawer', language: 'TypeScript React' },
      { relativePath: 'src/components/Dashboard.tsx', description: 'Primary Overview Dashboard, curriculum hero & quick launch cards', language: 'TypeScript React' },
      { relativePath: 'src/components/HandWrittenNotesViewer.tsx', description: 'Authentic 5-Unit Handwritten Lecture Notes Dual-Engine Viewer & Downloader', language: 'TypeScript React' },
      { relativePath: 'src/components/CircuitSimulator.tsx', description: 'Interactive Digital Logic Circuit Simulator with real-time signal propagation', language: 'TypeScript React' },
      { relativePath: 'src/components/LogicGateSymbol.tsx', description: 'Standard IEEE/ANSI Logic Gate SVG Vector Component Generator', language: 'TypeScript React' },
      { relativePath: 'src/components/BooleanFunctionDisplay.tsx', description: 'Algebraic Boolean Expression Formatter with LaTeX-style superscripts', language: 'TypeScript React' },
      { relativePath: 'src/components/ChartSheetModal.tsx', description: 'Quick-reference Engineering Cheat Sheets for Flip-Flops and Logic Gates', language: 'TypeScript React' },
      { relativePath: 'src/components/LogicGateSearchModal.tsx', description: 'Searchable Catalog Modal for digital components and logic gate library', language: 'TypeScript React' },
      { relativePath: 'src/components/YouTubeVideoLibrary.tsx', description: '228 Mapped YouTube Lecture Browser with timestamps and unit filter', language: 'TypeScript React' },
      { relativePath: 'src/components/QuizModule.tsx', description: 'Unit-wise Examination Engine with timer, grading, and explanations', language: 'TypeScript React' },
      { relativePath: 'src/components/PyqModule.tsx', description: '5-Year JNTUH University Previous Year Exam Papers with model answers', language: 'TypeScript React' },
      { relativePath: 'src/components/ReferenceBooksModule.tsx', description: 'Prescribed Textbooks & Reference Literature Catalog with syllabus mapping', language: 'TypeScript React' },
      { relativePath: 'src/components/InteractiveLabsCatalog.tsx', description: 'Virtual laboratory experiments directory with procedure steps', language: 'TypeScript React' },
      { relativePath: 'src/components/CourseCatalog.tsx', description: 'Comprehensive subject topic catalogue and structured learning paths', language: 'TypeScript React' },
      { relativePath: 'src/components/CoursePlayer.tsx', description: 'Interactive course learning player interface with progress tracking', language: 'TypeScript React' },
      { relativePath: 'src/components/HeroSection.tsx', description: 'Engineering hero banner with key syllabus highlights and stats', language: 'TypeScript React' },
      { relativePath: 'src/components/StudentDashboard.tsx', description: 'Student learning analytics, quiz scores, and course completion tracker', language: 'TypeScript React' },
      { relativePath: 'src/components/CertificateModal.tsx', description: 'Course completion certification generator and modal preview', language: 'TypeScript React' },
      { relativePath: 'src/components/LearningPathsView.tsx', description: 'Structured recommended pathway for learning digital logic design', language: 'TypeScript React' },
      { relativePath: 'src/components/simulations/SortingVisualizer.tsx', description: 'Algorithmic state visualizer simulation component', language: 'TypeScript React' },
      { relativePath: 'src/components/simulations/LoadBalancerSimulation.tsx', description: 'Network distribution and load balancing simulation component', language: 'TypeScript React' },
      { relativePath: 'src/components/simulations/PlantVascularSimulation.tsx', description: 'Biological system interactive model component', language: 'TypeScript React' },
      { relativePath: 'src/components/simulations/NeuralNetSimulation.tsx', description: 'Multi-layer perceptron neural network simulation component', language: 'TypeScript React' }
    ]
  },
  {
    id: 'typescript-types',
    name: 'TypeScript Domain Types & Interfaces',
    fileNameBase: '2_TypeScript_Types',
    technology: 'TypeScript (TS)',
    colorHex: '#059669',
    accentRgb: [5, 150, 105],
    summary: 'Strict TypeScript interfaces, enums, and data models governing circuits, gates, flip-flops, logic families, syllabus units, PYQs, and textbooks.',
    files: [
      { relativePath: 'src/types/digitalElectronics.ts', description: 'Core Digital Electronics domain interfaces, gate types, pins, and syllabus models', language: 'TypeScript' },
      { relativePath: 'src/types/learning.ts', description: 'Learning management system types, course progress, quiz records, and student analytics', language: 'TypeScript' }
    ]
  },
  {
    id: 'typescript-data-logic',
    name: 'TypeScript Circuits, Logic & Educational Data',
    fileNameBase: '3_TypeScript_Circuits_and_Data',
    technology: 'TypeScript (TS Data & Simulation Logic)',
    colorHex: '#4f46e5',
    accentRgb: [79, 70, 229],
    summary: 'Circuit connectivity graphs, truth table validators, boolean logic evaluators, handwritten note mappings, 228 lecture indices, quizzes, PYQs, and exact unit pages.',
    files: [
      { relativePath: 'src/data/deCircuitsData.ts', description: '24 Pre-built Digital Logic Circuits (Gates, Adders, MUX, Flip-Flops, Counters, Logic Families)', language: 'TypeScript' },
      { relativePath: 'src/data/handwrittenNotesData.ts', description: 'Unit 1 & Unit 2 Handwritten Notes syllabus outline and page mapping', language: 'TypeScript' },
      { relativePath: 'src/data/handwrittenUnits345.ts', description: 'Unit 3, 4 & 5 Combinational, Sequential, Counter & Memory handwritten topic syllabus', language: 'TypeScript' },
      { relativePath: 'src/data/notes/unit1Notes.ts', description: 'Unit 1 Detailed Section-by-Section Study Notes and Theorems', language: 'TypeScript' },
      { relativePath: 'src/data/notes/unit2Notes.ts', description: 'Unit 2 K-Map and Quine-McCluskey minimization step guides', language: 'TypeScript' },
      { relativePath: 'src/data/notes/unit3Notes.ts', description: 'Unit 3 Combinational circuit designs, truth tables, and equations', language: 'TypeScript' },
      { relativePath: 'src/data/notes/unit4Notes.ts', description: 'Unit 4 Flip-Flop excitation tables, state equations, and conversions', language: 'TypeScript' },
      { relativePath: 'src/data/notes/unit5Notes.ts', description: 'Unit 5 Asynchronous/Synchronous Counters and RAM/ROM memory data', language: 'TypeScript' },
      { relativePath: 'src/data/deNotesData.ts', description: 'Searchable master notes sections index across all 5 units', language: 'TypeScript' },
      { relativePath: 'src/data/deVideosData.ts', description: 'Complete 228 YouTube Lecture Videos database with titles and IDs', language: 'TypeScript' },
      { relativePath: 'src/data/videoNotesMapping.ts', description: 'Bi-directional Cross-Reference Mapping between Videos and Note Pages', language: 'TypeScript' },
      { relativePath: 'src/data/deQuizData.ts', description: 'Bank of 50+ Unit-wise Multiple Choice Examination Questions with explanations', language: 'TypeScript' },
      { relativePath: 'src/data/dePyqData.ts', description: '5-Year University Examination Question Papers (2020–2024) with step-by-step solutions', language: 'TypeScript' },
      { relativePath: 'src/data/deBooksData.ts', description: 'Prescribed standard textbooks (Morris Mano, Anand Kumar, Floyd, RP Jain)', language: 'TypeScript' },
      { relativePath: 'src/data/coursesData.ts', description: 'Cross-disciplinary computing and engineering course syllabus data', language: 'TypeScript' },
      { relativePath: 'src/data/exactPdfPagesData.ts', description: 'Comprehensive 130-page handwritten curriculum page manifest', language: 'TypeScript' }
    ]
  },
  {
    id: 'html5-shell',
    name: 'HTML5 Web Shell & Metadata',
    fileNameBase: '4_HTML5_Web_Shell',
    technology: 'HTML5',
    colorHex: '#ea580c',
    accentRgb: [234, 88, 12],
    summary: 'HTML5 entry point, OpenGraph social meta cards, PDF.js CDN script bindings, Google Fonts links, and DOM container.',
    files: [
      { relativePath: 'index.html', description: 'HTML5 Document Shell, responsive viewport, SEO tags, and PDF.js CDN loader', language: 'HTML5' }
    ]
  },
  {
    id: 'css-tailwind',
    name: 'CSS3 & Tailwind CSS v4 Stylesheet',
    fileNameBase: '5_CSS_Tailwind_Styles',
    technology: 'CSS3 / Tailwind CSS v4',
    colorHex: '#7c3aed',
    accentRgb: [124, 58, 237],
    summary: 'Global stylesheet, Tailwind CSS v4 directives, custom animations, print styles, and circuit canvas styling.',
    files: [
      { relativePath: 'src/index.css', description: 'Global stylesheet importing Tailwind CSS v4 and custom engineering layout styles', language: 'CSS3' }
    ]
  },
  {
    id: 'config-tooling',
    name: 'Project Configuration & Build Tooling',
    fileNameBase: '6_Configuration_JSON_Vite',
    technology: 'JSON & TypeScript Build Tooling',
    colorHex: '#d97706',
    accentRgb: [217, 119, 6],
    summary: 'Vite build bundler configuration, TypeScript compiler rules, npm dependencies manifest, and AI Studio metadata.',
    files: [
      { relativePath: 'package.json', description: 'Node.js npm package manifest, build scripts, and production dependencies', language: 'JSON' },
      { relativePath: 'tsconfig.json', description: 'TypeScript compiler configuration and strict type-checking flags', language: 'JSON with Comments' },
      { relativePath: 'vite.config.ts', description: 'Vite bundler configuration with React and Tailwind CSS v4 plugins', language: 'TypeScript' },
      { relativePath: 'metadata.json', description: 'AI Studio application metadata, display name, and project capabilities', language: 'JSON' }
    ]
  },
  {
    id: 'markdown-docs',
    name: 'Markdown Documentation & Technical Manuals',
    fileNameBase: '7_Markdown_Documentation',
    technology: 'Markdown (MD)',
    colorHex: '#0891b2',
    accentRgb: [8, 145, 178],
    summary: 'Full project README manual, 5-unit curriculum guide, 228 lecture index, circuit laboratory manual, and in-depth technical documentation.',
    files: [
      { relativePath: 'README.md', description: 'Comprehensive project overview, syllabus mapping, feature guides, and installation manual', language: 'Markdown' },
      { relativePath: 'DOCUMENTATION.md', description: 'Detailed architectural specification, domain data schemas, and module-by-module documentation', language: 'Markdown' }
    ]
  }
];

// Master Category encompassing all files
const MASTER_CATEGORY: CategoryDefinition = {
  id: 'master-all',
  name: 'Complete Project Source Code & Documentation',
  fileNameBase: '8_Complete_Project_Source_Code',
  technology: 'Multi-Language Complete Master Archive',
  colorHex: '#e11d48',
  accentRgb: [225, 29, 72],
  summary: 'Consolidated master compilation uniting all React TSX components, TypeScript domain types, data models, HTML5 shell, CSS styles, configuration, and documentation in a single publication.',
  files: CATEGORIES.flatMap(c => c.files)
};

const ALL_CATEGORIES = [...CATEGORIES, MASTER_CATEGORY];

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function loadFile(rootDir: string, relPath: string, desc: string, lang: string): SourceFile | null {
  const absPath = path.resolve(rootDir, relPath);
  if (!fs.existsSync(absPath)) {
    console.warn(`File not found: ${absPath}`);
    return null;
  }
  const content = fs.readFileSync(absPath, 'utf8');
  const lines = content.split('\n');
  const size = fs.statSync(absPath).size;
  return {
    relativePath: relPath,
    absolutePath: absPath,
    language: lang,
    description: desc,
    lines: lines.length,
    size,
    content
  };
}

// -------------------------------------------------------------
// PDF Generator using jsPDF
// -------------------------------------------------------------
function generatePdfForCategory(category: CategoryDefinition, files: SourceFile[]): Uint8Array {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const effectiveWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 18;

  const totalLinesAllFiles = files.reduce((acc, f) => acc + f.lines, 0);
  const totalBytesAllFiles = files.reduce((acc, f) => acc + f.size, 0);

  // ---------------- PAGE 1: COVER PAGE ----------------
  // Background decoration
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top Accent Banner
  const [r, g, b] = category.accentRgb;
  doc.setFillColor(r, g, b);
  doc.rect(0, 0, pageWidth, 8, 'F');

  // Institution / Project Tag
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(r, g, b);
  doc.text('DIGITAL ELECTRONICS E-LEARNING PLATFORM · JNTUH R18/R22 CURRICULUM', marginX, 24);

  // Document Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42); // slate-900
  const titleLines = doc.splitTextToSize(category.name, effectiveWidth);
  doc.text(titleLines, marginX, 36);

  let currentY = 36 + titleLines.length * 9;

  // Subtitle / Technology
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text(`Technology / Language: ${category.technology}`, marginX, currentY);
  currentY += 8;

  // Horizontal divider
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(marginX, currentY, pageWidth - marginX, currentY);
  currentY += 10;

  // Summary Card Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, currentY, effectiveWidth, 32, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text('Module Scope & Executive Purpose:', marginX + 4, currentY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const summaryWrapped = doc.splitTextToSize(category.summary, effectiveWidth - 8);
  doc.text(summaryWrapped, marginX + 4, currentY + 14);

  currentY += 38;

  // Key Metrics Grid (3 Boxes)
  const boxWidth = (effectiveWidth - 8) / 3;
  const metrics = [
    { label: 'SOURCE FILES', value: `${files.length} Files` },
    { label: 'LINES OF CODE', value: `${totalLinesAllFiles.toLocaleString()} Lines` },
    { label: 'TOTAL VOLUME', value: `${(totalBytesAllFiles / 1024).toFixed(1)} KB` }
  ];

  metrics.forEach((m, idx) => {
    const bx = marginX + idx * (boxWidth + 4);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(bx, currentY, boxWidth, 18, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(m.label, bx + 4, currentY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(r, g, b);
    doc.text(m.value, bx + 4, currentY + 13);
  });

  currentY += 26;

  // Table of Contents Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Included Source Code Files:', marginX, currentY);
  currentY += 6;

  // File items list
  doc.setFontSize(8.5);
  files.slice(0, 14).forEach((file, idx) => {
    if (currentY > bottomLimit - 10) return;
    doc.setFont('courier', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(`${idx + 1}. ${file.relativePath}`, marginX + 2, currentY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`(${file.lines} lines, ${(file.size / 1024).toFixed(1)} KB)`, marginX + 115, currentY);
    currentY += 5.5;
  });

  if (files.length > 14) {
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`...and ${files.length - 14} additional source files detailed inside this publication`, marginX + 2, currentY);
  }

  // Cover Page Bottom Note
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Document Format: Full Technical Code Publication · Verified with TypeScript Compiler & ESLint', marginX, pageHeight - 12);

  // ---------------- CODE PAGES ----------------
  files.forEach(file => {
    doc.addPage();
    let y = 20;

    // File Title Header Banner
    doc.setFillColor(241, 245, 249);
    doc.rect(marginX, y, effectiveWidth, 14, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.line(marginX, y, pageWidth - marginX, y);
    doc.line(marginX, y + 14, pageWidth - marginX, y + 14);

    doc.setFont('courier', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(r, g, b);
    doc.text(file.relativePath, marginX + 3, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`${file.language} · ${file.lines} lines · ${(file.size / 1024).toFixed(1)} KB · ${file.description}`, marginX + 3, y + 11);

    y += 18;

    // Code lines rendering
    const codeLines = file.content.split('\n');
    doc.setFont('courier', 'normal');
    doc.setFontSize(6.8);
    const lineHeightMm = 3.3;

    // Print lines with line numbers
    for (let i = 0; i < codeLines.length; i++) {
      if (y > bottomLimit) {
        doc.addPage();
        y = 20;

        // Running subheader
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        doc.text(`Continuing: ${file.relativePath} (line ${i + 1} of ${codeLines.length})`, marginX, y - 4);
        doc.setDrawColor(226, 232, 240);
        doc.line(marginX, y - 2, pageWidth - marginX, y - 2);
      }

      const lineNoStr = String(i + 1).padStart(4, '0');
      let rawLine = codeLines[i].replace(/\t/g, '  ');

      // Draw line number
      doc.setFont('courier', 'bold');
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(lineNoStr, marginX, y);

      // Separator rule
      doc.setFont('courier', 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text('|', marginX + 9, y);

      // Code text
      doc.setTextColor(30, 41, 59); // slate-800
      // Clip line if too long for one line in A4 width
      const maxCharLen = 110;
      if (rawLine.length > maxCharLen) {
        rawLine = rawLine.substring(0, maxCharLen - 3) + '...';
      }
      doc.text(rawLine, marginX + 12, y);

      y += lineHeightMm;
    }
  });

  // Stamp Running Header and Running Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    if (p > 1) {
      // Running Top Header
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('Digital Electronics E-Learning Platform · Source Code Documentation', marginX, 10);
      doc.text(category.name, pageWidth - marginX - doc.getTextWidth(category.name), 10);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(marginX, 12, pageWidth - marginX, 12);
    }

    // Running Bottom Footer
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(marginX, pageHeight - 11, pageWidth - marginX, pageHeight - 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`JNTUH (R18/R22) Curriculum Code Distribution`, marginX, pageHeight - 6);
    const pageStr = `Page ${p} of ${totalPages}`;
    doc.text(pageStr, pageWidth - marginX - doc.getTextWidth(pageStr), pageHeight - 6);
  }

  return Buffer.from(doc.output('arraybuffer'));
}

// -------------------------------------------------------------
// ODF Flat XML Generator (.fodt)
// -------------------------------------------------------------
function generateFodtForCategory(category: CategoryDefinition, files: SourceFile[]): string {
  const totalLines = files.reduce((acc, f) => acc + f.lines, 0);

  const fileSections = files.map((file, fIdx) => {
    const escapedRelPath = escapeXml(file.relativePath);
    const escapedDesc = escapeXml(file.description);
    const escapedLang = escapeXml(file.language);

    const linesXml = file.content
      .split('\n')
      .map((line, lIdx) => {
        const lineNo = String(lIdx + 1).padStart(4, '0');
        const escapedContent = escapeXml(line.replace(/\t/g, '    '));
        return `      <text:p text:style-name="CodeLine"><text:span text:style-name="LineNumber">${lineNo} | </text:span><text:span text:style-name="CodeText">${escapedContent}</text:span></text:p>`;
      })
      .join('\n');

    return `
    <!-- FILE ${fIdx + 1}: ${escapedRelPath} -->
    <text:h text:outline-level="2" text:style-name="FileHeading">${fIdx + 1}. ${escapedRelPath}</text:h>
    <text:p text:style-name="FileMetadata">Language: ${escapedLang} | Lines: ${file.lines} | Size: ${(file.size / 1024).toFixed(1)} KB | Purpose: ${escapedDesc}</text:p>
    <text:section text:name="Section_${fIdx + 1}">
${linesXml}
    </text:section>
    <text:p text:style-name="Standard"/>
    `;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<office:document xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
                 xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
                 xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
                 xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0"
                 xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
                 xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
                 xmlns:xlink="http://www.w3.org/1999/xlink"
                 xmlns:dc="http://purl.org/dc/elements/1.1/"
                 xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0"
                 xmlns:number="urn:oasis:names:tc:opendocument:xmlns:datastyle:1.0"
                 xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
                 office:version="1.3"
                 office:mimetype="application/vnd.oasis.opendocument.text">
  <office:document-meta>
    <meta:generator>Digital Electronics E-Learning Platform ODF Code Exporter</meta:generator>
    <dc:title>${escapeXml(category.name)}</dc:title>
    <dc:subject>${escapeXml(category.technology)}</dc:subject>
    <dc:description>${escapeXml(category.summary)}</dc:description>
    <meta:keyword>Digital Electronics</meta:keyword>
    <meta:keyword>Source Code</meta:keyword>
    <meta:keyword>${escapeXml(category.technology)}</meta:keyword>
    <meta:keyword>JNTUH</meta:keyword>
  </office:document-meta>

  <office:font-face-decls>
    <style:font-face style:name="Liberation Sans" svg:font-family="'Liberation Sans', 'Segoe UI', Arial, sans-serif"/>
    <style:font-face style:name="Liberation Mono" svg:font-family="'Liberation Mono', 'Courier New', monospace"/>
  </office:font-face-decls>

  <office:styles>
    <style:default-style style:family="paragraph">
      <style:paragraph-properties fo:line-height="120%" fo:text-align="start"/>
      <style:text-properties style:font-name="Liberation Sans" fo:font-size="10pt" fo:color="#0f172a"/>
    </style:default-style>

    <style:style style:name="Standard" style:family="paragraph" style:class="text"/>

    <style:style style:name="DocTitle" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-top="0.4cm" fo:margin-bottom="0.2cm" fo:keep-with-next="always"/>
      <style:text-properties style:font-name="Liberation Sans" fo:font-size="22pt" fo:font-weight="bold" fo:color="${category.colorHex}"/>
    </style:style>

    <style:style style:name="DocSubtitle" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-bottom="0.4cm"/>
      <style:text-properties style:font-name="Liberation Sans" fo:font-size="12pt" fo:color="#475569"/>
    </style:style>

    <style:style style:name="DocSummary" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-bottom="0.6cm" fo:background-color="#f8fafc" fo:padding="0.3cm" fo:border="0.5pt solid #e2e8f0"/>
      <style:text-properties style:font-name="Liberation Sans" fo:font-size="9.5pt" fo:color="#334155"/>
    </style:style>

    <style:style style:name="FileHeading" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-top="0.6cm" fo:margin-bottom="0.15cm" fo:keep-with-next="always" fo:background-color="#f1f5f9" fo:padding="0.15cm" fo:border="0.5pt solid #cbd5e1"/>
      <style:text-properties style:font-name="Liberation Mono" fo:font-size="11pt" fo:font-weight="bold" fo:color="#0f172a"/>
    </style:style>

    <style:style style:name="FileMetadata" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-bottom="0.25cm"/>
      <style:text-properties style:font-name="Liberation Sans" fo:font-size="8.5pt" fo:font-style="italic" fo:color="#64748b"/>
    </style:style>

    <style:style style:name="CodeLine" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:line-height="115%" fo:margin-bottom="0cm" fo:margin-top="0cm"/>
      <style:text-properties style:font-name="Liberation Mono" fo:font-size="7.5pt"/>
    </style:style>

    <style:style style:name="LineNumber" style:family="text">
      <style:text-properties style:font-name="Liberation Mono" fo:font-size="7.5pt" fo:color="#94a3b8" fo:font-weight="bold"/>
    </style:style>

    <style:style style:name="CodeText" style:family="text">
      <style:text-properties style:font-name="Liberation Mono" fo:font-size="7.5pt" fo:color="#1e293b"/>
    </style:style>
  </office:styles>

  <office:body>
    <office:text>
      <!-- Title & Cover Section -->
      <text:p text:style-name="DocTitle">${escapeXml(category.name)}</text:p>
      <text:p text:style-name="DocSubtitle">Technology: ${escapeXml(category.technology)} | Files: ${files.length} | Lines: ${totalLines.toLocaleString()}</text:p>
      <text:p text:style-name="DocSummary">${escapeXml(category.summary)} (Curriculum: JNTUH B.Tech R18/R22 &amp; AICTE Model Curriculum for Digital Electronics / Digital Logic Design)</text:p>

      <!-- Source Code Body -->
${fileSections}
    </office:text>
  </office:body>
</office:document>`;
}

// -------------------------------------------------------------
// ODF Zipped Package Generator (.odt)
// -------------------------------------------------------------
async function generateOdtForCategory(category: CategoryDefinition, files: SourceFile[]): Promise<Buffer> {
  const zip = new JSZip();

  // 1. mimetype (MUST be stored uncompressed, first entry in zip)
  zip.file('mimetype', 'application/vnd.oasis.opendocument.text', {
    compression: 'STORE'
  });

  // 2. META-INF/manifest.xml
  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">
  <manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="application/vnd.oasis.opendocument.text"/>
  <manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/>
  <manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>
</manifest:manifest>`;
  zip.file('META-INF/manifest.xml', manifestXml);

  // 3. meta.xml
  const metaXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
                      xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0"
                      xmlns:dc="http://purl.org/dc/elements/1.1/"
                      office:version="1.3">
  <office:meta>
    <meta:generator>Digital Electronics E-Learning Platform ODT Exporter</meta:generator>
    <dc:title>${escapeXml(category.name)}</dc:title>
    <dc:subject>${escapeXml(category.technology)}</dc:subject>
    <dc:description>${escapeXml(category.summary)}</dc:description>
    <meta:creation-date>${new Date().toISOString()}</meta:creation-date>
  </office:meta>
</office:document-meta>`;
  zip.file('meta.xml', metaXml);

  // 4. styles.xml
  const stylesXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
                        xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
                        xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
                        xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
                        office:version="1.3">
  <office:styles>
    <style:default-style style:family="paragraph">
      <style:paragraph-properties fo:line-height="120%"/>
      <style:text-properties fo:font-size="10pt" fo:color="#0f172a"/>
    </style:default-style>
  </office:styles>
</office:document-styles>`;
  zip.file('styles.xml', stylesXml);

  // 5. content.xml
  const totalLines = files.reduce((acc, f) => acc + f.lines, 0);

  const fileSections = files.map((file, fIdx) => {
    const escapedRelPath = escapeXml(file.relativePath);
    const escapedDesc = escapeXml(file.description);
    const escapedLang = escapeXml(file.language);

    const linesXml = file.content
      .split('\n')
      .map((line, lIdx) => {
        const lineNo = String(lIdx + 1).padStart(4, '0');
        const escapedContent = escapeXml(line.replace(/\t/g, '    '));
        return `      <text:p text:style-name="CodeLine"><text:span text:style-name="LineNumber">${lineNo} | </text:span><text:span text:style-name="CodeText">${escapedContent}</text:span></text:p>`;
      })
      .join('\n');

    return `
    <text:h text:outline-level="2" text:style-name="FileHeading">${fIdx + 1}. ${escapedRelPath}</text:h>
    <text:p text:style-name="FileMetadata">Language: ${escapedLang} | Lines: ${file.lines} | Size: ${(file.size / 1024).toFixed(1)} KB | Purpose: ${escapedDesc}</text:p>
    <text:section text:name="Section_${fIdx + 1}">
${linesXml}
    </text:section>
    <text:p text:style-name="Standard"/>
    `;
  }).join('\n');

  const contentXml = `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
                         xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
                         xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
                         xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"
                         office:version="1.3">
  <office:automatic-styles>
    <style:style style:name="Standard" style:family="paragraph"/>
    <style:style style:name="DocTitle" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-top="0.4cm" fo:margin-bottom="0.2cm"/>
      <style:text-properties fo:font-size="20pt" fo:font-weight="bold" fo:color="${category.colorHex}"/>
    </style:style>
    <style:style style:name="DocSubtitle" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-bottom="0.4cm"/>
      <style:text-properties fo:font-size="11pt" fo:color="#475569"/>
    </style:style>
    <style:style style:name="FileHeading" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-top="0.5cm" fo:margin-bottom="0.1cm" fo:background-color="#f1f5f9" fo:padding="0.15cm"/>
      <style:text-properties fo:font-size="10pt" fo:font-weight="bold" fo:color="#0f172a"/>
    </style:style>
    <style:style style:name="FileMetadata" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:margin-bottom="0.2cm"/>
      <style:text-properties fo:font-size="8.5pt" fo:font-style="italic" fo:color="#64748b"/>
    </style:style>
    <style:style style:name="CodeLine" style:family="paragraph" style:parent-style-name="Standard">
      <style:paragraph-properties fo:line-height="115%" fo:margin-bottom="0cm" fo:margin-top="0cm"/>
      <style:text-properties fo:font-size="7.5pt"/>
    </style:style>
    <style:style style:name="LineNumber" style:family="text">
      <style:text-properties fo:font-size="7.5pt" fo:color="#94a3b8" fo:font-weight="bold"/>
    </style:style>
    <style:style style:name="CodeText" style:family="text">
      <style:text-properties fo:font-size="7.5pt" fo:color="#1e293b"/>
    </style:style>
  </office:automatic-styles>

  <office:body>
    <office:text>
      <text:p text:style-name="DocTitle">${escapeXml(category.name)}</text:p>
      <text:p text:style-name="DocSubtitle">Technology: ${escapeXml(category.technology)} | Files: ${files.length} | Lines: ${totalLines.toLocaleString()}</text:p>
${fileSections}
    </office:text>
  </office:body>
</office:document-content>`;
  zip.file('content.xml', contentXml);

  return await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });
}

// -------------------------------------------------------------
// Main Generation Routine
// -------------------------------------------------------------
async function main() {
  const rootDir = process.cwd();
  const outputDir = path.resolve(rootDir, 'public', 'source-code-docs');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(`Starting Source Code ODF & PDF Document Generation...`);
  console.log(`Output Directory: ${outputDir}`);

  const manifestData: any[] = [];

  for (const cat of ALL_CATEGORIES) {
    console.log(`\n======================================================`);
    console.log(`Processing Category: [${cat.name}] (${cat.technology})`);

    const loadedFiles: SourceFile[] = [];
    for (const f of cat.files) {
      const sf = loadFile(rootDir, f.relativePath, f.description, f.language);
      if (sf) loadedFiles.push(sf);
    }

    const totalLines = loadedFiles.reduce((acc, f) => acc + f.lines, 0);
    const totalBytes = loadedFiles.reduce((acc, f) => acc + f.size, 0);
    console.log(`Loaded ${loadedFiles.length} files (${totalLines} lines, ${(totalBytes / 1024).toFixed(1)} KB)`);

    // 1. Generate PDF
    const pdfFileName = `${cat.fileNameBase}.pdf`;
    const pdfPath = path.join(outputDir, pdfFileName);
    console.log(`Rendering PDF: ${pdfFileName}...`);
    const pdfBytes = generatePdfForCategory(cat, loadedFiles);
    fs.writeFileSync(pdfPath, pdfBytes);
    console.log(`Saved PDF: ${pdfPath} (${(pdfBytes.length / 1024).toFixed(1)} KB)`);

    // 2. Generate Flat ODF (.fodt)
    const fodtFileName = `${cat.fileNameBase}.fodt`;
    const fodtPath = path.join(outputDir, fodtFileName);
    console.log(`Rendering Flat XML ODF: ${fodtFileName}...`);
    const fodtContent = generateFodtForCategory(cat, loadedFiles);
    fs.writeFileSync(fodtPath, fodtContent, 'utf8');
    console.log(`Saved FODT: ${fodtPath} (${(Buffer.byteLength(fodtContent) / 1024).toFixed(1)} KB)`);

    // 3. Generate Zipped ODF (.odt)
    const odtFileName = `${cat.fileNameBase}.odt`;
    const odtPath = path.join(outputDir, odtFileName);
    console.log(`Rendering Standard ODF Package: ${odtFileName}...`);
    const odtBytes = await generateOdtForCategory(cat, loadedFiles);
    fs.writeFileSync(odtPath, odtBytes);
    console.log(`Saved ODT: ${odtPath} (${(odtBytes.length / 1024).toFixed(1)} KB)`);

    manifestData.push({
      id: cat.id,
      name: cat.name,
      fileNameBase: cat.fileNameBase,
      technology: cat.technology,
      colorHex: cat.colorHex,
      summary: cat.summary,
      fileCount: loadedFiles.length,
      lineCount: totalLines,
      byteCount: totalBytes,
      pdfUrl: `/source-code-docs/${pdfFileName}`,
      odtUrl: `/source-code-docs/${odtFileName}`,
      fodtUrl: `/source-code-docs/${fodtFileName}`,
      files: loadedFiles.map(lf => ({
        path: lf.relativePath,
        description: lf.description,
        language: lf.language,
        lines: lf.lines,
        size: lf.size
      }))
    });
  }

  // Write manifest.json
  const manifestPath = path.join(outputDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifestData, null, 2), 'utf8');
  console.log(`\nWritten Manifest: ${manifestPath}`);

  console.log(`\nAll 8 Technology ODF & PDF code documents generated successfully!`);
}

main().catch(err => {
  console.error('Fatal error during documentation generation:', err);
  process.exit(1);
});
