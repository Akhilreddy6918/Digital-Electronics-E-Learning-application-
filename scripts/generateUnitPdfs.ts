import { jsPDF } from 'jspdf';
import * as fs from 'fs';
import * as path from 'path';
import { EXACT_PDF_PAGES } from '../src/data/exactPdfPagesData';

interface UnitDef {
  key: string; // 'unit-1'
  title: string;
  subtitle: string;
  unitTag: string; // 'UNIT - 1'
  imgFile: string; // 'handwritten_u1_p1.jpg'
  fileNameDash: string; // 'Unit-1.pdf'
  fileNameSpace: string; // 'Unit 1.pdf'
}

const UNITS: UnitDef[] = [
  {
    key: 'unit-1',
    title: 'Unit 1: Number Systems and Boolean Algebra',
    subtitle: 'Binary, Octal, Hex, Complements, Binary Codes, Logic Gates & Boolean Theorems',
    unitTag: 'UNIT - 1',
    imgFile: 'handwritten_u1_p1.jpg',
    fileNameDash: 'Unit-1.pdf',
    fileNameSpace: 'Unit 1.pdf'
  },
  {
    key: 'unit-2',
    title: 'Unit 2: Minimization Techniques & K-Maps',
    subtitle: '2, 3, 4 & 5-Variable K-Maps, Prime Implicants, Don\'t Care, Quine-McCluskey & NAND/NOR Realization',
    unitTag: 'UNIT - 2',
    imgFile: 'handwritten_u2_p1.jpg',
    fileNameDash: 'Unit-2.pdf',
    fileNameSpace: 'Unit 2.pdf'
  },
  {
    key: 'unit-3',
    title: 'Unit 3: Combinational Logic Circuits',
    subtitle: 'Adders, Subtractors, Look-Ahead Carry, Comparators, MUX, DEMUX, Encoders & Decoders',
    unitTag: 'UNIT - 3',
    imgFile: 'handwritten_u3_p1.jpg',
    fileNameDash: 'Unit-3.pdf',
    fileNameSpace: 'Unit 3.pdf'
  },
  {
    key: 'unit-4',
    title: 'Unit 4: Sequential Logic Circuits',
    subtitle: 'Latches, Flip-Flops (SR, JK, D, T), Excitation Tables, Shift Registers & Synchronous/Asynchronous Counters',
    unitTag: 'UNIT - 4',
    imgFile: 'handwritten_u4_p1.jpg',
    fileNameDash: 'Unit-4.pdf',
    fileNameSpace: 'Unit 4.pdf'
  },
  {
    key: 'unit-5',
    title: 'Unit 5: Semiconductor Memories and PLDs',
    subtitle: 'RAM, ROM, SRAM, DRAM, PROM, EPROM, EEPROM, Flash & Programmable Logic (PLA, PAL, CPLD)',
    unitTag: 'UNIT - 5',
    imgFile: 'handwritten_u5_p1.jpg',
    fileNameDash: 'Unit-5.pdf',
    fileNameSpace: 'Unit 5.pdf'
  }
];

function buildUnitPdf(unit: UnitDef) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36; // 0.5 inch

  const unitPages = EXACT_PDF_PAGES.filter(p => p.unit === unit.unitTag);
  const totalUnitPages = unitPages.length + 2; // +1 cover, +1 handwritten scanned sheet

  let currentPageNum = 1;

  // Helper to draw standard outer double engineering border
  const drawBorder = () => {
    doc.setDrawColor(15, 23, 42); // slate-900
    doc.setLineWidth(1.8);
    doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);
    doc.setLineWidth(0.6);
    doc.rect(margin + 4, margin + 4, pageWidth - (margin + 4) * 2, pageHeight - (margin + 4) * 2);
  };

  // Helper to draw page header
  const drawHeader = (title: string, subpageNo?: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    doc.text(`DIGITAL ELECTRONICS · ${unit.title.toUpperCase()}`, margin + 14, margin + 22);

    if (subpageNo) {
      doc.setFont('helvetica', 'normal');
      doc.text(`Page ${subpageNo}`, pageWidth - margin - 65, margin + 22);
    }

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.6);
    doc.line(margin + 14, margin + 28, pageWidth - margin - 14, margin + 28);
  };

  // Helper to draw footer
  const drawFooter = () => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Unit Document · Page ${currentPageNum} of ${totalUnitPages}`, pageWidth / 2, pageHeight - margin + 18, { align: 'center' });
  };

  // ==========================================
  // PAGE 1: TITLE & COVER PAGE
  // ==========================================
  drawBorder();

  doc.setFont('times', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(15, 23, 42);
  doc.text('DIGITAL ELECTRONICS', pageWidth / 2, 190, { align: 'center' });

  doc.setFontSize(16);
  doc.setTextColor(14, 116, 144); // cyan-700
  doc.text('ORIGINAL COURSE NOTES', pageWidth / 2, 225, { align: 'center' });

  // Accent badge
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin + 20, 260, pageWidth - (margin + 20) * 2, 95, 6, 6, 'F');
  doc.setDrawColor(148, 163, 184);
  doc.roundedRect(margin + 20, 260, pageWidth - (margin + 20) * 2, 95, 6, 6, 'D');

  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(30, 41, 59);
  doc.text(unit.title, pageWidth / 2, 300, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(71, 85, 105);
  doc.text(unit.subtitle, pageWidth / 2, 332, { align: 'center', maxWidth: pageWidth - 140 });

  // Features list
  doc.setFillColor(254, 243, 199); // amber-50
  doc.roundedRect(margin + 20, 385, pageWidth - (margin + 20) * 2, 140, 6, 6, 'F');
  doc.setDrawColor(245, 158, 11);
  doc.roundedRect(margin + 20, 385, pageWidth - (margin + 20) * 2, 140, 6, 6, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(146, 64, 14);
  doc.text('Key Section Highlights & Curriculum Alignment:', margin + 40, 412);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text('• Preserves full academic curriculum diagrams, equations, truth tables and K-Maps', margin + 40, 436);
  doc.text('• Includes CamScanner handwritten student classroom scan sheet', margin + 40, 458);
  doc.text(`• Total Comprehensive Pages in this Unit: ${unitPages.length} detailed topic worksheets`, margin + 40, 480);
  doc.text('• Fully vector-rendered with crisp clarity on mobile and desktop devices', margin + 40, 502);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text('Autonomous Engineering Curriculum (JNTUH R18 / R22 Aligned)', pageWidth / 2, 690, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Digital Electronics E-Learning Platform', pageWidth / 2, 710, { align: 'center' });

  drawFooter();

  // ==========================================
  // PAGE 2: AUTHENTIC CAMSCANNER HANDWRITTEN SHEET
  // ==========================================
  const imgPath = path.join(process.cwd(), 'public', unit.imgFile);
  if (fs.existsSync(imgPath)) {
    doc.addPage();
    currentPageNum++;
    drawBorder();
    drawHeader(`${unit.title} · Scanned Handwritten Sheet`);

    const imgBuffer = fs.readFileSync(imgPath);
    const imgBase64 = `data:image/jpeg;base64,${imgBuffer.toString('base64')}`;
    const imgMargin = margin + 14;
    doc.addImage(
      imgBase64,
      'JPEG',
      imgMargin,
      margin + 36,
      pageWidth - imgMargin * 2,
      pageHeight - margin * 2 - 62
    );

    drawFooter();
  }

  // ==========================================
  // PAGES 3+: ALL UNIT PAGES WITH EXACT COURSE NOTES
  // ==========================================
  unitPages.forEach((page, pIdx) => {
    doc.addPage();
    currentPageNum++;
    drawBorder();
    drawHeader(page.title, pIdx + 1);

    let y = margin + 48;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);

    page.lines.forEach(line => {
      if (y > pageHeight - margin - 26) return;

      if (!line) {
        y += 8;
        return;
      }

      const isHeading =
        line.startsWith('UNIT') ||
        line.startsWith('OUTCOMES') ||
        line.startsWith('NUMBER SYSTEM') ||
        line.startsWith('INTRODUCTION') ||
        line.startsWith('Advantages') ||
        line.startsWith('Disadvantages') ||
        line.startsWith('Binary number') ||
        line.startsWith('Decimal Number') ||
        line.startsWith('Octal Number') ||
        line.startsWith('Hexa Decimal') ||
        line.startsWith('Number Base') ||
        line.startsWith('Complements:') ||
        line.startsWith('Representation') ||
        line.startsWith('Binary codes') ||
        line.startsWith('Digital Logic Gates') ||
        line.startsWith('Properties of XOR') ||
        line.startsWith('Universal Logic') ||
        line.startsWith('Boolean Algebra:') ||
        line.startsWith('BASIC IDENTITIES') ||
        line.startsWith('DeMorgan') ||
        line.startsWith('Consensus Theorem') ||
        line.startsWith('Canonical and Standard') ||
        line.startsWith('Minterm') ||
        line.startsWith('Maxterm') ||
        line.startsWith('Two-variable k-map') ||
        line.startsWith('Three-variable K-map') ||
        line.startsWith('Four variable k-maps') ||
        line.startsWith('Five variable k-map') ||
        line.startsWith('Quine-Mccluskey') ||
        line.startsWith('Combinational Logic') ||
        line.startsWith('Adders:') ||
        line.startsWith('The Half Adder') ||
        line.startsWith('The Full Adder') ||
        line.startsWith('Subtractors:') ||
        line.startsWith('Binary Parallel Adder') ||
        line.startsWith('The Look-Ahead') ||
        line.startsWith('BCD Adder') ||
        line.startsWith('Code converters') ||
        line.startsWith('Magnitude Comparator') ||
        line.startsWith('ENCODERS') ||
        line.startsWith('The Basic Latch') ||
        line.startsWith('Flip-Flops') ||
        line.startsWith('Excitation Tables') ||
        line.startsWith('Conversions of flip-flops') ||
        line.startsWith('Shift registers') ||
        line.startsWith('Counters:') ||
        line.startsWith('Asynchronous counters') ||
        line.startsWith('Synchronous counters') ||
        line.startsWith('MEMORY') ||
        line.startsWith('Random-Access Memory') ||
        line.startsWith('Static RAM') ||
        line.startsWith('Dynamic RAM') ||
        line.startsWith('Programmable Logic Array');

      if (isHeading) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(14, 116, 144);
        doc.text(line, margin + 16, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(30, 41, 59);
        y += 16;
      } else if (line.startsWith('•') || /^\d+\./.test(line)) {
        doc.setFont('helvetica', 'bold');
        doc.text(line, margin + 20, y);
        doc.setFont('helvetica', 'normal');
        y += 13.5;
      } else if (line.includes('|') || line.startsWith('---')) {
        doc.setFont('courier', 'normal');
        doc.setFontSize(8.5);
        doc.text(line, margin + 16, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        y += 12.5;
      } else {
        doc.text(line, margin + 16, y);
        y += 13.5;
      }
    });

    drawFooter();
  });

  return doc.output('arraybuffer');
}

async function main() {
  const publicDir = path.resolve(process.cwd(), 'public');
  const notesDir = path.join(publicDir, 'notes');
  if (!fs.existsSync(notesDir)) {
    fs.mkdirSync(notesDir, { recursive: true });
  }

  for (const unit of UNITS) {
    console.log(`Generating PDF for ${unit.title}...`);
    const pdfBuf = Buffer.from(buildUnitPdf(unit));

    // Save in public/notes/Unit-X.pdf
    const pathDash = path.join(notesDir, unit.fileNameDash);
    fs.writeFileSync(pathDash, pdfBuf);
    console.log(`Saved: ${pathDash} (${pdfBuf.length} bytes)`);

    // Save in public/notes/Unit X.pdf
    const pathSpace = path.join(notesDir, unit.fileNameSpace);
    fs.writeFileSync(pathSpace, pdfBuf);

    // Also mirror to public/Unit-X.pdf and public/Unit X.pdf
    fs.writeFileSync(path.join(publicDir, unit.fileNameDash), pdfBuf);
    fs.writeFileSync(path.join(publicDir, unit.fileNameSpace), pdfBuf);
  }

  console.log('All 5 Unit PDFs successfully generated in public/notes/ and public/!');
}

main().catch(err => {
  console.error('Error generating unit PDFs:', err);
  process.exit(1);
});
