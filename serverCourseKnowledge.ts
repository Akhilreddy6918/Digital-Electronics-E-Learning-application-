import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SRC_DATA_DIR = path.resolve(__dirname, 'src', 'data');

export interface CourseSnippet {
  id: string;
  source: 'overview' | 'notes' | 'pyq' | 'quiz';
  unitId: string;
  title: string;
  text: string;
  keywords: string[];
}

const FOUNDATIONAL_TOPICS: CourseSnippet[] = [
  {
    id: 'found-what-is-de',
    source: 'overview',
    unitId: 'general',
    title: 'What is Digital Electronics? (Definition, Concepts & Applications)',
    keywords: [
      'what is digital electronics',
      'digital electronics',
      'definition',
      'introduction',
      'analog',
      'binary',
      'discrete',
      'course',
      'overview',
      'basics',
      'subject',
    ],
    text: `Digital Electronics is the branch of electronics and computer engineering that studies circuits, systems, and devices operating on discrete (two-level) binary signals: Logic 0 (LOW, typically 0V) and Logic 1 (HIGH, typically +3.3V or +5V).

Core Ideas:
1. Analog vs. Digital Signals: Analog signals vary continuously over time (e.g., sound waves, temperature), whereas Digital signals use discrete voltage levels representing binary digits (bits: 0 and 1).
2. Why Digital Systems? Higher noise immunity, easy storage in memory (RAM/ROM), programmability (microprocessors, PLDs, FPGAs), high accuracy, and compact VLSI IC fabrication.
3. Building Blocks of the Digital Electronics Course (5 Units):
   - Unit I (Number Systems & Boolean Algebra): Binary, Octal, Decimal, Hexadecimal conversions; 1's/2's complements; BCD, Excess-3, Gray, Hamming error-correcting codes; Logic gates (AND, OR, NOT, NAND, NOR, XOR, XNOR); Boolean laws & DeMorgan's theorems.
   - Unit II (Minimization Techniques): Algebraic simplification, 2/3/4/5-variable Karnaugh Maps (K-Maps), Don't Care conditions, Quine-McCluskey tabular method, and universal NAND/NOR multi-level realization.
   - Unit III (Combinational Circuits): Outputs depend ONLY on present inputs — Half/Full Adders & Subtractors, Carry Look-Ahead Adder, BCD Adder, Multipliers, Multiplexers (MUX), Demultiplexers (DEMUX), Decoders, Encoders, Code Converters, and Magnitude Comparators.
   - Unit IV (Sequential Circuits): Outputs depend on present inputs AND past state (memory) — SR/D Latches, SR/JK/D/T & Master-Slave Flip-Flops, Characteristic & Excitation Tables, Shift Registers (SISO/SIPO/PISO/PIPO), Asynchronous (Ripple) & Synchronous Counters, Ring & Johnson Counters.
   - Unit V (Memory Devices & PLDs): Semiconductor memory organization (ROM, PROM, EPROM, EEPROM, SRAM vs DRAM) and Programmable Logic Devices (PLA, PAL, CPLD, FPGA).`,
  },
  {
    id: 'found-syllabus-all-units',
    source: 'overview',
    unitId: 'general',
    title: 'Complete Digital Electronics Course Syllabus (Units I to V – JNTUH R18/R22 & AICTE)',
    keywords: [
      'syllabus',
      'units',
      'chapters',
      'topics',
      'all questions',
      'curriculum',
      'textbooks',
      'morris mano',
      'anand kumar',
      'exam pattern',
    ],
    text: `Complete 5-Unit Digital Electronics / Digital Logic Design Syllabus:
- Unit I: Number Systems, Base Conversions, 1's & 2's Complement Subtraction, BCD, Excess-3, Gray & 7-bit Hamming Code, Basic & Universal Logic Gates, Boolean Theorems, Duality, SOP/POS Canonical Forms.
- Unit II: Boolean Minimization, 2/3/4/5-Variable K-Maps, Prime & Essential Prime Implicants, Don't-Care Conditions, Quine-McCluskey Tabular Method, Multi-level NAND/NOR Realizations, Logic Families (TTL, CMOS, ECL).
- Unit III: Combinational Design Procedure, Half/Full Adder & Subtractor, Ripple Carry & Carry Look-Ahead Adder, BCD Adder, Binary Multiplier, MUX/DEMUX, Decoders, Priority Encoders, Binary-to-Gray Converters, Magnitude Comparators.
- Unit IV: Combinational vs Sequential Circuits, SR & D Latches, SR/JK/D/T Flip-Flops, Race-Around Condition & Master-Slave JK, Flip-Flop Conversions, Shift Registers (74194 Universal), Mod-N Ripple & Synchronous Counters, Ring & Johnson Counters.
- Unit V: Memory Classification (ROM, PROM, EPROM, EEPROM), SRAM vs DRAM Read/Write Cell Operations, Memory Decoding, PLA, PAL, PLD Implementation Tables, CPLD & FPGA overview.
Prescribed Textbooks: Morris Mano (Digital Design), A. Anand Kumar (Switching Theory and Logic Design), Zvi Kohavi (Switching and Finite Automata Theory), Thomas L. Floyd (Digital Fundamentals).`,
  },
];

let cachedIndex: CourseSnippet[] | null = null;

function safeReadDataFile(relPath: string): string {
  const target = path.resolve(SRC_DATA_DIR, relPath);
  if (!target.startsWith(SRC_DATA_DIR + path.sep)) {
    return '';
  }
  try {
    return fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  } catch {
    return '';
  }
}

function unescapeTsString(raw: string): string {
  return raw
    .replace(/\\n/g, '\n')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\`/g, '`')
    .replace(/\s+\n/g, '\n')
    .trim();
}

function buildKnowledgeIndex(): CourseSnippet[] {
  if (cachedIndex) return cachedIndex;

  const items: CourseSnippet[] = [...FOUNDATIONAL_TOPICS];

  // 1. Index all 5 Unit Notes files
  const noteFiles = [
    { file: 'notes/unit1Notes.ts', unitId: 'unit-1' },
    { file: 'notes/unit2Notes.ts', unitId: 'unit-2' },
    { file: 'notes/unit3Notes.ts', unitId: 'unit-3' },
    { file: 'notes/unit4Notes.ts', unitId: 'unit-4' },
    { file: 'notes/unit5Notes.ts', unitId: 'unit-5' },
  ];

  for (const nf of noteFiles) {
    const raw = safeReadDataFile(nf.file);
    if (!raw) continue;

    // Split roughly by object section blocks `{ id: 'sec-...' ... }`
    const blockRegex = /id:\s*'([^']+)'[\s\S]*?title:\s*'((?:\\'|[^'])*)'[\s\S]*?summary:\s*'((?:\\'|[^'])*)'[\s\S]*?content:\s*`([\s\S]*?)`/g;
    let match: RegExpExecArray | null;
    while ((match = blockRegex.exec(raw)) !== null) {
      const id = match[1];
      const title = unescapeTsString(match[2]);
      const summary = unescapeTsString(match[3]);
      const content = match[4].replace(/\r/g, '').trim();
      const excerpt = content.slice(0, 1400);

      items.push({
        id: `note_${id}`,
        source: 'notes',
        unitId: nf.unitId,
        title,
        text: `Summary: ${summary}\n\n${excerpt}`,
        keywords: `${title} ${summary}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2),
      });
    }
  }

  // 2. Index PYQ Questions & Solution Hints
  const pyqRaw = safeReadDataFile('dePyqData.ts');
  if (pyqRaw) {
    const pyqRegex = /unitId:\s*'([^']+)'[\s\S]*?topic:\s*'((?:\\'|[^'])*)'[\s\S]*?text:\s*'((?:\\'|[^'])*)'[\s\S]*?solutionHint:\s*'((?:\\'|[^'])*)'/g;
    let match: RegExpExecArray | null;
    let idx = 0;
    while ((match = pyqRegex.exec(pyqRaw)) !== null) {
      idx += 1;
      const unitId = match[1];
      const topic = unescapeTsString(match[2]);
      const qText = unescapeTsString(match[3]);
      const hint = unescapeTsString(match[4]);
      items.push({
        id: `pyq_${idx}`,
        source: 'pyq',
        unitId,
        title: `PYQ (${topic}): ${qText.slice(0, 90)}`,
        text: `Exam Question: ${qText}\nSolution Key Points: ${hint}`,
        keywords: `${topic} ${qText} ${hint}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2),
      });
    }
  }

  // 3. Index Quiz Questions & Explanations
  const quizRaw = safeReadDataFile('deQuizData.ts');
  if (quizRaw) {
    const quizRegex = /id:\s*'([^']+)'[\s\S]*?unitId:\s*'([^']+)'[\s\S]*?topic:\s*'((?:\\'|[^'])*)'[\s\S]*?questionText:\s*(['"])([\s\S]*?)\4[\s\S]*?explanation:\s*(['"])([\s\S]*?)\6/g;
    let match: RegExpExecArray | null;
    while ((match = quizRegex.exec(quizRaw)) !== null) {
      const id = match[1];
      const unitId = match[2];
      const topic = unescapeTsString(match[3]);
      const qText = unescapeTsString(match[5]);
      const expl = unescapeTsString(match[7]);
      items.push({
        id: `quiz_${id}`,
        source: 'quiz',
        unitId,
        title: `Quiz Concept (${topic})`,
        text: `Question: ${qText}\nExplanation: ${expl}`,
        keywords: `${topic} ${qText} ${expl}`.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2),
      });
    }
  }

  cachedIndex = items;
  return items;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'with', 'that', 'this', 'from', 'what', 'when',
  'how', 'why', 'which', 'about', 'can', 'you', 'explain', 'define', 'give',
  'tell', 'please', 'does', 'into', 'all', 'any', 'course', 'question',
]);

export function retrieveCourseContext(query: string, unitHint?: string, limit = 4): CourseSnippet[] {
  const index = buildKnowledgeIndex();
  const normalizedQuery = query.toLowerCase().trim();
  const tokens = normalizedQuery
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const scored = index.map((item) => {
    let score = 0;
    const hayTitle = item.title.toLowerCase();
    const hayText = item.text.toLowerCase();

    if (normalizedQuery.includes('digital electronics') && item.id === 'found-what-is-de') {
      score += 40;
    }
    if (
      (normalizedQuery.includes('syllabus') || normalizedQuery.includes('all topics') || normalizedQuery.includes('units')) &&
      item.id === 'found-syllabus-all-units'
    ) {
      score += 35;
    }

    for (const kw of item.keywords) {
      if (normalizedQuery.includes(kw)) {
        score += kw.length > 6 ? 12 : 6;
      }
    }

    for (const tok of tokens) {
      if (hayTitle.includes(tok)) score += 7;
      if (hayText.includes(tok)) score += 3;
    }

    if (unitHint && item.unitId && unitHint.toLowerCase().includes(item.unitId.replace('unit-', 'unit '))) {
      score += 2;
    }

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.item);

  // If no keyword matched (e.g., general greeting or broad question), return foundational Digital Electronics overview
  if (top.length === 0) {
    return FOUNDATIONAL_TOPICS.slice(0, 2);
  }
  return top;
}

export function buildCourseStudyResponse(query: string): {
  title: string;
  content: string;
  matchedCount: number;
} {
  const matches = retrieveCourseContext(query, undefined, 3);
  const header = `### Verified Digital Electronics Course Reference\n*(Matched from the 5-Unit Digital Electronics Syllabus, HandWritten Notes & PYQs)*`;

  const sections = matches.map(
    (m, i) => `### ${i + 1}. ${m.title}\n${m.text.slice(0, 1200)}`
  );

  return {
    title: matches[0]?.title ?? 'Digital Electronics Course Overview',
    content: `${header}\n\n${sections.join('\n\n')}`,
    matchedCount: matches.length,
  };
}
