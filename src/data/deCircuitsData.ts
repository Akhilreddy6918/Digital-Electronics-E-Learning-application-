import { CircuitDefinition } from '../types/digitalElectronics';

export const CIRCUITS_DATA: CircuitDefinition[] = [
  // =========================================================================
  // 1. LOGIC GATES (UNIT 1)
  // =========================================================================
  {
    id: 'gate-and',
    name: 'AND Gate (2-Input)',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Basic logic gate producing High (1) only when all inputs A and B are simultaneously High (1).',
    booleanExpression: 'Z = A · B',
    booleanDetails: {
      standardForm: 'Z = A · B  (or Y = AB)',
      expandedForm: 'Z = A · B',
      wordDescription: 'Output Z is HIGH (1) if and only if both input A = 1 AND input B = 1. If any input is 0, the output Z = 0.'
    },
    inputs: [
      { name: 'A', label: 'Input A', defaultVal: 0 },
      { name: 'B', label: 'Input B', defaultVal: 0 }
    ],
    outputs: [{ name: 'Y', label: 'Output Z' }],
    truthTable: [
      { inputs: [0, 0], outputs: [0], state: 'Both LOW (0) -> Output 0' },
      { inputs: [0, 1], outputs: [0], state: 'A is LOW (0) -> Output 0' },
      { inputs: [1, 0], outputs: [0], state: 'B is LOW (0) -> Output 0' },
      { inputs: [1, 1], outputs: [1], state: 'Both HIGH (1) -> Output 1' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: (inputs.A && inputs.B) ? 1 : 0 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 31
  },
  {
    id: 'gate-or',
    name: 'OR Gate (2-Input)',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Basic logic gate producing High (1) when at least one input (A or B) is High (1).',
    booleanExpression: 'Z = A + B',
    booleanDetails: {
      standardForm: 'Z = A + B  (or Y = A + B)',
      expandedForm: 'Z = A + B',
      wordDescription: 'Output Z is HIGH (1) if at least one input is HIGH (1). The output Z is LOW (0) strictly when both inputs A = 0 and B = 0.'
    },
    inputs: [
      { name: 'A', label: 'Input A', defaultVal: 0 },
      { name: 'B', label: 'Input B', defaultVal: 0 }
    ],
    outputs: [{ name: 'Y', label: 'Output Z' }],
    truthTable: [
      { inputs: [0, 0], outputs: [0], state: 'Both LOW (0) -> Output 0' },
      { inputs: [0, 1], outputs: [1], state: 'B is HIGH (1) -> Output 1' },
      { inputs: [1, 0], outputs: [1], state: 'A is HIGH (1) -> Output 1' },
      { inputs: [1, 1], outputs: [1], state: 'Both HIGH (1) -> Output 1' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: (inputs.A || inputs.B) ? 1 : 0 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 31
  },
  {
    id: 'gate-not',
    name: 'NOT Gate (Inverter)',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Inverts the binary state of the single input (0 becomes 1, 1 becomes 0).',
    booleanExpression: "Z = Ā  (or Z = A')",
    booleanDetails: {
      standardForm: "Z = Ā  [also written Z = A']",
      expandedForm: 'Z = NOT(A) = Ā',
      wordDescription: 'Complements the input binary state: when input A = 0, output Z = 1; when input A = 1, output Z = 0.'
    },
    inputs: [{ name: 'A', label: 'Input A', defaultVal: 0 }],
    outputs: [{ name: 'Y', label: 'Output Z (Ā)' }],
    truthTable: [
      { inputs: [0], outputs: [1], state: 'Input 0 -> Inverted to 1' },
      { inputs: [1], outputs: [0], state: 'Input 1 -> Inverted to 0' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: inputs.A ? 0 : 1 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 31
  },
  {
    id: 'gate-buffer',
    name: 'BUFFER Gate',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Passes logic state unchanged (Z = A) while restoring signal amplitude and driving current.',
    booleanExpression: 'Z = A',
    booleanDetails: {
      standardForm: 'Z = A  (Non-Inverting Transmission)',
      expandedForm: 'Z = A',
      wordDescription: 'Direct identity transfer function: passes the input logic state to output unchanged (0→0, 1→1) with current amplification.'
    },
    inputs: [{ name: 'A', label: 'Input A', defaultVal: 1 }],
    outputs: [{ name: 'Y', label: 'Output Z (A)' }],
    truthTable: [
      { inputs: [0], outputs: [0], state: 'Input 0 -> Output 0' },
      { inputs: [1], outputs: [1], state: 'Input 1 -> Output 1' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: inputs.A ? 1 : 0 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 31
  },
  {
    id: 'gate-nand',
    name: 'NAND Gate (Universal)',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Universal logic building block. Outputs 0 only when both inputs A and B are 1.',
    booleanExpression: "Z = (A · B)̄  [also written Z = (A · B)']",
    booleanDetails: {
      standardForm: "Z = (A · B)̄  [also written Z = (A · B)' or Z = (AB)̄]",
      deMorganForm: "Z = Ā + B̄  (De Morgan's First Law: (A · B)̄ = Ā + B̄)",
      wordDescription: 'Inverted AND function: Output Z is LOW (0) strictly when both inputs A and B are HIGH (1); for all other input combinations, output Z = 1.'
    },
    inputs: [
      { name: 'A', label: 'Input A', defaultVal: 1 },
      { name: 'B', label: 'Input B', defaultVal: 1 }
    ],
    outputs: [{ name: 'Y', label: 'Output Z' }],
    truthTable: [
      { inputs: [0, 0], outputs: [1], state: 'Both LOW (0) -> Output 1' },
      { inputs: [0, 1], outputs: [1], state: 'A is LOW (0) -> Output 1' },
      { inputs: [1, 0], outputs: [1], state: 'B is LOW (0) -> Output 1' },
      { inputs: [1, 1], outputs: [0], state: 'Both HIGH (1) -> Output 0' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: (inputs.A && inputs.B) ? 0 : 1 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 50
  },
  {
    id: 'gate-nor',
    name: 'NOR Gate (Universal)',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Universal gate producing High (1) strictly when all inputs are Low (0).',
    booleanExpression: "Z = (A + B)̄  [also written Z = (A + B)']",
    booleanDetails: {
      standardForm: "Z = (A + B)̄  [also written Z = (A + B)']",
      deMorganForm: "Z = Ā · B̄  (De Morgan's Second Law: (A + B)̄ = Ā · B̄)",
      wordDescription: 'Inverted OR function: Output Z is HIGH (1) strictly when both inputs A and B are LOW (0); if any input is 1, output Z = 0.'
    },
    inputs: [
      { name: 'A', label: 'Input A', defaultVal: 0 },
      { name: 'B', label: 'Input B', defaultVal: 0 }
    ],
    outputs: [{ name: 'Y', label: 'Output Z' }],
    truthTable: [
      { inputs: [0, 0], outputs: [1], state: 'Both LOW (0) -> Output 1' },
      { inputs: [0, 1], outputs: [0], state: 'B is HIGH (1) -> Output 0' },
      { inputs: [1, 0], outputs: [0], state: 'A is HIGH (1) -> Output 0' },
      { inputs: [1, 1], outputs: [0], state: 'Both HIGH (1) -> Output 0' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: (inputs.A || inputs.B) ? 0 : 1 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 52
  },
  {
    id: 'gate-xor',
    name: 'XOR Gate (Exclusive OR)',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Outputs 1 when inputs are distinct (odd parity / controlled inverter).',
    booleanExpression: 'Z = A ⊕ B = ĀB + AB̄',
    booleanDetails: {
      standardForm: 'Z = A ⊕ B',
      expandedForm: "Z = ĀB + AB̄  [also written Z = A'B + AB']",
      wordDescription: 'Exclusive-OR function (Odd Parity): Output Z is HIGH (1) when inputs A and B are different. When inputs are equal, output Z = 0.'
    },
    inputs: [
      { name: 'A', label: 'Input A', defaultVal: 1 },
      { name: 'B', label: 'Input B', defaultVal: 0 }
    ],
    outputs: [{ name: 'Y', label: 'Output Z' }],
    truthTable: [
      { inputs: [0, 0], outputs: [0], state: 'Identical inputs (0,0) -> Output 0' },
      { inputs: [0, 1], outputs: [1], state: 'Different inputs (0,1) -> Output 1' },
      { inputs: [1, 0], outputs: [1], state: 'Different inputs (1,0) -> Output 1' },
      { inputs: [1, 1], outputs: [0], state: 'Identical inputs (1,1) -> Output 0' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: inputs.A !== inputs.B ? 1 : 0 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 33
  },
  {
    id: 'gate-xnor',
    name: 'XNOR Gate (Equivalence Gate)',
    category: 'Gates',
    unitId: 'unit-1',
    description: 'Outputs 1 when both inputs are identical (coincidence detector).',
    booleanExpression: 'Z = (A ⊕ B)̄ = A ⊙ B = AB + ĀB̄',
    booleanDetails: {
      standardForm: 'Z = (A ⊕ B)̄ = A ⊙ B',
      expandedForm: "Z = AB + ĀB̄  [also written Z = AB + A'B']",
      wordDescription: 'Equivalence / Coincidence function (Even Parity): Output Z is HIGH (1) when inputs A and B are identical (both 0 or both 1). When inputs differ, output Z = 0.'
    },
    inputs: [
      { name: 'A', label: 'Input A', defaultVal: 0 },
      { name: 'B', label: 'Input B', defaultVal: 0 }
    ],
    outputs: [{ name: 'Y', label: 'Output Z' }],
    truthTable: [
      { inputs: [0, 0], outputs: [1], state: 'Identical inputs (0,0) -> Output 1' },
      { inputs: [0, 1], outputs: [0], state: 'Different inputs (0,1) -> Output 0' },
      { inputs: [1, 0], outputs: [0], state: 'Different inputs (1,0) -> Output 0' },
      { inputs: [1, 1], outputs: [1], state: 'Identical inputs (1,1) -> Output 1' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: inputs.A === inputs.B ? 1 : 0 }
    }),
    notesRef: 'sec-u1-4',
    videoRef: 33
  },

  // =========================================================================
  // 2. SEQUENTIAL: LATCHES & FLIP-FLOPS (UNIT 4)
  // =========================================================================
  {
    id: 'cir-sr-latch',
    name: 'SR Latch (NOR Based)',
    category: 'Sequential',
    unitId: 'unit-4',
    description: 'Bistable cross-coupled NOR latch with asynchronous Set (S) and Reset (R) inputs.',
    booleanExpression: "Q(next) = S + R' · Q  (Constraint: S · R = 0)",
    booleanDetails: {
      standardForm: "Q(next) = S + R' · Q",
      characteristicEquation: 'Q(next) = S + R̄·Q  (Invalid when S=1, R=1)',
      wordDescription: 'When S=1, R=0: SET (Q=1). When S=0, R=1: RESET (Q=0). When S=0, R=0: MEMORY (holds previous Q). When S=1, R=1: FORBIDDEN state.'
    },
    inputs: [
      { name: 'S', label: 'Set (S)', defaultVal: 0 },
      { name: 'R', label: 'Reset (R)', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Q', label: 'Output Q' },
      { name: 'Qbar', label: 'Complement Q̄' }
    ],
    initialState: { Q: 0, Qbar: 1 },
    truthTable: [
      { inputs: [0, 0], outputs: [0, 1], state: 'Hold / Memory (No Change)' },
      { inputs: [0, 1], outputs: [0, 1], state: 'Reset (Q = 0, Q̄ = 1)' },
      { inputs: [1, 0], outputs: [1, 0], state: 'Set (Q = 1, Q̄ = 0)' },
      { inputs: [1, 1], outputs: [0, 0], state: 'Invalid / Forbidden (S=R=1)' }
    ],
    computeOutput: (inputs, state = { Q: 0, Qbar: 1 }) => {
      let nextQ = state.Q;
      let nextQbar = state.Qbar;

      if (inputs.S === 1 && inputs.R === 0) {
        nextQ = 1;
        nextQbar = 0;
      } else if (inputs.S === 0 && inputs.R === 1) {
        nextQ = 0;
        nextQbar = 1;
      } else if (inputs.S === 1 && inputs.R === 1) {
        nextQ = 0;
        nextQbar = 0;
      }
      return {
        outputs: { Q: nextQ, Qbar: nextQbar },
        nextState: { Q: nextQ, Qbar: nextQbar }
      };
    },
    notesRef: 'sec-u4-1',
    videoRef: 94
  },
  {
    id: 'cir-clocked-sr-ff',
    name: 'Clocked SR Flip-Flop',
    category: 'Sequential',
    unitId: 'unit-4',
    description: 'Synchronous SR Flip-Flop that updates Q and Q̄ only on active clock pulses.',
    booleanExpression: "Q(n+1) = S + R' · Q(n)  [at CLK Edge]",
    booleanDetails: {
      standardForm: "Q(n+1) = S + R' · Q(n)",
      characteristicEquation: 'Q(n+1) = S + R̄·Q(n),  S·R = 0',
      wordDescription: 'On each clock pulse: S=1, R=0 Sets Q=1; S=0, R=1 Resets Q=0; S=0, R=0 Holds previous Q. S=1, R=1 causes ambiguous indeterminate state.'
    },
    hasClock: true,
    inputs: [
      { name: 'S', label: 'Set (S)', defaultVal: 1 },
      { name: 'R', label: 'Reset (R)', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Q', label: 'Output Q' },
      { name: 'Qbar', label: 'Complement Q̄' }
    ],
    initialState: { Q: 0, Qbar: 1 },
    truthTable: [
      { inputs: [0, 0], outputs: [0, 1], state: 'Hold State (Q unchanged on CLK)' },
      { inputs: [0, 1], outputs: [0, 1], state: 'Reset on CLK (Q = 0, Q̄ = 1)' },
      { inputs: [1, 0], outputs: [1, 0], state: 'Set on CLK (Q = 1, Q̄ = 0)' },
      { inputs: [1, 1], outputs: [0, 0], state: 'Indeterminate / Invalid Race' }
    ],
    computeOutput: (inputs, state = { Q: 0, Qbar: 1 }) => {
      if (inputs.S === 1 && inputs.R === 0) {
        return { outputs: { Q: 1, Qbar: 0 }, nextState: { Q: 1, Qbar: 0 } };
      }
      if (inputs.S === 0 && inputs.R === 1) {
        return { outputs: { Q: 0, Qbar: 1 }, nextState: { Q: 0, Qbar: 1 } };
      }
      if (inputs.S === 1 && inputs.R === 1) {
        return { outputs: { Q: 0, Qbar: 0 }, nextState: { Q: 0, Qbar: 0 } };
      }
      return { outputs: { Q: state.Q, Qbar: state.Qbar }, nextState: state };
    },
    notesRef: 'sec-u4-2',
    videoRef: 96
  },
  {
    id: 'cir-d-latch',
    name: 'Gated D Latch (Transparent Latch)',
    category: 'Sequential',
    unitId: 'unit-4',
    description: 'Eliminates SR invalid condition. Output Q tracks D while Enable (EN) = 1 and latches when EN = 0.',
    booleanExpression: 'Q(next) = D  (when EN = 1),  Q(prev)  (when EN = 0)',
    booleanDetails: {
      standardForm: "Q(next) = EN · D + EN' · Q(prev)",
      characteristicEquation: 'Q(n+1) = D (when Enabled)',
      wordDescription: 'Level-sensitive transparent latch: when Enable EN=1, output Q follows input D immediately; when EN=0, stored bit is latched.'
    },
    inputs: [
      { name: 'EN', label: 'Enable (EN)', defaultVal: 1 },
      { name: 'D', label: 'Data Input (D)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'Q', label: 'Output Q' },
      { name: 'Qbar', label: 'Complement Q̄' }
    ],
    initialState: { Q: 0, Qbar: 1 },
    truthTable: [
      { inputs: [0, 0], outputs: [0, 1], state: 'EN=0 -> Latched (Holds Q)' },
      { inputs: [0, 1], outputs: [0, 1], state: 'EN=0 -> Latched (D ignored)' },
      { inputs: [1, 0], outputs: [0, 1], state: 'EN=1, D=0 -> Reset (Q=0)' },
      { inputs: [1, 1], outputs: [1, 0], state: 'EN=1, D=1 -> Set (Q=1)' }
    ],
    computeOutput: (inputs, state = { Q: 0, Qbar: 1 }) => {
      if (inputs.EN === 1) {
        const nextQ = inputs.D ? 1 : 0;
        return {
          outputs: { Q: nextQ, Qbar: nextQ ? 0 : 1 },
          nextState: { Q: nextQ, Qbar: nextQ ? 0 : 1 }
        };
      }
      return { outputs: { Q: state.Q, Qbar: state.Qbar }, nextState: state };
    },
    notesRef: 'sec-u4-1',
    videoRef: 99
  },
  {
    id: 'cir-jk-ff',
    name: 'JK Flip-Flop (Edge-Triggered)',
    category: 'Sequential',
    unitId: 'unit-4',
    description: 'Universal flip-flop with toggle behavior on J=1, K=1, eliminating SR latch forbidden states.',
    booleanExpression: "Q(next) = J · Q' + K' · Q",
    booleanDetails: {
      standardForm: "Q(next) = J · Q' + K' · Q",
      characteristicEquation: 'Q(n+1) = J·Q̄ + K̄·Q',
      wordDescription: 'Universal storage element: J=0, K=0 holds state; J=0, K=1 resets (Q=0); J=1, K=0 sets (Q=1); J=1, K=1 toggles output state on clock pulse.'
    },
    hasClock: true,
    inputs: [
      { name: 'J', label: 'Input J', defaultVal: 1 },
      { name: 'K', label: 'Input K', defaultVal: 1 }
    ],
    outputs: [
      { name: 'Q', label: 'Output Q' },
      { name: 'Qbar', label: 'Complement Q̄' }
    ],
    initialState: { Q: 0, Qbar: 1 },
    truthTable: [
      { inputs: [0, 0], outputs: [0, 1], state: 'Hold / Memory (No Change)' },
      { inputs: [0, 1], outputs: [0, 1], state: 'Reset (Q = 0)' },
      { inputs: [1, 0], outputs: [1, 0], state: 'Set (Q = 1)' },
      { inputs: [1, 1], outputs: [1, 0], state: 'Toggle (Q inverted each CLK)' }
    ],
    computeOutput: (inputs, state = { Q: 0, Qbar: 1 }) => {
      let nextQ = state.Q;
      if (inputs.J === 0 && inputs.K === 0) nextQ = state.Q;
      else if (inputs.J === 0 && inputs.K === 1) nextQ = 0;
      else if (inputs.J === 1 && inputs.K === 0) nextQ = 1;
      else if (inputs.J === 1 && inputs.K === 1) nextQ = state.Q === 1 ? 0 : 1;

      return {
        outputs: { Q: nextQ, Qbar: nextQ ? 0 : 1 },
        nextState: { Q: nextQ, Qbar: nextQ ? 0 : 1 }
      };
    },
    notesRef: 'sec-u4-2',
    videoRef: 103
  },
  {
    id: 'cir-ms-jk-ff',
    name: 'Master-Slave JK Flip-Flop',
    category: 'Sequential',
    unitId: 'unit-4',
    description: 'Two cascaded flip-flops (Master on CLK HIGH, Slave on CLK LOW) preventing Race-Around condition.',
    booleanExpression: "Q(n+1) = J · Q'(n) + K' · Q(n)  [Preset/Clear Safe]",
    booleanDetails: {
      standardForm: "Q(n+1) = J · Q'(n) + K' · Q(n)",
      characteristicEquation: 'Master captures inputs on CLK↑, Slave transfers on CLK↓',
      wordDescription: 'Solves the JK race-around condition when J=K=1 by isolating output feedback via Master-Slave two-stage clocking.'
    },
    hasClock: true,
    inputs: [
      { name: 'PRE', label: 'Preset (Async)', defaultVal: 0 },
      { name: 'CLR', label: 'Clear (Async)', defaultVal: 0 },
      { name: 'J', label: 'Input J', defaultVal: 1 },
      { name: 'K', label: 'Input K', defaultVal: 1 }
    ],
    outputs: [
      { name: 'Q', label: 'Slave Output Q' },
      { name: 'Qbar', label: 'Complement Q̄' }
    ],
    initialState: { Q: 0, Qbar: 1 },
    truthTableInputs: ['J', 'K'],
    truthTable: [
      { inputs: [0, 0], outputs: [0, 1], state: 'No Change (Hold Q)' },
      { inputs: [0, 1], outputs: [0, 1], state: 'Reset Slave Q = 0' },
      { inputs: [1, 0], outputs: [1, 0], state: 'Set Slave Q = 1' },
      { inputs: [1, 1], outputs: [1, 0], state: 'Race-Free Toggle on CLK pulse' }
    ],
    computeOutput: (inputs, state = { Q: 0, Qbar: 1 }) => {
      if (inputs.PRE && !inputs.CLR) {
        return { outputs: { Q: 1, Qbar: 0 }, nextState: { Q: 1, Qbar: 0 } };
      }
      if (inputs.CLR && !inputs.PRE) {
        return { outputs: { Q: 0, Qbar: 1 }, nextState: { Q: 0, Qbar: 1 } };
      }
      let nextQ = state.Q;
      if (inputs.J === 0 && inputs.K === 1) nextQ = 0;
      else if (inputs.J === 1 && inputs.K === 0) nextQ = 1;
      else if (inputs.J === 1 && inputs.K === 1) nextQ = state.Q === 1 ? 0 : 1;

      return {
        outputs: { Q: nextQ, Qbar: nextQ ? 0 : 1 },
        nextState: { Q: nextQ, Qbar: nextQ ? 0 : 1 }
      };
    },
    notesRef: 'sec-u4-2',
    videoRef: 105
  },
  {
    id: 'cir-d-ff',
    name: 'D Flip-Flop (Data / Delay)',
    category: 'Sequential',
    unitId: 'unit-4',
    description: 'Transfers input D to output Q on the active clock transition: Q_next = D.',
    booleanExpression: 'Q(next) = D',
    booleanDetails: {
      standardForm: 'Q(next) = D',
      characteristicEquation: 'Q(n+1) = D',
      wordDescription: 'Data Delay Flip-Flop: Output Q captures and stores the exact binary state of input D on the active clock edge.'
    },
    hasClock: true,
    inputs: [{ name: 'D', label: 'Data (D)', defaultVal: 1 }],
    outputs: [
      { name: 'Q', label: 'Output Q' },
      { name: 'Qbar', label: 'Complement Q̄' }
    ],
    initialState: { Q: 0, Qbar: 1 },
    truthTable: [
      { inputs: [0], outputs: [0, 1], state: 'Clock pulse -> Q = 0' },
      { inputs: [1], outputs: [1, 0], state: 'Clock pulse -> Q = 1' }
    ],
    computeOutput: inputs => {
      const nextQ = inputs.D ? 1 : 0;
      return {
        outputs: { Q: nextQ, Qbar: nextQ ? 0 : 1 },
        nextState: { Q: nextQ, Qbar: nextQ ? 0 : 1 }
      };
    },
    notesRef: 'sec-u4-2',
    videoRef: 100
  },
  {
    id: 'cir-t-ff',
    name: 'T Flip-Flop (Toggle)',
    category: 'Sequential',
    unitId: 'unit-4',
    description: 'Toggles output state on each clock pulse when T=1; holds state when T=0.',
    booleanExpression: "Q(next) = T ⊕ Q = T · Q' + T' · Q",
    booleanDetails: {
      standardForm: 'Q(next) = T ⊕ Q',
      characteristicEquation: "Q(n+1) = T · Q' + T' · Q",
      wordDescription: 'Toggle Flip-Flop: When T=1, output Q complements (toggles) on each clock edge; when T=0, it holds its previous value. Frequency divider by 2.'
    },
    hasClock: true,
    inputs: [{ name: 'T', label: 'Toggle (T)', defaultVal: 1 }],
    outputs: [
      { name: 'Q', label: 'Output Q' },
      { name: 'Qbar', label: 'Complement Q̄' }
    ],
    initialState: { Q: 0, Qbar: 1 },
    truthTable: [
      { inputs: [0], outputs: [0, 1], state: 'T=0 -> Hold previous state' },
      { inputs: [1], outputs: [1, 0], state: 'T=1 -> Toggle state (Q̄)' }
    ],
    computeOutput: (inputs, state = { Q: 0, Qbar: 1 }) => {
      const nextQ = inputs.T ? (state.Q ? 0 : 1) : state.Q;
      return {
        outputs: { Q: nextQ, Qbar: nextQ ? 0 : 1 },
        nextState: { Q: nextQ, Qbar: nextQ ? 0 : 1 }
      };
    },
    notesRef: 'sec-u4-2',
    videoRef: 106
  },

  // =========================================================================
  // 3. COMBINATIONAL CIRCUITS (UNIT 3)
  // =========================================================================
  {
    id: 'cir-half-adder',
    name: 'Half Adder',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Adds two single-bit binary inputs, generating Sum (S) and Carry (C).',
    booleanExpression: 'Sum: S = A ⊕ B,  Carry: C = A · B',
    booleanDetails: {
      standardForm: 'Sum: S = A ⊕ B,  Carry: C = A · B',
      expandedForm: "S = A · B' + A' · B,  C = A · B",
      wordDescription: 'Computes arithmetic sum of 2 binary bits. Generates Sum (S) and Carry (C).'
    },
    inputs: [
      { name: 'A', label: 'Augend A', defaultVal: 1 },
      { name: 'B', label: 'Addend B', defaultVal: 1 }
    ],
    outputs: [
      { name: 'S', label: 'Sum (S)' },
      { name: 'C', label: 'Carry (C)' }
    ],
    truthTable: [
      { inputs: [0, 0], outputs: [0, 0], state: '0 + 0 = 0 (Carry 0)' },
      { inputs: [0, 1], outputs: [1, 0], state: '0 + 1 = 1 (Carry 0)' },
      { inputs: [1, 0], outputs: [1, 0], state: '1 + 0 = 1 (Carry 0)' },
      { inputs: [1, 1], outputs: [0, 1], state: '1 + 1 = 10 (Sum 0, Carry 1)' }
    ],
    computeOutput: inputs => ({
      outputs: {
        S: inputs.A !== inputs.B ? 1 : 0,
        C: (inputs.A && inputs.B) ? 1 : 0
      }
    }),
    notesRef: 'sec-u3-1',
    videoRef: 69
  },
  {
    id: 'cir-full-adder',
    name: 'Full Adder (3-Input)',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Adds three binary bits: A, B, and incoming Carry (Cin).',
    booleanExpression: 'Sum: S = A ⊕ B ⊕ Cin,  Carry: Cout = A·B + Cin·(A ⊕ B)',
    booleanDetails: {
      standardForm: 'Sum: S = A ⊕ B ⊕ Cin',
      expandedForm: 'Carry: Cout = A · B + B · Cin + A · Cin = A · B + Cin · (A ⊕ B)',
      wordDescription: 'Adds two operand bits (A, B) plus previous stage Carry In (Cin), generating Sum (S) and Carry Out (Cout).'
    },
    inputs: [
      { name: 'A', label: 'Bit A', defaultVal: 1 },
      { name: 'B', label: 'Bit B', defaultVal: 0 },
      { name: 'Cin', label: 'Carry In (Cin)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'S', label: 'Sum (S)' },
      { name: 'Cout', label: 'Carry Out (Cout)' }
    ],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 0], state: '0+0+0 = 0, Cout=0' },
      { inputs: [0, 0, 1], outputs: [1, 0], state: '0+0+1 = 1, Cout=0' },
      { inputs: [0, 1, 0], outputs: [1, 0], state: '0+1+0 = 1, Cout=0' },
      { inputs: [0, 1, 1], outputs: [0, 1], state: '0+1+1 = 2, Cout=1' },
      { inputs: [1, 0, 0], outputs: [1, 0], state: '1+0+0 = 1, Cout=0' },
      { inputs: [1, 0, 1], outputs: [0, 1], state: '1+0+1 = 2, Cout=1' },
      { inputs: [1, 1, 0], outputs: [0, 1], state: '1+1+0 = 2, Cout=1' },
      { inputs: [1, 1, 1], outputs: [1, 1], state: '1+1+1 = 3, Cout=1' }
    ],
    computeOutput: inputs => {
      const sumCount = (inputs.A || 0) + (inputs.B || 0) + (inputs.Cin || 0);
      return {
        outputs: {
          S: sumCount % 2 === 1 ? 1 : 0,
          Cout: sumCount >= 2 ? 1 : 0
        }
      };
    },
    notesRef: 'sec-u3-1',
    videoRef: 69
  },
  {
    id: 'cir-half-subtractor',
    name: 'Half Subtractor',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Subtracts two single binary bits (A - B), producing Difference (D) and Borrow Out (Bout).',
    booleanExpression: "Diff: D = A ⊕ B,  Borrow: Bout = A' · B",
    booleanDetails: {
      standardForm: "D = A ⊕ B,  Bout = A' · B",
      wordDescription: 'Computes A minus B. Borrow Bout becomes 1 exclusively when subtracting 1 from 0 (A=0, B=1).'
    },
    inputs: [
      { name: 'A', label: 'Minuend A', defaultVal: 0 },
      { name: 'B', label: 'Subtrahend B', defaultVal: 1 }
    ],
    outputs: [
      { name: 'D', label: 'Difference (D)' },
      { name: 'Bout', label: 'Borrow (Bout)' }
    ],
    truthTable: [
      { inputs: [0, 0], outputs: [0, 0], state: '0 - 0 = 0 (Borrow 0)' },
      { inputs: [0, 1], outputs: [1, 1], state: '0 - 1 -> Diff 1, Borrow 1' },
      { inputs: [1, 0], outputs: [1, 0], state: '1 - 0 = 1 (Borrow 0)' },
      { inputs: [1, 1], outputs: [0, 0], state: '1 - 1 = 0 (Borrow 0)' }
    ],
    computeOutput: inputs => ({
      outputs: {
        D: inputs.A !== inputs.B ? 1 : 0,
        Bout: inputs.A === 0 && inputs.B === 1 ? 1 : 0
      }
    }),
    notesRef: 'sec-u3-2',
    videoRef: 72
  },
  {
    id: 'cir-full-subtractor',
    name: 'Full Subtractor (3-Input)',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Subtracts three bits (A - B - Bin), generating Difference (D) and Borrow Out (Bout).',
    booleanExpression: "D = A ⊕ B ⊕ Bin,  Bout = A'·B + Bin·(A ⊕ B)'",
    booleanDetails: {
      standardForm: "D = A ⊕ B ⊕ Bin",
      expandedForm: "Bout = A'·B + A'·Bin + B·Bin",
      wordDescription: 'Multi-bit subtraction stage: computes A - B - Bin with Difference (D) and Borrow Out (Bout).'
    },
    inputs: [
      { name: 'A', label: 'Minuend A', defaultVal: 1 },
      { name: 'B', label: 'Subtrahend B', defaultVal: 0 },
      { name: 'Bin', label: 'Borrow In (Bin)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'D', label: 'Difference (D)' },
      { name: 'Bout', label: 'Borrow Out (Bout)' }
    ],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 0], state: '0 - 0 - 0 = 0, Bout=0' },
      { inputs: [0, 0, 1], outputs: [1, 1], state: '0 - 0 - 1 -> D=1, Bout=1' },
      { inputs: [0, 1, 0], outputs: [1, 1], state: '0 - 1 - 0 -> D=1, Bout=1' },
      { inputs: [0, 1, 1], outputs: [0, 1], state: '0 - 1 - 1 -> D=0, Bout=1' },
      { inputs: [1, 0, 0], outputs: [1, 0], state: '1 - 0 - 0 = 1, Bout=0' },
      { inputs: [1, 0, 1], outputs: [0, 0], state: '1 - 0 - 1 = 0, Bout=0' },
      { inputs: [1, 1, 0], outputs: [0, 0], state: '1 - 1 - 0 = 0, Bout=0' },
      { inputs: [1, 1, 1], outputs: [1, 1], state: '1 - 1 - 1 -> D=1, Bout=1' }
    ],
    computeOutput: inputs => {
      const a = inputs.A || 0;
      const b = inputs.B || 0;
      const bin = inputs.Bin || 0;
      const d = a ^ b ^ bin;
      const bout = (!a && b) || ((!a || b) && bin) ? 1 : 0;
      return { outputs: { D: d, Bout: bout } };
    },
    notesRef: 'sec-u3-2',
    videoRef: 73
  },
  {
    id: 'cir-mux-2to1',
    name: '2:1 Multiplexer (MUX)',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Selects between two input channels (I0, I1) using single Select line S.',
    booleanExpression: "Y = S' · I0 + S · I1",
    booleanDetails: {
      standardForm: "Y = S' · I0 + S · I1",
      wordDescription: 'Basic data selector: when S=0 output Y equals I0; when S=1 output Y equals I1.'
    },
    inputs: [
      { name: 'I0', label: 'Data I0', defaultVal: 1 },
      { name: 'I1', label: 'Data I1', defaultVal: 0 },
      { name: 'S', label: 'Select (S)', defaultVal: 0 }
    ],
    outputs: [{ name: 'Y', label: 'Output Y' }],
    truthTableInputs: ['S', 'I0', 'I1'],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0], state: 'S=0 -> Routes I0 (0)' },
      { inputs: [0, 1, 0], outputs: [1], state: 'S=0 -> Routes I0 (1)' },
      { inputs: [1, 0, 0], outputs: [0], state: 'S=1 -> Routes I1 (0)' },
      { inputs: [1, 0, 1], outputs: [1], state: 'S=1 -> Routes I1 (1)' }
    ],
    computeOutput: inputs => ({
      outputs: { Y: inputs.S ? (inputs.I1 || 0) : (inputs.I0 || 0) }
    }),
    notesRef: 'sec-u3-3',
    videoRef: 82
  },
  {
    id: 'cir-mux-4to1',
    name: '4:1 Multiplexer (MUX)',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Routes one of four input data lines (I0-I3) to output Y based on select lines S1, S0.',
    booleanExpression: "Y = S1'·S0'·I0 + S1'·S0·I1 + S1·S0'·I2 + S1·S0·I3",
    booleanDetails: {
      standardForm: "Y = S1' · S0' · I0 + S1' · S0 · I1 + S1 · S0' · I2 + S1 · S0 · I3",
      wordDescription: 'Data Selector: Transmits data from the selected channel (I0 when S1S0=00, I1 when 01, I2 when 10, I3 when 11) to output Y.'
    },
    inputs: [
      { name: 'I0', label: 'Data I0', defaultVal: 1 },
      { name: 'I1', label: 'Data I1', defaultVal: 0 },
      { name: 'I2', label: 'Data I2', defaultVal: 1 },
      { name: 'I3', label: 'Data I3', defaultVal: 0 },
      { name: 'S1', label: 'Select S1', defaultVal: 0 },
      { name: 'S0', label: 'Select S0', defaultVal: 0 }
    ],
    outputs: [{ name: 'Y', label: 'Output Y' }],
    truthTableInputs: ['S1', 'S0'],
    truthTable: [
      { inputs: [0, 0], outputs: [1], state: 'Select I0 (Y = I0)' },
      { inputs: [0, 1], outputs: [0], state: 'Select I1 (Y = I1)' },
      { inputs: [1, 0], outputs: [1], state: 'Select I2 (Y = I2)' },
      { inputs: [1, 1], outputs: [0], state: 'Select I3 (Y = I3)' }
    ],
    computeOutput: inputs => {
      const sel = (inputs.S1 << 1) | inputs.S0;
      let outVal = 0;
      if (sel === 0) outVal = inputs.I0;
      else if (sel === 1) outVal = inputs.I1;
      else if (sel === 2) outVal = inputs.I2;
      else outVal = inputs.I3;

      return { outputs: { Y: outVal } };
    },
    notesRef: 'sec-u3-3',
    videoRef: 82
  },
  {
    id: 'cir-demux-1to4',
    name: '1-to-4 Demultiplexer (DEMUX)',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Data distributor routing single input line Din to 1 of 4 outputs (Y0..Y3) via Select S1, S0.',
    booleanExpression: "Y0 = S1'·S0'·Din,  Y1 = S1'·S0·Din,  Y2 = S1·S0'·Din,  Y3 = S1·S0·Din",
    booleanDetails: {
      standardForm: 'Yi = mi(S1,S0) · Din',
      wordDescription: 'Opposite of MUX: directs incoming Din to exactly one output line chosen by select lines (S1, S0), holding other outputs at 0.'
    },
    inputs: [
      { name: 'Din', label: 'Data In (Din)', defaultVal: 1 },
      { name: 'S1', label: 'Select S1', defaultVal: 0 },
      { name: 'S0', label: 'Select S0', defaultVal: 1 }
    ],
    outputs: [
      { name: 'Y0', label: 'Channel Y0' },
      { name: 'Y1', label: 'Channel Y1' },
      { name: 'Y2', label: 'Channel Y2' },
      { name: 'Y3', label: 'Channel Y3' }
    ],
    truthTableInputs: ['Din', 'S1', 'S0'],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 0, 0, 0], state: 'Din=0 -> All outputs 0' },
      { inputs: [1, 0, 0], outputs: [1, 0, 0, 0], state: 'Route Din to Y0' },
      { inputs: [1, 0, 1], outputs: [0, 1, 0, 0], state: 'Route Din to Y1' },
      { inputs: [1, 1, 0], outputs: [0, 0, 1, 0], state: 'Route Din to Y2' },
      { inputs: [1, 1, 1], outputs: [0, 0, 0, 1], state: 'Route Din to Y3' }
    ],
    computeOutput: inputs => {
      if (!inputs.Din) return { outputs: { Y0: 0, Y1: 0, Y2: 0, Y3: 0 } };
      const sel = (inputs.S1 << 1) | inputs.S0;
      return {
        outputs: {
          Y0: sel === 0 ? 1 : 0,
          Y1: sel === 1 ? 1 : 0,
          Y2: sel === 2 ? 1 : 0,
          Y3: sel === 3 ? 1 : 0
        }
      };
    },
    notesRef: 'sec-u3-3',
    videoRef: 89
  },
  {
    id: 'cir-decoder-2to4',
    name: '2-to-4 Line Decoder',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Decodes a 2-bit binary address into 1 of 4 active-high output lines with active-high Enable.',
    booleanExpression: "Y0 = E·A1'·A0',  Y1 = E·A1'·A0,  Y2 = E·A1·A0',  Y3 = E·A1·A0",
    booleanDetails: {
      standardForm: 'Yi = E · mi  (where mi is binary minterm i)',
      expandedForm: "Y0 = E·A1'·A0',  Y1 = E·A1'·A0,  Y2 = E·A1·A0',  Y3 = E·A1·A0",
      wordDescription: 'When Enable E = 1, exactly one output corresponding to binary input address (A1, A0) goes HIGH (1).'
    },
    inputs: [
      { name: 'E', label: 'Enable (E)', defaultVal: 1 },
      { name: 'A1', label: 'Address A1', defaultVal: 0 },
      { name: 'A0', label: 'Address A0', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Y0', label: 'Y0 (m0)' },
      { name: 'Y1', label: 'Y1 (m1)' },
      { name: 'Y2', label: 'Y2 (m2)' },
      { name: 'Y3', label: 'Y3 (m3)' }
    ],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 0, 0, 0], state: 'Disabled (E=0)' },
      { inputs: [1, 0, 0], outputs: [1, 0, 0, 0], state: 'Active Y0 (Address 00)' },
      { inputs: [1, 0, 1], outputs: [0, 1, 0, 0], state: 'Active Y1 (Address 01)' },
      { inputs: [1, 1, 0], outputs: [0, 0, 1, 0], state: 'Active Y2 (Address 10)' },
      { inputs: [1, 1, 1], outputs: [0, 0, 0, 1], state: 'Active Y3 (Address 11)' }
    ],
    computeOutput: inputs => {
      if (!inputs.E) return { outputs: { Y0: 0, Y1: 0, Y2: 0, Y3: 0 } };
      const sel = (inputs.A1 << 1) | inputs.A0;
      return {
        outputs: {
          Y0: sel === 0 ? 1 : 0,
          Y1: sel === 1 ? 1 : 0,
          Y2: sel === 2 ? 1 : 0,
          Y3: sel === 3 ? 1 : 0
        }
      };
    },
    notesRef: 'sec-u3-4',
    videoRef: 81
  },
  {
    id: 'cir-decoder-3to8',
    name: '3-to-8 Line Decoder (74LS138 Core)',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Decodes a 3-bit address (A2, A1, A0) into 8 minterm output lines Y0..Y7 when Enable E=1.',
    booleanExpression: 'Yi = E · mi(A2, A1, A0)  for i = 0..7',
    booleanDetails: {
      standardForm: 'Yi = E · mi(A2, A1, A0)',
      wordDescription: 'Core building block for memory address decoding and implementing arbitrary 3-variable Boolean sum-of-minterms functions.'
    },
    inputs: [
      { name: 'E', label: 'Enable (E)', defaultVal: 1 },
      { name: 'A2', label: 'Address A2 (MSB)', defaultVal: 0 },
      { name: 'A1', label: 'Address A1', defaultVal: 1 },
      { name: 'A0', label: 'Address A0 (LSB)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'Y0', label: 'Y0 (m0)' },
      { name: 'Y1', label: 'Y1 (m1)' },
      { name: 'Y2', label: 'Y2 (m2)' },
      { name: 'Y3', label: 'Y3 (m3)' },
      { name: 'Y4', label: 'Y4 (m4)' },
      { name: 'Y5', label: 'Y5 (m5)' },
      { name: 'Y6', label: 'Y6 (m6)' },
      { name: 'Y7', label: 'Y7 (m7)' }
    ],
    truthTable: [
      { inputs: [1, 0, 0, 0], outputs: [1, 0, 0, 0, 0, 0, 0, 0], state: 'Active Y0 (000)' },
      { inputs: [1, 0, 0, 1], outputs: [0, 1, 0, 0, 0, 0, 0, 0], state: 'Active Y1 (001)' },
      { inputs: [1, 0, 1, 0], outputs: [0, 0, 1, 0, 0, 0, 0, 0], state: 'Active Y2 (010)' },
      { inputs: [1, 0, 1, 1], outputs: [0, 0, 0, 1, 0, 0, 0, 0], state: 'Active Y3 (011)' },
      { inputs: [1, 1, 0, 0], outputs: [0, 0, 0, 0, 1, 0, 0, 0], state: 'Active Y4 (100)' },
      { inputs: [1, 1, 0, 1], outputs: [0, 0, 0, 0, 0, 1, 0, 0], state: 'Active Y5 (101)' },
      { inputs: [1, 1, 1, 0], outputs: [0, 0, 0, 0, 0, 0, 1, 0], state: 'Active Y6 (110)' },
      { inputs: [1, 1, 1, 1], outputs: [0, 0, 0, 0, 0, 0, 0, 1], state: 'Active Y7 (111)' }
    ],
    computeOutput: inputs => {
      if (!inputs.E) {
        return { outputs: { Y0: 0, Y1: 0, Y2: 0, Y3: 0, Y4: 0, Y5: 0, Y6: 0, Y7: 0 } };
      }
      const idx = (inputs.A2 << 2) | (inputs.A1 << 1) | inputs.A0;
      const out: Record<string, number> = {};
      for (let i = 0; i < 8; i++) out[`Y${i}`] = i === idx ? 1 : 0;
      return { outputs: out };
    },
    notesRef: 'sec-u3-4',
    videoRef: 81
  },
  {
    id: 'cir-priority-encoder',
    name: '4-to-2 Priority Encoder',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Encodes the index of the highest active input line (D3 > D2 > D1 > D0) with Valid bit (V).',
    booleanExpression: "Y1 = D3 + D2,  Y0 = D3 + D2' · D1,  V = D3 + D2 + D1 + D0",
    booleanDetails: {
      standardForm: "Y1 = D3 + D2,  Y0 = D3 + D2' · D1,  Valid V = D3 + D2 + D1 + D0",
      wordDescription: 'Outputs 2-bit binary code of the highest priority active line. Valid line V indicates if any input is active.'
    },
    inputs: [
      { name: 'D3', label: 'Input D3 (Highest)', defaultVal: 0 },
      { name: 'D2', label: 'Input D2', defaultVal: 0 },
      { name: 'D1', label: 'Input D1', defaultVal: 0 },
      { name: 'D0', label: 'Input D0', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Y1', label: 'Output Y1' },
      { name: 'Y0', label: 'Output Y0' },
      { name: 'V', label: 'Valid (V)' }
    ],
    truthTable: [
      { inputs: [0, 0, 0, 0], outputs: [0, 0, 0], state: 'No active inputs (V=0)' },
      { inputs: [0, 0, 0, 1], outputs: [0, 0, 1], state: 'D0 active -> Code 00' },
      { inputs: [0, 0, 1, 0], outputs: [0, 1, 1], state: 'D1 active -> Code 01' },
      { inputs: [0, 1, 0, 0], outputs: [1, 0, 1], state: 'D2 active -> Code 10' },
      { inputs: [1, 0, 0, 0], outputs: [1, 1, 1], state: 'D3 active -> Code 11' }
    ],
    computeOutput: inputs => {
      if (inputs.D3) return { outputs: { Y1: 1, Y0: 1, V: 1 } };
      if (inputs.D2) return { outputs: { Y1: 1, Y0: 0, V: 1 } };
      if (inputs.D1) return { outputs: { Y1: 0, Y0: 1, V: 1 } };
      if (inputs.D0) return { outputs: { Y1: 0, Y0: 0, V: 1 } };
      return { outputs: { Y1: 0, Y0: 0, V: 0 } };
    },
    notesRef: 'sec-u3-5',
    videoRef: 92
  },
  {
    id: 'cir-comparator-2bit',
    name: '2-Bit Magnitude Comparator',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Compares two 2-bit numbers A(A1,A0) and B(B1,B0) to assert A > B, A = B, or A < B.',
    booleanExpression: 'A=B: (A1⊙B1)·(A0⊙B0),  A>B: A1·B1\' + (A1⊙B1)·A0·B0\'',
    booleanDetails: {
      standardForm: 'EQ = X1 · X0,  GT = A1B1\' + X1·A0B0\',  LT = A1\'B1 + X1·A0\'B0',
      wordDescription: 'Evaluates MSB first (A1 vs B1). If MSBs match, resolves comparison using LSBs (A0 vs B0).'
    },
    inputs: [
      { name: 'A1', label: 'Number A MSB (A1)', defaultVal: 1 },
      { name: 'A0', label: 'Number A LSB (A0)', defaultVal: 0 },
      { name: 'B1', label: 'Number B MSB (B1)', defaultVal: 0 },
      { name: 'B0', label: 'Number B LSB (B0)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'GT', label: 'A > B' },
      { name: 'EQ', label: 'A = B' },
      { name: 'LT', label: 'A < B' }
    ],
    truthTable: [
      { inputs: [0, 0, 0, 0], outputs: [0, 1, 0], state: 'A(00) = B(00)' },
      { inputs: [0, 1, 1, 0], outputs: [0, 0, 1], state: 'A(01) < B(10)' },
      { inputs: [1, 0, 0, 1], outputs: [1, 0, 0], state: 'A(10) > B(01)' },
      { inputs: [1, 1, 1, 1], outputs: [0, 1, 0], state: 'A(11) = B(11)' }
    ],
    computeOutput: inputs => {
      const a = (inputs.A1 << 1) | inputs.A0;
      const b = (inputs.B1 << 1) | inputs.B0;
      return {
        outputs: {
          GT: a > b ? 1 : 0,
          EQ: a === b ? 1 : 0,
          LT: a < b ? 1 : 0
        }
      };
    },
    notesRef: 'sec-u3-2',
    videoRef: 78
  },
  {
    id: 'cir-bin-to-gray',
    name: '3-Bit Binary to Gray Converter',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Converts 3-bit Binary code (B2,B1,B0) into unit-distance Gray code (G2,G1,G0).',
    booleanExpression: 'G2 = B2,  G1 = B2 ⊕ B1,  G0 = B1 ⊕ B0',
    booleanDetails: {
      standardForm: 'G2 = B2,  G1 = B2 ⊕ B1,  G0 = B1 ⊕ B0',
      wordDescription: 'Gray code changes only 1 bit between adjacent numbers, preventing race glitches in rotary encoders and counters.'
    },
    inputs: [
      { name: 'B2', label: 'Binary B2 (MSB)', defaultVal: 1 },
      { name: 'B1', label: 'Binary B1', defaultVal: 0 },
      { name: 'B0', label: 'Binary B0 (LSB)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'G2', label: 'Gray G2' },
      { name: 'G1', label: 'Gray G1' },
      { name: 'G0', label: 'Gray G0' }
    ],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 0, 0], state: 'Binary 0 -> Gray 000' },
      { inputs: [0, 0, 1], outputs: [0, 0, 1], state: 'Binary 1 -> Gray 001' },
      { inputs: [0, 1, 0], outputs: [0, 1, 1], state: 'Binary 2 -> Gray 011' },
      { inputs: [0, 1, 1], outputs: [0, 1, 0], state: 'Binary 3 -> Gray 010' },
      { inputs: [1, 0, 0], outputs: [1, 1, 0], state: 'Binary 4 -> Gray 110' },
      { inputs: [1, 0, 1], outputs: [1, 1, 1], state: 'Binary 5 -> Gray 111' },
      { inputs: [1, 1, 0], outputs: [1, 0, 1], state: 'Binary 6 -> Gray 101' },
      { inputs: [1, 1, 1], outputs: [1, 0, 0], state: 'Binary 7 -> Gray 100' }
    ],
    computeOutput: inputs => ({
      outputs: {
        G2: inputs.B2 ? 1 : 0,
        G1: inputs.B2 !== inputs.B1 ? 1 : 0,
        G0: inputs.B1 !== inputs.B0 ? 1 : 0
      }
    }),
    notesRef: 'sec-u1-6',
    videoRef: 75
  },
  {
    id: 'cir-gray-to-bin',
    name: '3-Bit Gray to Binary Converter',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Decodes 3-bit unit-distance Gray code (G2,G1,G0) back to standard Binary (B2,B1,B0).',
    booleanExpression: 'B2 = G2,  B1 = G2 ⊕ G1,  B0 = G2 ⊕ G1 ⊕ G0',
    booleanDetails: {
      standardForm: 'B2 = G2,  B1 = B2 ⊕ G1,  B0 = B1 ⊕ G0',
      wordDescription: 'Cascades XOR gates from MSB to LSB to reconstruct weighted binary value from Gray code.'
    },
    inputs: [
      { name: 'G2', label: 'Gray G2 (MSB)', defaultVal: 1 },
      { name: 'G1', label: 'Gray G1', defaultVal: 1 },
      { name: 'G0', label: 'Gray G0 (LSB)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'B2', label: 'Binary B2' },
      { name: 'B1', label: 'Binary B1' },
      { name: 'B0', label: 'Binary B0' }
    ],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 0, 0], state: 'Gray 000 -> Binary 0' },
      { inputs: [0, 1, 1], outputs: [0, 1, 0], state: 'Gray 011 -> Binary 2' },
      { inputs: [1, 1, 0], outputs: [1, 0, 0], state: 'Gray 110 -> Binary 4' },
      { inputs: [1, 1, 1], outputs: [1, 0, 1], state: 'Gray 111 -> Binary 5' }
    ],
    computeOutput: inputs => {
      const b2 = inputs.G2 ? 1 : 0;
      const b1 = b2 ^ (inputs.G1 ? 1 : 0);
      const b0 = b1 ^ (inputs.G0 ? 1 : 0);
      return { outputs: { B2: b2, B1: b1, B0: b0 } };
    },
    notesRef: 'sec-u1-6',
    videoRef: 76
  },
  {
    id: 'cir-parity-gen',
    name: '3-Bit Even & Odd Parity Generator',
    category: 'Combinational',
    unitId: 'unit-3',
    description: 'Generates Even (Peven) and Odd (Podd) parity check bits for single-bit error detection.',
    booleanExpression: "Peven = A ⊕ B ⊕ C,  Podd = (A ⊕ B ⊕ C)'",
    booleanDetails: {
      standardForm: "Peven = A ⊕ B ⊕ C,  Podd = (A ⊕ B ⊕ C)'",
      wordDescription: 'Peven becomes 1 when input bits contain an odd number of 1s so total 4-bit word has even 1s.'
    },
    inputs: [
      { name: 'A', label: 'Data Bit A', defaultVal: 1 },
      { name: 'B', label: 'Data Bit B', defaultVal: 0 },
      { name: 'C', label: 'Data Bit C', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Peven', label: 'Even Parity Bit' },
      { name: 'Podd', label: 'Odd Parity Bit' }
    ],
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 1], state: '0 ones (Even)' },
      { inputs: [0, 0, 1], outputs: [1, 0], state: '1 one (Odd -> Peven=1)' },
      { inputs: [0, 1, 1], outputs: [0, 1], state: '2 ones (Even -> Podd=1)' },
      { inputs: [1, 1, 1], outputs: [1, 0], state: '3 ones (Odd -> Peven=1)' }
    ],
    computeOutput: inputs => {
      const ones = (inputs.A || 0) ^ (inputs.B || 0) ^ (inputs.C || 0);
      return {
        outputs: {
          Peven: ones,
          Podd: ones ? 0 : 1
        }
      };
    },
    notesRef: 'sec-u1-6',
    videoRef: 74
  },

  // =========================================================================
  // 4. COUNTERS & SHIFT REGISTERS (UNIT 4)
  // =========================================================================
  {
    id: 'cir-siso-shift',
    name: '4-Bit SISO / SIPO Shift Register',
    category: 'Counters & Registers',
    unitId: 'unit-4',
    description: '4-stage D Flip-Flop shift register shifting serial data bit Din from MSB Q3 to LSB Q0 per clock.',
    booleanExpression: 'Q3(n+1)=Din,  Q2(n+1)=Q3,  Q1(n+1)=Q2,  Q0(n+1)=Q1',
    booleanDetails: {
      standardForm: 'Right-Shift: [Din -> Q3 -> Q2 -> Q1 -> Q0]',
      wordDescription: 'Every clock pulse captures serial Din into Q3 and shifts all bits one stage right.'
    },
    hasClock: true,
    inputs: [
      { name: 'Din', label: 'Serial Data In', defaultVal: 1 },
      { name: 'RST', label: 'Clear All (RST)', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Q3', label: 'Stage Q3' },
      { name: 'Q2', label: 'Stage Q2' },
      { name: 'Q1', label: 'Stage Q1' },
      { name: 'Q0', label: 'Serial Out (Q0)' }
    ],
    initialState: { reg: [0, 0, 0, 0] },
    truthTable: [
      { inputs: [1, 0], outputs: [1, 0, 0, 0], state: 'Clock 1 with Din=1 -> 1000' },
      { inputs: [0, 0], outputs: [0, 1, 0, 0], state: 'Clock 2 with Din=0 -> 0100' },
      { inputs: [1, 0], outputs: [1, 0, 1, 0], state: 'Clock 3 with Din=1 -> 1010' },
      { inputs: [0, 1], outputs: [0, 0, 0, 0], state: 'RST=1 -> Cleared 0000' }
    ],
    computeOutput: (inputs, state = { reg: [0, 0, 0, 0] }) => {
      if (inputs.RST) {
        return {
          outputs: { Q3: 0, Q2: 0, Q1: 0, Q0: 0 },
          nextState: { reg: [0, 0, 0, 0] }
        };
      }
      const r = state.reg || [0, 0, 0, 0];
      const nextReg = [inputs.Din ? 1 : 0, r[0], r[1], r[2]];
      return {
        outputs: { Q3: nextReg[0], Q2: nextReg[1], Q1: nextReg[2], Q0: nextReg[3] },
        nextState: { reg: nextReg }
      };
    },
    notesRef: 'sec-u4-4',
    videoRef: 120
  },
  {
    id: 'cir-ripple-counter',
    name: '4-Bit Asynchronous Ripple Counter',
    category: 'Counters & Registers',
    unitId: 'unit-4',
    description: 'Cascade of 4 toggle flip-flops counting in binary from 0000 (0) to 1111 (15) with asynchronous reset.',
    booleanExpression: 'Count = Q3·2³ + Q2·2² + Q1·2¹ + Q0·2⁰  (Modulo-16)',
    booleanDetails: {
      standardForm: "Q0(next) = Q0',  Qi(next) clocked by Qi-1",
      wordDescription: '4-stage binary counter cascading clock pulses through flip-flops, sequentially counting from 0000 to 1111.'
    },
    hasClock: true,
    inputs: [{ name: 'RST', label: 'Reset (Active High)', defaultVal: 0 }],
    outputs: [
      { name: 'Q3', label: 'Q3 (MSB)' },
      { name: 'Q2', label: 'Q2' },
      { name: 'Q1', label: 'Q1' },
      { name: 'Q0', label: 'Q0 (LSB)' }
    ],
    initialState: { count: 0 },
    truthTable: [
      { inputs: [0], outputs: [0, 0, 0, 0], state: 'State 0 (0000)' },
      { inputs: [0], outputs: [0, 0, 0, 1], state: 'State 1 (0001)' },
      { inputs: [0], outputs: [0, 0, 1, 0], state: 'State 2 (0010)' },
      { inputs: [0], outputs: [1, 1, 1, 1], state: 'State 15 (1111)' }
    ],
    computeOutput: (inputs, state = { count: 0 }) => {
      if (inputs.RST) {
        return {
          outputs: { Q3: 0, Q2: 0, Q1: 0, Q0: 0 },
          nextState: { count: 0 }
        };
      }
      const nextCount = (state.count + 1) % 16;
      return {
        outputs: {
          Q3: (nextCount >> 3) & 1,
          Q2: (nextCount >> 2) & 1,
          Q1: (nextCount >> 1) & 1,
          Q0: nextCount & 1
        },
        nextState: { count: nextCount }
      };
    },
    notesRef: 'sec-u4-5',
    videoRef: 128
  },
  {
    id: 'cir-sync-updown-counter',
    name: '3-Bit Synchronous Up/Down Counter',
    category: 'Counters & Registers',
    unitId: 'unit-4',
    description: 'Simultaneously clocked 3-bit counter counting UP (0→7) when DIR=1 or DOWN (7→0) when DIR=0.',
    booleanExpression: 'MOD-8 Synchronous Up (DIR=1) / Down (DIR=0)',
    booleanDetails: {
      standardForm: 'Common CLK drives all flip-flops simultaneously (Zero ripple delay)',
      wordDescription: 'Counts 000→111 when DIR=1 or 111→000 when DIR=0 without propagation ripple delay.'
    },
    hasClock: true,
    inputs: [
      { name: 'DIR', label: 'Direction (1=Up, 0=Down)', defaultVal: 1 },
      { name: 'RST', label: 'Reset to 000', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Q2', label: 'MSB Q2' },
      { name: 'Q1', label: 'Bit Q1' },
      { name: 'Q0', label: 'LSB Q0' }
    ],
    initialState: { count: 0 },
    truthTable: [
      { inputs: [1, 0], outputs: [0, 0, 1], state: 'DIR=1: Increment (+1 mod 8)' },
      { inputs: [0, 0], outputs: [1, 1, 1], state: 'DIR=0: Decrement (-1 mod 8)' },
      { inputs: [1, 1], outputs: [0, 0, 0], state: 'RST=1: Reset Count = 000' }
    ],
    computeOutput: (inputs, state = { count: 0 }) => {
      if (inputs.RST) {
        return { outputs: { Q2: 0, Q1: 0, Q0: 0 }, nextState: { count: 0 } };
      }
      const nextCount = inputs.DIR ? (state.count + 1) % 8 : (state.count + 7) % 8;
      return {
        outputs: {
          Q2: (nextCount >> 2) & 1,
          Q1: (nextCount >> 1) & 1,
          Q0: nextCount & 1
        },
        nextState: { count: nextCount }
      };
    },
    notesRef: 'sec-u4-5',
    videoRef: 132
  },
  {
    id: 'cir-decade-counter',
    name: 'MOD-10 Decade (BCD) Counter',
    category: 'Counters & Registers',
    unitId: 'unit-4',
    description: 'Counts BCD states 0000 (0) through 1001 (9) and automatically resets at state 10 (1010).',
    booleanExpression: 'Reset Feedback = Q3 · Q1  (Clears at Count = 10)',
    booleanDetails: {
      standardForm: 'Modulo-10: States 0..9 -> Feedback Clear when Q3=1 and Q1=1',
      wordDescription: 'Core circuit in digital clocks and frequency dividers; divides input clock frequency by 10.'
    },
    hasClock: true,
    inputs: [{ name: 'RST', label: 'Manual Reset', defaultVal: 0 }],
    outputs: [
      { name: 'Q3', label: 'BCD 8 (Q3)' },
      { name: 'Q2', label: 'BCD 4 (Q2)' },
      { name: 'Q1', label: 'BCD 2 (Q1)' },
      { name: 'Q0', label: 'BCD 1 (Q0)' }
    ],
    initialState: { count: 0 },
    truthTable: [
      { inputs: [0], outputs: [0, 0, 0, 0], state: 'BCD 0 (0000)' },
      { inputs: [0], outputs: [0, 1, 0, 1], state: 'BCD 5 (0101)' },
      { inputs: [0], outputs: [1, 0, 0, 1], state: 'BCD 9 (1001) -> Wraps to 0 next' },
      { inputs: [1], outputs: [0, 0, 0, 0], state: 'Manual Reset' }
    ],
    computeOutput: (inputs, state = { count: 0 }) => {
      if (inputs.RST) {
        return { outputs: { Q3: 0, Q2: 0, Q1: 0, Q0: 0 }, nextState: { count: 0 } };
      }
      const nextCount = (state.count + 1) % 10;
      return {
        outputs: {
          Q3: (nextCount >> 3) & 1,
          Q2: (nextCount >> 2) & 1,
          Q1: (nextCount >> 1) & 1,
          Q0: nextCount & 1
        },
        nextState: { count: nextCount }
      };
    },
    notesRef: 'sec-u4-5',
    videoRef: 130
  },
  {
    id: 'cir-ring-counter',
    name: '4-Bit Ring Counter',
    category: 'Counters & Registers',
    unitId: 'unit-4',
    description: 'Circulates a single High bit through four cascaded flip-flops: 1000 -> 0100 -> 0010 -> 0001.',
    booleanExpression: 'Pattern: Q3 → Q2 → Q1 → Q0 → Q3  (States: 1000, 0100, 0010, 0001)',
    booleanDetails: {
      standardForm: 'Q0(next)=Q3,  Q1(next)=Q0,  Q2(next)=Q1,  Q3(next)=Q2',
      wordDescription: 'Shift-register counter where the output of the last flip-flop feeds into the first, cycling a single active bit.'
    },
    hasClock: true,
    inputs: [{ name: 'RST', label: 'Preset to 1000', defaultVal: 0 }],
    outputs: [
      { name: 'Q3', label: 'Stage 3' },
      { name: 'Q2', label: 'Stage 2' },
      { name: 'Q1', label: 'Stage 1' },
      { name: 'Q0', label: 'Stage 0' }
    ],
    initialState: { state: [1, 0, 0, 0] },
    truthTable: [
      { inputs: [0], outputs: [1, 0, 0, 0], state: 'Pulse at Q3' },
      { inputs: [0], outputs: [0, 1, 0, 0], state: 'Pulse at Q2' },
      { inputs: [0], outputs: [0, 0, 1, 0], state: 'Pulse at Q1' },
      { inputs: [0], outputs: [0, 0, 0, 1], state: 'Pulse at Q0' }
    ],
    computeOutput: (inputs, state = { state: [1, 0, 0, 0] }) => {
      if (inputs.RST) {
        return {
          outputs: { Q3: 1, Q2: 0, Q1: 0, Q0: 0 },
          nextState: { state: [1, 0, 0, 0] }
        };
      }
      const s = state.state || [1, 0, 0, 0];
      const nextS = [s[3], s[0], s[1], s[2]];
      return {
        outputs: { Q3: nextS[0], Q2: nextS[1], Q1: nextS[2], Q0: nextS[3] },
        nextState: { state: nextS }
      };
    },
    notesRef: 'sec-u4-6',
    videoRef: 125
  },
  {
    id: 'cir-johnson-counter',
    name: '4-Bit Johnson (Twisted Ring) Counter',
    category: 'Counters & Registers',
    unitId: 'unit-4',
    description: 'Feeds inverted last-stage Q̄0 back to D3 input, yielding 2N = 8 unique states with 4 flip-flops.',
    booleanExpression: "D3 = Q̄0,  D2 = Q3,  D1 = Q2,  D0 = Q1  (MOD-8 Sequence)",
    booleanDetails: {
      standardForm: 'Sequence: 0000 -> 1000 -> 1100 -> 1110 -> 1111 -> 0111 -> 0011 -> 0001',
      wordDescription: 'Doubles the state count of a standard Ring Counter (2n states for n flip-flops) with glitch-free decoding.'
    },
    hasClock: true,
    inputs: [{ name: 'RST', label: 'Clear to 0000', defaultVal: 0 }],
    outputs: [
      { name: 'Q3', label: 'Stage Q3' },
      { name: 'Q2', label: 'Stage Q2' },
      { name: 'Q1', label: 'Stage Q1' },
      { name: 'Q0', label: 'Stage Q0' }
    ],
    initialState: { state: [0, 0, 0, 0] },
    truthTable: [
      { inputs: [0], outputs: [1, 0, 0, 0], state: '1000 (Step 1)' },
      { inputs: [0], outputs: [1, 1, 0, 0], state: '1100 (Step 2)' },
      { inputs: [0], outputs: [1, 1, 1, 1], state: '1111 (Step 4)' },
      { inputs: [0], outputs: [0, 0, 0, 1], state: '0001 (Step 7)' }
    ],
    computeOutput: (inputs, state = { state: [0, 0, 0, 0] }) => {
      if (inputs.RST) {
        return {
          outputs: { Q3: 0, Q2: 0, Q1: 0, Q0: 0 },
          nextState: { state: [0, 0, 0, 0] }
        };
      }
      const s = state.state || [0, 0, 0, 0];
      const nextS = [s[3] ? 0 : 1, s[0], s[1], s[2]];
      return {
        outputs: { Q3: nextS[0], Q2: nextS[1], Q1: nextS[2], Q0: nextS[3] },
        nextState: { state: nextS }
      };
    },
    notesRef: 'sec-u4-6',
    videoRef: 126
  },

  // =========================================================================
  // 5. LOGIC FAMILIES & MEMORY DEVICES (UNITS 2 & 5)
  // =========================================================================
  {
    id: 'cir-cmos-inverter',
    name: 'CMOS Inverter (PMOS/NMOS Pair)',
    category: 'Logic Families',
    unitId: 'unit-2',
    description: 'Complementary pair of p-channel pull-up and n-channel pull-down MOSFETs with near-zero static power dissipation.',
    booleanExpression: "Vout = Vin'  (Vin=0V -> Vout=5V,  Vin=5V -> Vout=0V)",
    booleanDetails: {
      standardForm: "Vout = Vin'",
      wordDescription: 'When Vin=0V (LOW), PMOS conducts and NMOS cuts off, pulling Vout to VDD (5V). When Vin=5V (HIGH), NMOS conducts and PMOS cuts off, pulling Vout to GND (0V).'
    },
    inputs: [{ name: 'Vin', label: 'Input Vin (0V / 5V)', defaultVal: 0 }],
    outputs: [
      { name: 'Vout', label: 'Output Vout' },
      { name: 'P_State', label: 'PMOS ON' },
      { name: 'N_State', label: 'NMOS ON' }
    ],
    truthTable: [
      { inputs: [0], outputs: [1, 1, 0], state: 'Vin=0V -> PMOS ON, NMOS OFF -> Vout=5V' },
      { inputs: [1], outputs: [0, 0, 1], state: 'Vin=5V -> PMOS OFF, NMOS ON -> Vout=0V' }
    ],
    computeOutput: inputs => {
      const isHigh = inputs.Vin === 1;
      return {
        outputs: {
          Vout: isHigh ? 0 : 1,
          P_State: isHigh ? 0 : 1,
          N_State: isHigh ? 1 : 0
        }
      };
    },
    notesRef: 'sec-u2-5',
    videoRef: 181
  },
  {
    id: 'cir-cmos-nand',
    name: '2-Input CMOS NAND Gate',
    category: 'Logic Families',
    unitId: 'unit-2',
    description: 'Parallel PMOS pull-up network and series NMOS pull-down network implementing Y = (A · B)\'.',
    booleanExpression: "Y = (A · B)'  [Pull-Up: P1||P2, Pull-Down: N1+N2]",
    booleanDetails: {
      standardForm: "Y = (A · B)' = A' + B'",
      wordDescription: 'Output Y drops LOW (0V) only when BOTH series NMOS transistors N1 and N2 conduct (A=1 and B=1).'
    },
    inputs: [
      { name: 'A', label: 'Gate Input A', defaultVal: 1 },
      { name: 'B', label: 'Gate Input B', defaultVal: 1 }
    ],
    outputs: [
      { name: 'Y', label: 'Output Y' },
      { name: 'PullUp', label: 'PMOS Pull-Up Path' },
      { name: 'PullDown', label: 'NMOS Pull-Down Path' }
    ],
    truthTable: [
      { inputs: [0, 0], outputs: [1, 1, 0], state: 'Both PMOS ON -> Y = VDD (1)' },
      { inputs: [0, 1], outputs: [1, 1, 0], state: 'P1 ON, N1 OFF -> Y = VDD (1)' },
      { inputs: [1, 0], outputs: [1, 1, 0], state: 'P2 ON, N2 OFF -> Y = VDD (1)' },
      { inputs: [1, 1], outputs: [0, 0, 1], state: 'Series NMOS ON -> Y = GND (0)' }
    ],
    computeOutput: inputs => {
      const pullDown = inputs.A && inputs.B ? 1 : 0;
      return {
        outputs: {
          Y: pullDown ? 0 : 1,
          PullUp: pullDown ? 0 : 1,
          PullDown: pullDown
        }
      };
    },
    notesRef: 'sec-u2-5',
    videoRef: 183
  },
  {
    id: 'cir-ttl-nand',
    name: '2-Input TTL NAND (Totem-Pole)',
    category: 'Logic Families',
    unitId: 'unit-2',
    description: 'Standard 7400 TTL gate with multi-emitter BJT input stage, phase splitter, and totem-pole output.',
    booleanExpression: "Y = (A · B)'  (VOH ≈ 3.4V, VOL ≈ 0.2V)",
    booleanDetails: {
      standardForm: "Y = (A · B)'",
      wordDescription: 'When either input is LOW, base current shunts out the multi-emitter transistor, turning ON the upper totem-pole transistor (Y=1).'
    },
    inputs: [
      { name: 'A', label: 'Emitter A', defaultVal: 1 },
      { name: 'B', label: 'Emitter B', defaultVal: 0 }
    ],
    outputs: [
      { name: 'Y', label: 'Totem-Pole Out Y' },
      { name: 'Q3_Active', label: 'Upper Q3 Pull-Up' }
    ],
    truthTable: [
      { inputs: [0, 0], outputs: [1, 1], state: 'Phase splitter OFF -> Y = HIGH' },
      { inputs: [0, 1], outputs: [1, 1], state: 'Emitter A LOW -> Y = HIGH' },
      { inputs: [1, 0], outputs: [1, 1], state: 'Emitter B LOW -> Y = HIGH' },
      { inputs: [1, 1], outputs: [0, 0], state: 'Sink transistor Q4 Saturated -> Y = LOW' }
    ],
    computeOutput: inputs => {
      const outHigh = !(inputs.A && inputs.B) ? 1 : 0;
      return {
        outputs: {
          Y: outHigh,
          Q3_Active: outHigh
        }
      };
    },
    notesRef: 'sec-u2-5',
    videoRef: 182
  },
  {
    id: 'cir-sram-cell',
    name: '1-Bit Binary SRAM Memory Cell',
    category: 'Logic Families',
    unitId: 'unit-5',
    description: 'Static RAM SR-latch storage cell with Word Select (SEL), Read/Write control (WR=1 Write, 0 Read), and Data Bus.',
    booleanExpression: 'WR=1 & SEL=1 -> Store Din;  WR=0 & SEL=1 -> Read Q',
    booleanDetails: {
      standardForm: 'Volatile Bistable Cell (Retains bit while VDD is supplied)',
      wordDescription: 'Set SEL=1 and WR=1 to write Din into the SRAM cell. Set WR=0 to read out the stored bit.'
    },
    inputs: [
      { name: 'SEL', label: 'Word Select (SEL)', defaultVal: 1 },
      { name: 'WR', label: 'Write Enable (1=Wr, 0=Rd)', defaultVal: 1 },
      { name: 'Din', label: 'Data Input (Din)', defaultVal: 1 }
    ],
    outputs: [
      { name: 'Dout', label: 'Data Out (Dout)' },
      { name: 'Stored', label: 'Stored Latch Bit' }
    ],
    initialState: { bit: 0 },
    truthTable: [
      { inputs: [0, 0, 0], outputs: [0, 0], state: 'Deselected (SEL=0) -> Data bus isolated' },
      { inputs: [1, 1, 1], outputs: [1, 1], state: 'Write 1 into SRAM Latch' },
      { inputs: [1, 1, 0], outputs: [0, 0], state: 'Write 0 into SRAM Latch' },
      { inputs: [1, 0, 0], outputs: [1, 1], state: 'Read stored bit to Dout' }
    ],
    computeOutput: (inputs, state = { bit: 0 }) => {
      let stored = state.bit ?? 0;
      if (inputs.SEL === 1 && inputs.WR === 1) {
        stored = inputs.Din ? 1 : 0;
      }
      const dout = inputs.SEL === 1 ? stored : 0;
      return {
        outputs: { Dout: dout, Stored: stored },
        nextState: { bit: stored }
      };
    },
    notesRef: 'sec-u5-1',
    videoRef: 195
  }
];
