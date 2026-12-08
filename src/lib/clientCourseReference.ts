import { NOTE_SECTIONS, UNIT_OVERVIEWS } from '../data/deNotesData';
import { DE_QUIZ_QUESTIONS } from '../data/deQuizData';
import { PYQ_PAPERS } from '../data/dePyqData';

const WHAT_IS_DE_GUIDE = `### 1. What is Digital Electronics?
**Digital Electronics** is the branch of electronics and computer engineering dealing with circuits and systems that represent, process, and store information using **discrete binary signals**: Logic \`0\` (LOW, ~0V) and Logic \`1\` (HIGH, +3.3V / +5V).

- **Analog vs. Digital**: Analog signals vary continuously over time, while Digital signals switch between discrete binary levels with high noise immunity, reliability, and programmability.
- **Complete 5-Unit Curriculum Overview**:
${UNIT_OVERVIEWS.map((u) => `  - **${u.number} (${u.title})**: ${u.scope}`).join('\n')}`;

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'with', 'that', 'this', 'from', 'what', 'when',
  'how', 'why', 'which', 'about', 'can', 'you', 'explain', 'define', 'give',
  'tell', 'please', 'does', 'into', 'all', 'any', 'course', 'question',
]);

const ECE_TOPICS: Array<{ title: string; keywords: string[]; body: string }> = [
  {
    title: 'Electronic Devices & Analog Circuits (Diode, BJT, MOSFET, Op-Amp, Oscillators)',
    keywords: ['diode', 'zener', 'rectifier', 'bjt', 'transistor', 'mosfet', 'fet', 'op amp', 'opamp', '741', 'amplifier', 'oscillator', 'analog', 'edc', 'barkhausen', '555'],
    body: `- **PN Junction & Zener Diode**: Silicon barrier ~0.7V, Germanium ~0.3V. Zener works in reverse breakdown for voltage regulation.\n- **BJT (Bipolar Junction Transistor)**: Current-controlled (Ic = beta * Ib). Modes: Active (amplifier), Cutoff (OFF), Saturation (ON switch). CE configuration gives high voltage/power gain with 180 deg phase shift; CC (Emitter Follower) gives ~unity voltage gain and high input impedance.\n- **MOSFET**: Voltage-controlled with very high gate input resistance. Saturation current: Id = 0.5 * kn * (Vgs - Vth)^2 when Vds >= Vgs - Vth.\n- **Op-Amp (IC 741)**: Inverting Gain = -Rf/R1; Non-Inverting Gain = 1 + Rf/R1; Differential/Instrumentation, Integrator, Differentiator, Schmitt Trigger.\n- **Oscillators (Barkhausen Criterion)**: |A*beta| = 1 and total phase shift = 0 deg or 360 deg (RC Phase Shift, Wien Bridge, Hartley, Colpitts, Crystal).`,
  },
  {
    title: 'Signals & Systems, DSP & Control Systems',
    keywords: ['signal', 'signals', 'fourier', 'laplace', 'z transform', 'dsp', 'fft', 'dft', 'fir', 'iir', 'sampling', 'nyquist', 'aliasing', 'control', 'bode', 'routh', 'pid', 'root locus'],
    body: `- **Nyquist Sampling Theorem**: Minimum sampling frequency fs >= 2*fm avoids aliasing.\n- **Transforms**: Fourier (frequency content), Laplace (s = sigma + jw, stability & transients), Z-Transform (discrete-time, causal BIBO stable when poles lie inside |z| < 1).\n- **FIR vs IIR**: FIR is always stable with exact linear phase; IIR achieves sharp cutoffs at lower order (Butterworth/Chebyshev).\n- **Control Systems**: Routh-Hurwitz determines absolute stability from characteristic equation; Bode plots measure Gain & Phase Margin; PID combines Proportional + Integral (zero steady-state error) + Derivative (faster damping).`,
  },
  {
    title: 'Analog & Digital Communication Systems (AM, FM, PCM, Modulation, Shannon)',
    keywords: ['communication', 'modulation', 'am', 'fm', 'pm', 'pcm', 'ask', 'fsk', 'psk', 'qpsk', 'qam', 'shannon', 'snr', 'bandwidth', 'superheterodyne', 'optical', '5g'],
    body: `- **AM**: Pt = Pc*(1 + mu^2/2), BW = 2*fm; DSB-SC suppresses carrier; SSB-SC halves bandwidth.\n- **FM**: Carson's Rule BW = 2*(delta_f + fm) = 2*(beta + 1)*fm; superior noise immunity.\n- **PCM**: Sampling -> Quantization (SQNR ≈ 1.76 + 6.02*n dB) -> Binary Encoding.\n- **Digital Passband**: BPSK (best BER among binary), QPSK (2 bits/symbol), QAM (high data-rate 4G/5G/Wi-Fi).\n- **Shannon Capacity**: C = B * log2(1 + S/N) bits/s.`,
  },
  {
    title: 'Microprocessors (8085/8086/8051/ARM), Embedded IoT & VLSI/Verilog',
    keywords: ['8085', '8086', '8051', 'arm', 'microprocessor', 'microcontroller', 'embedded', 'iot', 'arduino', 'esp32', 'uart', 'spi', 'i2c', 'vlsi', 'verilog', 'vhdl', 'cmos', 'sta', 'setup', 'hold'],
    body: `- **8085 vs 8086**: 8085 is 8-bit (64KB RAM); 8086 is 16-bit (1MB via 20-bit bus, BIU+EU pipelining, Physical = Segment*10H + Offset).\n- **8051 Microcontroller**: 8-bit Harvard MCU, 4KB ROM, 128B RAM, 32 I/O pins, 2 timers, 1 UART, 5 interrupts.\n- **Embedded Buses**: UART (async TX/RX), SPI (full-duplex MOSI/MISO/SCLK/SS), I2C (2-wire SDA/SCL).\n- **VLSI & Verilog**: CMOS dynamic power P = alpha*C*Vdd^2*f; STA verifies Setup Time (before clock edge) and Hold Time (after clock edge).`,
  },
  {
    title: 'Network Analysis, Electromagnetics (EMFT) & Microwave / Antennas',
    keywords: ['kvl', 'kcl', 'thevenin', 'norton', 'superposition', 'rlc', 'resonance', 'two port', 'maxwell', 'smith chart', 'vswr', 'transmission line', 'waveguide', 'emft', 'antenna'],
    body: `- **Circuit Theorems**: KCL (node current sum = 0), KVL (loop voltage sum = 0), Thevenin/Norton equivalents, Max Power Transfer (RL = Rth DC; ZL = Zth* AC).\n- **Series RLC Resonance**: f0 = 1/(2*pi*sqrt(LC)), Q = (1/R)*sqrt(L/C).\n- **EMFT & Transmission Lines**: Maxwell's equations; Reflection Gamma = (ZL - Z0)/(ZL + Z0); VSWR = (1 + |Gamma|)/(1 - |Gamma|); Quarter-wave matching Z0 = sqrt(Zin*ZL).`,
  },
  {
    title: "Fundamental Electrical Laws, Semiconductors & ECE Coding (C / Verilog / MATLAB)",
    keywords: ['ohm', 'ohms', 'voltage', 'current', 'resistance', 'power', 'capacitor', 'inductor', 'semiconductor', 'verilog', 'embedded c', 'python', 'matlab', 'viva', 'project', 'ece'],
    body: `- **Ohm's Law & Power**: \`V = I * R\` (at constant temperature); Power \`P = V * I = I^2 * R = V^2 / R\`. Capacitor: \`i = C * dV/dt\`; Inductor: \`v = L * dI/dt\`.\n- **Semiconductor Basics**: Silicon bandgap ~1.1 eV, diode knee ~0.7V; N-type uses pentavalent donors (electrons majority), P-type uses trivalent acceptors (holes majority).\n- **ECE Coding & Verilog**: Embedded C bit manipulation (\`PORT |= (1 << n)\`, \`volatile\` ISR flags); Verilog \`assign\` for combinational gates and \`always @(posedge clk)\` for sequential Flip-Flops.`,
  },
];

export function searchClientCourseNotes(query: string): string {
  const qLower = query.toLowerCase().trim();
  const tokens = qLower.split(/[^a-z0-9]+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  if (
    qLower === 'hi' ||
    qLower === 'hello' ||
    qLower.includes('digital electronics') ||
    qLower.includes('syllabus') ||
    qLower.includes('all units')
  ) {
    return `### Digital Electronics & ECE Study Reference\n*(Loaded from Verified Curriculum Notes)*\n\n${WHAT_IS_DE_GUIDE}`;
  }

  const hits: Array<{ title: string; body: string; score: number }> = [];

  for (const ece of ECE_TOPICS) {
    let score = 0;
    const hay = `${ece.title} ${ece.body}`.toLowerCase();
    for (const kw of ece.keywords) {
      if (qLower.includes(kw)) score += 9;
    }
    for (const tok of tokens) {
      if (ece.title.toLowerCase().includes(tok)) score += 6;
      if (hay.includes(tok)) score += 2;
    }
    if (score > 0) {
      hits.push({ title: ece.title, body: ece.body, score });
    }
  }

  for (const sec of NOTE_SECTIONS) {
    let score = 0;
    const hay = `${sec.title} ${sec.summary} ${sec.content}`.toLowerCase();
    for (const tok of tokens) {
      if (sec.title.toLowerCase().includes(tok)) score += 7;
      if (sec.summary.toLowerCase().includes(tok)) score += 4;
      if (hay.includes(tok)) score += 2;
    }
    if (score > 0) {
      hits.push({
        title: `${sec.unitTitle}: ${sec.title}`,
        body: `Summary: ${sec.summary}\n\n${sec.content.slice(0, 900)}`,
        score,
      });
    }
  }

  for (const q of DE_QUIZ_QUESTIONS) {
    let score = 0;
    const hay = `${q.topic} ${q.questionText} ${q.explanation}`.toLowerCase();
    for (const tok of tokens) {
      if (q.topic.toLowerCase().includes(tok)) score += 6;
      if (hay.includes(tok)) score += 3;
    }
    if (score > 0) {
      hits.push({
        title: `Quiz Reference (${q.topic})`,
        body: `Question: ${q.questionText}\nExplanation: ${q.explanation}`,
        score,
      });
    }
  }

  for (const paper of PYQ_PAPERS) {
    for (const pq of paper.questions) {
      let score = 0;
      const hay = `${pq.topic} ${pq.text} ${pq.solutionHint}`.toLowerCase();
      for (const tok of tokens) {
        if (pq.topic.toLowerCase().includes(tok)) score += 6;
        if (hay.includes(tok)) score += 3;
      }
      if (score > 0) {
        hits.push({
          title: `JNTUH ${paper.year} PYQ (${pq.topic})`,
          body: `Question: ${pq.text}\nSolution Key Points: ${pq.solutionHint}`,
          score,
        });
      }
    }
  }

  hits.sort((a, b) => b.score - a.score);
  const top = hits.slice(0, 3);
  if (top.length === 0) {
    return `### Digital Electronics & ECE Study Reference\n*(Loaded from Verified Curriculum Notes)*\n\n${WHAT_IS_DE_GUIDE}`;
  }

  return `### Digital Electronics & ECE Study Reference\n*(Loaded from Verified Curriculum Notes)*\n\n${top
    .map((h, idx) => `### ${idx + 1}. ${h.title}\n${h.body}`)
    .join('\n\n')}`;
}
