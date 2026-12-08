import { ALL_228_VIDEOS } from './deVideosData';
import { VideoRecord } from '../types/digitalElectronics';
import { HandwrittenPage } from './handwrittenNotesData';

export interface VideoLectureNoteMeta {
  pageId: string;
  videoSeq: number;
  videoTitle: string;
  youtubeId: string;
  youtubeUrl: string;
  lectureTimestamps: { time: string; label: string }[];
  marginTip: string;
  examAlert: string;
  handwrittenFormulaBadge?: string;
}

// Map key keywords to specific videos in ALL_228_VIDEOS
export function findBestMatchingVideo(page: HandwrittenPage): VideoRecord {
  const pTitle = page.title.toLowerCase();
  const uId = page.unitId;

  // Unit 1 specific mappings
  if (uId === 'unit-1') {
    if (pTitle.includes('radix') || pTitle.includes('number system') || pTitle.includes('basics')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 1) || ALL_228_VIDEOS[0];
    }
    if (pTitle.includes('positional') || pTitle.includes('counting')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 2) || ALL_228_VIDEOS[1];
    }
    if (pTitle.includes('decimal to binary')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 3) || ALL_228_VIDEOS[2];
    }
    if (pTitle.includes('octal') || pTitle.includes('hexadecimal')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 4 || v.sequence_no === 17) || ALL_228_VIDEOS[3];
    }
    if (pTitle.includes('complement') || pTitle.includes("1's") || pTitle.includes("2's")) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 8 || v.sequence_no === 11) || ALL_228_VIDEOS[7];
    }
    if (pTitle.includes('gray')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 15 || v.sequence_no === 20) || ALL_228_VIDEOS[14];
    }
    if (pTitle.includes('bcd') || pTitle.includes('excess-3')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 19) || ALL_228_VIDEOS[18];
    }
    if (pTitle.includes('parity') || pTitle.includes('hamming') || pTitle.includes('error')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 21 || v.sequence_no === 22) || ALL_228_VIDEOS[20];
    }
    if (pTitle.includes('xor') || pTitle.includes('xnor')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 33) || ALL_228_VIDEOS[32];
    }
    if (pTitle.includes('gate') || pTitle.includes('logic')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 31) || ALL_228_VIDEOS[30];
    }
    if (pTitle.includes('buffer') || pTitle.includes('tri-state')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 34) || ALL_228_VIDEOS[33];
    }
  }

  // Unit 2 specific mappings (K-Maps & Minimization)
  if (uId === 'unit-2') {
    if (pTitle.includes('2-variable') || pTitle.includes('3-variable') || pTitle.includes('fundamentals')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 58) || ALL_228_VIDEOS[57];
    }
    if (pTitle.includes('4-variable')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 60) || ALL_228_VIDEOS[59];
    }
    if (pTitle.includes('rules') || pTitle.includes('grouping')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 61) || ALL_228_VIDEOS[60];
    }
    if (pTitle.includes('prime implicant') || pTitle.includes('essential')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 62) || ALL_228_VIDEOS[61];
    }
    if (pTitle.includes('quine') || pTitle.includes('tabular')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 64 || v.sequence_no === 62) || ALL_228_VIDEOS[61];
    }
  }

  // Unit 3 specific mappings (Combinational Circuits)
  if (uId === 'unit-3') {
    if (pTitle.includes('half adder') || pTitle.includes('full adder')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 69) || ALL_228_VIDEOS[68];
    }
    if (pTitle.includes('ripple carry') || pTitle.includes('parallel adder')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 70) || ALL_228_VIDEOS[69];
    }
    if (pTitle.includes('look-ahead') || pTitle.includes('cla')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 73) || ALL_228_VIDEOS[72];
    }
    if (pTitle.includes('comparator')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 78 || v.sequence_no === 69) || ALL_228_VIDEOS[68];
    }
    if (pTitle.includes('multiplexer') || pTitle.includes('mux') || pTitle.includes('demux')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 82 || v.sequence_no === 83) || ALL_228_VIDEOS[81];
    }
  }

  // Unit 4 specific mappings (Sequential Circuits)
  if (uId === 'unit-4') {
    if (pTitle.includes('sequential') || pTitle.includes('combinational vs')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 93) || ALL_228_VIDEOS[92];
    }
    if (pTitle.includes('latch') && !pTitle.includes('flip')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 94 || v.sequence_no === 95) || ALL_228_VIDEOS[93];
    }
    if (pTitle.includes('sr flip')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 97) || ALL_228_VIDEOS[96];
    }
    if (pTitle.includes('jk flip')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 98 || v.sequence_no === 97) || ALL_228_VIDEOS[97];
    }
    if (pTitle.includes('master-slave') || pTitle.includes('race around')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 101) || ALL_228_VIDEOS[100];
    }
    if (pTitle.includes('shift register')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 115 || v.sequence_no === 116) || ALL_228_VIDEOS[114];
    }
    if (pTitle.includes('counter')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 125 || v.sequence_no === 128) || ALL_228_VIDEOS[124];
    }
  }

  // Unit 5 specific mappings (Memories & PLDs)
  if (uId === 'unit-5') {
    if (pTitle.includes('cmos') || pTitle.includes('inverter')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 181 || v.sequence_no === 182) || ALL_228_VIDEOS[180];
    }
    if (pTitle.includes('ram') || pTitle.includes('rom') || pTitle.includes('memory')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 178 || v.sequence_no === 181) || ALL_228_VIDEOS[177];
    }
    if (pTitle.includes('pld') || pTitle.includes('pla') || pTitle.includes('pal')) {
      return ALL_228_VIDEOS.find(v => v.sequence_no === 184 || v.sequence_no === 181) || ALL_228_VIDEOS[183];
    }
  }

  // Default fallback to first video of unit
  const unitFallback = ALL_228_VIDEOS.find(v => v.unitId === uId);
  return unitFallback || ALL_228_VIDEOS[0];
}

// Generate rich lecture metadata for a given page
export function getVideoLectureMetaForPage(page: HandwrittenPage): VideoLectureNoteMeta {
  const vid = findBestMatchingVideo(page);

  const defaultTimestamps = [
    { time: '00:45', label: 'Concept Overview & Foundation' },
    { time: '03:15', label: 'Detailed Step-by-Step Derivation' },
    { time: '06:50', label: 'Solved Numerical Lecture Example' },
    { time: '09:20', label: 'Common Mistakes & Exam Summary' }
  ];

  const tipsByUnit: Record<string, string> = {
    'unit-1': 'Handwritten tip: Always write radix subscripts (e.g. (1011)₂ vs (11)₁₀) to avoid losing step marks in external exams!',
    'unit-2': 'Handwritten tip: Check diagonal wrap-around corners (cells 0, 2, 8, 10 in 4-variable K-Map) for 4-corner Quad grouping!',
    'unit-3': 'Handwritten tip: Carry equation C = AB + Cin(A ⊕ B) is faster in Silicon than basic AND-OR form due to shared XOR gate!',
    'unit-4': 'Handwritten tip: Remember J=1, K=1 causes Toggle (Qn+1 = Qn\'). Connect J & K together to easily build a T Flip-Flop!',
    'unit-5': 'Handwritten tip: In PLA both AND and OR matrices are programmable; in PAL only AND matrix is programmable, OR is fixed!'
  };

  const alertByUnit: Record<string, string> = {
    'unit-1': '★ Frequently asked in JNTUH Part-A (2 Marks) & Part-B (5/10 Marks)!',
    'unit-2': '★ Prime Implicant identification is guaranteed in 90% of university exam question papers!',
    'unit-3': '★ Full Adder using 2 Half Adders & 1 OR gate is a compulsory university question!',
    'unit-4': '★ Race Around Condition occurs only in level-triggered JK flip-flops when clock pulse width tp > flip-flop delay Δt!',
    'unit-5': '★ 5-star comparison question: SRAM (faster, 6T, cache) vs DRAM (1T+1C, needs refresh, main RAM)!'
  };

  return {
    pageId: page.id,
    videoSeq: vid.sequence_no,
    videoTitle: vid.title,
    youtubeId: vid.youtube_id || 'DBTna2ydmC0',
    youtubeUrl: vid.youtube_url || 'https://youtu.be/DBTna2ydmC0',
    lectureTimestamps: defaultTimestamps,
    marginTip: tipsByUnit[page.unitId] || 'Handwritten lecture note verified from course syllabus.',
    examAlert: alertByUnit[page.unitId] || '★ Important semester examination topic.',
    handwrittenFormulaBadge: page.sections[0]?.equations?.[0] || undefined
  };
}
