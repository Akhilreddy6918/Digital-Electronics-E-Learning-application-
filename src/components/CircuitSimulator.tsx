import React, { useState, useEffect } from 'react';
import { CIRCUITS_DATA } from '../data/deCircuitsData';
import { LogicGateSymbol, SupportedGate } from './LogicGateSymbol';
import { BooleanFunctionDisplay } from './BooleanFunctionDisplay';
import { ChartSheetModal, ChartType } from './ChartSheetModal';
import {
  Search,
  Zap,
  RotateCcw,
  BookOpen,
  Video,
  Info,
  Clock,
  Activity,
  Maximize2,
  Image as ImageIcon,
  Minimize2,
  Cpu,
  Sparkles,
  GitBranch,
  HardDrive
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';

interface CircuitSimulatorProps {
  initialCircuitId?: string;
  onOpenNotes?: (notesRef: string) => void;
  onWatchVideo?: (videoRef: number) => void;
}

const QUICK_GATES: { id: string; label: string; gate: SupportedGate }[] = [
  { id: 'gate-and', label: 'AND', gate: 'AND' },
  { id: 'gate-or', label: 'OR', gate: 'OR' },
  { id: 'gate-not', label: 'NOT', gate: 'NOT' },
  { id: 'gate-buffer', label: 'BUF', gate: 'BUFFER' },
  { id: 'gate-nand', label: 'NAND', gate: 'NAND' },
  { id: 'gate-nor', label: 'NOR', gate: 'NOR' },
  { id: 'gate-xor', label: 'XOR', gate: 'XOR' },
  { id: 'gate-xnor', label: 'XNOR', gate: 'XNOR' }
];

const QUICK_FLIPFLOPS: { id: string; label: string }[] = [
  { id: 'cir-sr-latch', label: 'SR Latch' },
  { id: 'cir-clocked-sr-ff', label: 'Clocked SR FF' },
  { id: 'cir-d-latch', label: 'D Latch' },
  { id: 'cir-jk-ff', label: 'JK FF' },
  { id: 'cir-ms-jk-ff', label: 'Master-Slave JK' },
  { id: 'cir-d-ff', label: 'D FF' },
  { id: 'cir-t-ff', label: 'T FF' }
];

const QUICK_COMBINATIONAL_AND_COUNTERS: { id: string; label: string }[] = [
  { id: 'cir-half-adder', label: 'Half Adder' },
  { id: 'cir-full-adder', label: 'Full Adder' },
  { id: 'cir-half-subtractor', label: 'Half Subtractor' },
  { id: 'cir-mux-4to1', label: '4:1 MUX' },
  { id: 'cir-decoder-3to8', label: '3:8 Decoder' },
  { id: 'cir-comparator-2bit', label: 'Comparator' },
  { id: 'cir-siso-shift', label: 'Shift Register' },
  { id: 'cir-ripple-counter', label: 'Ripple Counter' },
  { id: 'cir-decade-counter', label: 'Decade Counter' },
  { id: 'cir-johnson-counter', label: 'Johnson Counter' },
  { id: 'cir-sram-cell', label: 'SRAM Cell' }
];

function getInitialOutputsForCircuit(
  circuit: (typeof CIRCUITS_DATA)[number]
): Record<string, number> {
  if (circuit.outputs.some(o => o.name === 'Q')) {
    return { Q: circuit.initialState?.Q ?? 0, Qbar: circuit.initialState?.Qbar ?? 1 };
  }
  if (circuit.id === 'cir-ring-counter') {
    return { Q3: 1, Q2: 0, Q1: 0, Q0: 0 };
  }
  const blank: Record<string, number> = {};
  circuit.outputs.forEach(o => {
    blank[o.name] = 0;
  });
  return blank;
}

export const CircuitSimulator: React.FC<CircuitSimulatorProps> = ({
  initialCircuitId,
  onOpenNotes,
  onWatchVideo
}) => {
  const { recordCircuitTested, openAiTutor } = useLearning();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeCircuitId, setActiveCircuitId] = useState<string>(initialCircuitId || CIRCUITS_DATA[0].id);
  const [schematicView, setSchematicView] = useState<'symbol' | 'chart'>('symbol');
  const [isChartModalOpen, setIsChartModalOpen] = useState<boolean>(false);
  const [activeChartSheet, setActiveChartSheet] = useState<ChartType>('flipflops');
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  // Sync activeCircuitId whenever initialCircuitId prop changes
  useEffect(() => {
    if (initialCircuitId) {
      setActiveCircuitId(initialCircuitId);
    }
  }, [initialCircuitId]);

  const activeCircuit = CIRCUITS_DATA.find(c => c.id === activeCircuitId) || CIRCUITS_DATA[0];

  const isFlipFlopCircuit =
    activeCircuit.category === 'Sequential' ||
    activeCircuit.category === 'Counters & Registers' ||
    activeCircuit.id.includes('ff') ||
    activeCircuit.id.includes('latch') ||
    activeCircuit.id.includes('counter');

  useEffect(() => {
    if (isFlipFlopCircuit) {
      setActiveChartSheet('flipflops');
    } else if (activeCircuit.category === 'Gates') {
      setActiveChartSheet('gates');
    }
  }, [activeCircuit.id, activeCircuit.category, isFlipFlopCircuit]);

  // Map active circuit id to SupportedGate
  const getGateType = (circuitId: string): SupportedGate | null => {
    switch (circuitId) {
      case 'gate-and': return 'AND';
      case 'gate-or': return 'OR';
      case 'gate-not': return 'NOT';
      case 'gate-buffer': return 'BUFFER';
      case 'gate-nand': return 'NAND';
      case 'gate-nor': return 'NOR';
      case 'gate-xor': return 'XOR';
      case 'gate-xnor': return 'XNOR';
      default: return null;
    }
  };

  const currentGateType = getGateType(activeCircuit.id);

  // Dynamic input values map
  const [inputs, setInputs] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    activeCircuit.inputs.forEach(inp => {
      init[inp.name] = inp.defaultVal;
    });
    return init;
  });

  // Circuit sequential internal state & latched output state
  const [internalState, setInternalState] = useState<any>(activeCircuit.initialState || {});
  const [latchedOutputs, setLatchedOutputs] = useState<Record<string, number>>(() =>
    getInitialOutputsForCircuit(activeCircuit)
  );
  const [clockTick, setClockTick] = useState<number>(0);
  const [isAutoClock, setIsAutoClock] = useState<boolean>(false);
  const [waveformHistory, setWaveformHistory] = useState<
    { step: number; clk: number; values: Record<string, number> }[]
  >([]);

  // Reset inputs and state when active circuit changes
  useEffect(() => {
    const init: Record<string, number> = {};
    activeCircuit.inputs.forEach(inp => {
      init[inp.name] = inp.defaultVal;
    });
    setInputs(init);
    setInternalState(activeCircuit.initialState || {});
    setLatchedOutputs(getInitialOutputsForCircuit(activeCircuit));
    setClockTick(0);
    setIsAutoClock(false);
    setWaveformHistory([]);
  }, [activeCircuitId]);

  // Compute combinational outputs OR preview next state for clocked sequential circuits
  const evaluation = activeCircuit.computeOutput(inputs, internalState);
  const liveOutputs = activeCircuit.hasClock ? latchedOutputs : evaluation.outputs;
  const predictedNextOutputs = evaluation.outputs;

  // Clock pulse trigger for synchronous flip-flops, shift registers & counters
  const triggerClockPulse = () => {
    const nextEval = activeCircuit.computeOutput(inputs, internalState);
    if (nextEval.nextState) {
      setInternalState(nextEval.nextState);
    }
    setLatchedOutputs(nextEval.outputs);
    setClockTick(prev => prev + 1);
    void recordCircuitTested(activeCircuit.unitId, activeCircuit.id, activeCircuit.name);
  };

  // Auto clock generator
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isAutoClock && activeCircuit.hasClock) {
      interval = setInterval(() => {
        triggerClockPulse();
      }, 850);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoClock, activeCircuit.hasClock, inputs, internalState]);

  // Record waveform samples on clock ticks or input toggles
  useEffect(() => {
    setWaveformHistory(prev => {
      const snap = {
        step: prev.length,
        clk: clockTick % 2,
        values: { ...inputs, ...liveOutputs }
      };
      return [...prev.slice(-15), snap];
    });
  }, [clockTick, inputs]);

  // Filter circuit list by search query and category
  const categories = ['All', 'Gates', 'Sequential', 'Combinational', 'Counters & Registers', 'Logic Families'];

  const filteredCircuits = CIRCUITS_DATA.filter(c => {
    const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const toggleInput = (name: string) => {
    setInputs(prev => {
      const updated = {
        ...prev,
        [name]: prev[name] === 1 ? 0 : 1
      };
      if (!activeCircuit.hasClock) {
        const nextEval = activeCircuit.computeOutput(updated, internalState);
        if (nextEval.nextState) {
          setInternalState(nextEval.nextState);
        }
      }
      return updated;
    });
    void recordCircuitTested(activeCircuit.unitId, activeCircuit.id, activeCircuit.name);
  };

  const resetCircuit = () => {
    const init: Record<string, number> = {};
    activeCircuit.inputs.forEach(inp => {
      init[inp.name] = inp.defaultVal;
    });
    setInputs(init);
    setInternalState(activeCircuit.initialState || {});
    setLatchedOutputs(getInitialOutputsForCircuit(activeCircuit));
    setClockTick(0);
    setIsAutoClock(false);
    setWaveformHistory([]);
  };

  const truthTableInputCols =
    activeCircuit.truthTableInputs || activeCircuit.inputs.map(i => i.name);

  const isFlipFlopBlock =
    activeCircuit.category === 'Sequential' && !currentGateType;

  // Waveform signal trace keys (limit to clean subset for readability)
  const waveformSignalNames = [
    ...(activeCircuit.hasClock ? ['CLK'] : []),
    ...activeCircuit.inputs.slice(0, 4).map(i => i.name),
    ...activeCircuit.outputs.slice(0, 4).map(o => o.name)
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-57px)] lg:min-h-[calc(100vh-102px)] bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Left Panel: Circuit Directory */}
      {!isFocusMode && (
        <aside className="w-full lg:w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 lg:max-h-[calc(100vh-102px)] lg:sticky lg:top-[102px]">
          {/* Search Bar */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/70">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                <Zap className="w-4 h-4 text-blue-600" />
                <span>Circuit Directory</span>
              </div>
              <span className="text-[10px] font-mono font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded tabular-nums">
                {filteredCircuits.length} Circuits
              </span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search Flip-Flop, MUX, Counter, Gate..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="p-2 border-b border-slate-200 flex gap-1 overflow-x-auto bg-white scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Circuit Items List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
            {filteredCircuits.map(cir => {
              const isActive = cir.id === activeCircuitId;
              return (
                <button
                  key={cir.id}
                  onClick={() => setActiveCircuitId(cir.id)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex flex-col gap-1 cursor-pointer border ${
                    isActive
                      ? 'bg-blue-50 border-blue-300 text-slate-900 shadow-2xs'
                      : 'border-transparent hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-mono text-blue-700 font-semibold uppercase">{cir.category}</span>
                    {cir.hasClock && (
                      <span className="text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded font-mono font-semibold">
                        Clocked
                      </span>
                    )}
                  </div>
                  <span className={`font-bold ${isActive ? 'text-blue-900' : 'text-slate-900'}`}>
                    {cir.name}
                  </span>
                  <span className="text-[11px] text-slate-500 line-clamp-1">{cir.description}</span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Main Simulation Stage & Controls Deck */}
      <main className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8 space-y-5 overflow-y-auto min-w-0">
        {/* All-in-One Quick Launch Strip: Logic Gates + Flip-Flops + Combinational & Counters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
          {/* Row 1: Logic Gates + Utility Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1.5 w-32 shrink-0">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Logic Gates:</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_GATES.map(q => {
                  const isSelected = activeCircuitId === q.id;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setActiveCircuitId(q.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-xs border-blue-600'
                          : 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border-slate-200'
                      }`}
                    >
                      {q.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions & Focus Mode */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsChartModalOpen(true)}
                className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-200 transition-colors cursor-pointer"
                title="View Engineering Chart Sheets (Flip-Flops & Logic Gates)"
              >
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">Engineering Charts</span>
              </button>

              <button
                onClick={() => setIsFocusMode(!isFocusMode)}
                className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-200 transition-colors cursor-pointer"
                title={isFocusMode ? 'Show Directory Sidebar' : 'Expand Simulation Canvas'}
              >
                {isFocusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isFocusMode ? 'Normal View' : 'Focus Mode'}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Flip-Flops & Latches */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1.5 w-32 shrink-0">
              <Cpu className="w-3.5 h-3.5" />
              <span>Flip-Flops:</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_FLIPFLOPS.map(ff => {
                const isSelected = activeCircuitId === ff.id;
                return (
                  <button
                    key={ff.id}
                    onClick={() => setActiveCircuitId(ff.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs border-indigo-600'
                        : 'bg-indigo-50/50 text-indigo-800 hover:bg-indigo-100 border-indigo-200'
                    }`}
                  >
                    {ff.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Combinational, Counters, Shift Registers & Memory */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5 w-32 shrink-0">
              <GitBranch className="w-3.5 h-3.5" />
              <span>Digital ICs:</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_COMBINATIONAL_AND_COUNTERS.map(cir => {
                const isSelected = activeCircuitId === cir.id;
                return (
                  <button
                    key={cir.id}
                    onClick={() => setActiveCircuitId(cir.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-xs border-emerald-600'
                        : 'bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border-slate-200'
                    }`}
                  >
                    {cir.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Top Header of Active Circuit */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono mb-1">
              <span className="text-blue-700 uppercase font-bold">{activeCircuit.category}</span>
              <span>·</span>
              <span>{activeCircuit.unitId.toUpperCase()}</span>
              {currentGateType && (
                <>
                  <span>·</span>
                  <span className="bg-blue-50 border border-blue-200 text-blue-700 px-2 py-0.2 rounded text-[10px] font-bold">
                    Standard IEEE / ANSI Symbol
                  </span>
                </>
              )}
              {activeCircuit.hasClock && (
                <>
                  <span>·</span>
                  <span className="bg-amber-50 border border-amber-200 text-amber-800 px-2 py-0.2 rounded text-[10px] font-bold">
                    Synchronous Clocked Circuit
                  </span>
                </>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-sans">
              {activeCircuit.name}
            </h2>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">{activeCircuit.description}</p>
          </div>

          {/* Quick Links to Notes, Video & AI Tutor */}
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              onClick={() =>
                openAiTutor({
                  activeView: 'Circuit Simulator',
                  unitTitle: activeCircuit.unitId.toUpperCase(),
                  circuitName: activeCircuit.name,
                  topic: activeCircuit.booleanExpression,
                  prefillQuestion: `Explain how the ${activeCircuit.name} (${activeCircuit.booleanExpression}) works and walk through its truth table step by step.`
                })
              }
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI About Circuit</span>
            </button>

            {activeCircuit.notesRef && onOpenNotes && (
              <button
                onClick={() => onOpenNotes(activeCircuit.notesRef!)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                <span>Read in Notes</span>
              </button>
            )}

            {activeCircuit.videoRef && onWatchVideo && (
              <button
                onClick={() => onWatchVideo(activeCircuit.videoRef!)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
              >
                <Video className="w-3.5 h-3.5 text-rose-600" />
                <span>Watch Video</span>
              </button>
            )}

            <button
              onClick={resetCircuit}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
              title="Reset All Inputs to Defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Interactive Breadboard Stage */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm relative overflow-hidden">
          {/* Engineering Breadboard Grid Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px] opacity-65 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 min-h-[300px]">
            {/* Left Inputs Column */}
            <div className="w-full md:w-64 flex flex-col gap-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  Digital Inputs
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Click to toggle (0 / 1)</span>
              </div>

              {activeCircuit.inputs.map(inp => {
                const val = inputs[inp.name] ?? inp.defaultVal;
                const isHigh = val === 1;
                return (
                  <div
                    key={inp.name}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 shadow-2xs transition-all ${
                      isHigh ? 'bg-blue-50/80 dark:bg-blue-500/15 border-blue-300 dark:border-blue-500/40' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{inp.label}</span>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Pin {inp.name}</span>
                    </div>

                    <button
                      onClick={() => toggleInput(inp.name)}
                      className={`w-14 h-8 rounded-full transition-colors relative p-1 border cursor-pointer ${
                        isHigh
                          ? 'bg-red-600 border-red-700'
                          : 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                      }`}
                      title={`Toggle ${inp.label} (Current: ${val})`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-transform shadow-xs ${
                          isHigh
                            ? 'translate-x-6 bg-white dark:bg-white text-red-700 dark:text-red-700'
                            : 'translate-x-0 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {val}
                      </div>
                    </button>
                  </div>
                );
              })}

              {/* Clock Pulse Generator (For Sequential Circuits) */}
              {activeCircuit.hasClock && (
                <div className="mt-1 p-3.5 bg-amber-50 border border-amber-300 rounded-xl space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-700" />
                      <span>Clock Pulse (CLK ↑)</span>
                    </span>
                    <span className="font-mono text-xs font-bold text-amber-800 tabular-nums">
                      Cycle #{clockTick}
                    </span>
                  </div>

                  <p className="text-[11px] text-amber-800 leading-snug">
                    Set inputs above, then pulse CLK to latch next state.
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={triggerClockPulse}
                      className="flex-1 py-1.5 px-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
                    >
                      Trigger Pulse
                    </button>
                    <button
                      onClick={() => setIsAutoClock(!isAutoClock)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                        isAutoClock
                          ? 'bg-rose-600 border-rose-600 text-white'
                          : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-100'
                      }`}
                    >
                      {isAutoClock ? 'Stop' : 'Auto'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Center: Authentic IEEE / ANSI Schematic Stage */}
            <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 bg-slate-50 rounded-2xl border border-slate-200 w-full max-w-lg shadow-inner">
              {/* Top View Selector Header */}
              <div className="w-full flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-blue-700 uppercase tracking-widest font-bold">
                    {currentGateType
                      ? `${currentGateType} Gate Symbol`
                      : isFlipFlopBlock
                      ? 'Flip-Flop Block Schematic'
                      : 'Digital IC Logic Core'}
                  </span>
                </div>

                <div className="flex items-center bg-slate-200/80 border border-slate-200 rounded-lg p-0.5 text-xs">
                  <button
                    onClick={() => setSchematicView('symbol')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                      schematicView === 'symbol'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Zap className="w-3 h-3" />
                    <span>Diagram</span>
                  </button>
                  <button
                    onClick={() => setSchematicView('chart')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                      schematicView === 'chart'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <ImageIcon className="w-3 h-3" />
                    <span>Chart Sheet</span>
                  </button>
                </div>
              </div>

              {schematicView === 'symbol' ? (
                <>
                  {currentGateType ? (
                    <div className="w-full flex flex-col items-center justify-center py-2">
                      <LogicGateSymbol
                        gate={currentGateType}
                        inputA={inputs.A ?? 0}
                        inputB={inputs.B ?? 0}
                        output={liveOutputs.Y ?? 0}
                        showLabels={true}
                        className="w-full max-w-[320px] h-auto"
                      />
                    </div>
                  ) : isFlipFlopBlock ? (
                    /* Dedicated Flip-Flop / Latch Block Schematic with Clock & Q/Qbar State */
                    <div className="w-full max-w-[360px] bg-white border-2 border-indigo-600 rounded-2xl p-5 relative shadow-sm">
                      <div className="text-center mb-4">
                        <span className="text-sm font-extrabold font-mono text-slate-900 tracking-wide block">
                          {activeCircuit.name}
                        </span>
                        <span className="text-[10px] font-mono text-indigo-700 uppercase tracking-widest font-bold">
                          Bistable Memory Element · {activeCircuit.hasClock ? 'Clocked' : 'Level-Gated'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                        {/* Left Input Pins + CLK triangle */}
                        <div className="space-y-2 border-r border-slate-200 pr-3">
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Control Pins</span>
                          {activeCircuit.inputs.map(inp => {
                            const val = inputs[inp.name] ?? 0;
                            return (
                              <div key={inp.name} className="flex items-center justify-between">
                                <span className="text-slate-700 font-semibold">{inp.name}:</span>
                                <span
                                  className={`px-2 py-0.5 rounded font-bold tabular-nums ${
                                    val === 1
                                      ? 'bg-red-600 text-white'
                                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                                  }`}
                                >
                                  {val}
                                </span>
                              </div>
                            );
                          })}
                          {activeCircuit.hasClock && (
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                              <span className="text-amber-700 font-bold">▷ CLK:</span>
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold tabular-nums">
                                #{clockTick}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Right Output Pins Q and Qbar */}
                        <div className="space-y-2 pl-3">
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Outputs</span>
                          {activeCircuit.outputs.map(out => {
                            const val = liveOutputs[out.name] ?? 0;
                            const nextVal = predictedNextOutputs[out.name] ?? val;
                            return (
                              <div key={out.name} className="space-y-0.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-700 font-semibold">{out.name}:</span>
                                  <span
                                    className={`px-2 py-0.5 rounded font-bold tabular-nums ${
                                      val === 1
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                                    }`}
                                  >
                                    {val}
                                  </span>
                                </div>
                                {activeCircuit.hasClock && nextVal !== val && (
                                  <div className="text-[10px] text-amber-700 text-right font-semibold">
                                    Next on CLK: {nextVal}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Schematic IC Block for Combinational / Counters / Logic Families / Memory */
                    <div className="w-full max-w-[380px] bg-white border-2 border-blue-600 rounded-2xl p-5 relative shadow-sm">
                      {/* IC Notch at Top */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-3 bg-slate-100 border-b border-x border-blue-600 rounded-b-md" />

                      <div className="text-center mt-2 mb-4">
                        <span className="text-sm font-extrabold font-mono text-slate-900 tracking-wide block">
                          {activeCircuit.name}
                        </span>
                        <span className="text-[10px] font-mono text-blue-700 uppercase tracking-widest font-bold">
                          {activeCircuit.category} IC Core
                        </span>
                      </div>

                      {/* Pins Grid */}
                      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                        {/* Input Pins */}
                        <div className="space-y-1.5 border-r border-slate-200 pr-3">
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Inputs</span>
                          {activeCircuit.inputs.map(inp => {
                            const val = inputs[inp.name] ?? 0;
                            return (
                              <div key={inp.name} className="flex items-center justify-between">
                                <span className="text-slate-700 font-semibold">{inp.name}:</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded font-bold tabular-nums ${
                                    val === 1
                                      ? 'bg-red-600 text-white'
                                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                                  }`}
                                >
                                  {val}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Output Pins */}
                        <div className="space-y-1.5 pl-3">
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">Outputs</span>
                          {activeCircuit.outputs.map(out => {
                            const val = liveOutputs[out.name] ?? 0;
                            return (
                              <div key={out.name} className="flex items-center justify-between">
                                <span className="text-slate-700 font-semibold">{out.name}:</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded font-bold tabular-nums ${
                                    val === 1
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                                  }`}
                                >
                                  {val}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {activeCircuit.category === 'Counters & Registers' && (
                        <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-500 font-semibold">Binary Word:</span>
                          <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 font-bold tabular-nums">
                            {activeCircuit.outputs.map(o => liveOutputs[o.name] ?? 0).join('')}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Transfer Function & Live Status */}
                  <div className="w-full mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                    <BooleanFunctionDisplay
                      expression={activeCircuit.booleanExpression}
                      details={activeCircuit.booleanDetails}
                      circuitName={activeCircuit.name}
                      compact={true}
                    />
                    <span className="text-[11px] text-slate-500 font-mono">
                      Latency: <strong className="text-emerald-700">0 ns (Ideal)</strong>
                    </span>
                  </div>
                </>
              ) : (
                /* Chart Sheet View right in the simulator stage */
                <div className="w-full flex flex-col items-center p-3 bg-white rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-3 bg-slate-100 p-1 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setActiveChartSheet('flipflops')}
                      className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeChartSheet === 'flipflops'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      <span>Flip-Flops Chart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveChartSheet('gates')}
                      className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeChartSheet === 'gates'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Logic Gates Chart</span>
                    </button>
                  </div>

                  <div
                    onClick={() => setIsChartModalOpen(true)}
                    className="w-full flex items-center justify-center overflow-hidden rounded-xl bg-slate-50 border border-slate-200 p-2 cursor-pointer shadow-xs"
                    title="Click to enlarge full high-resolution chart"
                  >
                    <img
                      src={activeChartSheet === 'flipflops' ? '/flip-flops-chart.png' : '/logic-gates-chart.jpg'}
                      alt={activeChartSheet === 'flipflops' ? 'FLIP-FLOP Engineering Chart' : 'Logic Gates Chart Sheet'}
                      className="max-h-52 max-w-full w-auto h-auto object-contain rounded-lg"
                    />
                  </div>
                  <button
                    onClick={() => setIsChartModalOpen(true)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-semibold mt-2.5 flex items-center gap-1 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" /> Click to enlarge &amp; zoom full reference chart
                  </button>
                </div>
              )}
            </div>

            {/* Right Outputs Column */}
            <div className="w-full md:w-64 flex flex-col gap-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Digital Outputs
                </span>
                {activeCircuit.hasClock && (
                  <span className="text-[10px] font-mono text-amber-700 font-semibold">
                    Latched State
                  </span>
                )}
              </div>

              {activeCircuit.outputs.map(out => {
                const val = liveOutputs[out.name] ?? 0;
                const isHigh = val === 1;
                const nextVal = predictedNextOutputs[out.name] ?? val;
                return (
                  <div
                    key={out.name}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      isHigh
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">{out.label}</span>
                      <span className="text-[10px] font-mono text-slate-500">
                        Pin {out.name}
                        {activeCircuit.hasClock && nextVal !== val && (
                          <span className="text-amber-700 ml-1.5 font-semibold">→ {nextVal} next</span>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-full border ${
                          isHigh
                            ? 'bg-emerald-500 border-emerald-600'
                            : 'bg-slate-200 border-slate-300'
                        }`}
                      />
                      <span
                        className={`text-xl font-mono font-bold tabular-nums ${
                          isHigh ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        {val}
                      </span>
                    </div>
                  </div>
                );
              })}

              {activeCircuit.id === 'cir-sram-cell' && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-start gap-2">
                  <HardDrive className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    Stored cell retains bit even when SEL=0 or WR=0.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Timing / Logic Waveform Viewer */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Real-Time Digital Timing Waveform Diagram
              </span>
              <span className="text-[11px] font-mono text-slate-500">
                ({waveformHistory.length} / 16 samples recorded)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setWaveformHistory([])}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer"
            >
              Clear Waveform
            </button>
          </div>

          <div className="overflow-x-auto bg-slate-50 rounded-xl border border-slate-200 p-3 space-y-1.5">
            {waveformSignalNames.map((sigName, sigIdx) => {
              const isOutput = activeCircuit.outputs.some(o => o.name === sigName);
              const isClk = sigName === 'CLK';
              const strokeColor = isClk ? '#d97706' : isOutput ? '#059669' : '#2563eb';
              const stepWidth = 28;
              const width = Math.max(waveformHistory.length * stepWidth, 360);

              let pathD = '';
              waveformHistory.forEach((sample, idx) => {
                const bit = isClk ? sample.clk : (sample.values[sigName] ?? 0);
                const x1 = idx * stepWidth;
                const x2 = (idx + 1) * stepWidth;
                const y = bit === 1 ? 6 : 22;
                if (idx === 0) {
                  pathD += `M ${x1} ${y} L ${x2} ${y}`;
                } else {
                  const prevBit = isClk
                    ? waveformHistory[idx - 1].clk
                    : (waveformHistory[idx - 1].values[sigName] ?? 0);
                  const prevY = prevBit === 1 ? 6 : 22;
                  if (prevY !== y) {
                    pathD += ` L ${x1} ${y}`;
                  }
                  pathD += ` L ${x2} ${y}`;
                }
              });

              return (
                <div key={`${sigName}-${sigIdx}`} className="flex items-center gap-3 min-w-[440px]">
                  <div className="w-16 shrink-0 text-right font-mono text-[11px] font-bold text-slate-700">
                    {sigName}
                  </div>
                  <div className="flex-1 bg-white border border-slate-200 rounded-lg px-2 py-0.5 overflow-hidden">
                    <svg
                      viewBox={`0 0 ${width} 28`}
                      className="w-full h-7"
                      preserveAspectRatio="none"
                    >
                      <line x1="0" y1="22" x2={width} y2="22" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
                      {pathD && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth="2.25"
                          strokeLinejoin="miter"
                        />
                      )}
                    </svg>
                  </div>
                  <div className="w-10 shrink-0 text-center font-mono text-[11px] font-bold tabular-nums text-slate-700">
                    {isClk
                      ? clockTick % 2
                      : (waveformHistory[waveformHistory.length - 1]?.values[sigName] ?? 0)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Output Panels: Truth Table & Theoretical Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Functional Truth Table with Synchronized Row Highlight */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Functional Truth / State Table
              </span>
              <span className="text-[11px] text-blue-700 font-mono font-semibold">
                Highlighted = active match
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-mono">
                    {truthTableInputCols.map(colName => (
                      <th key={colName} className="py-2 px-3">{colName}</th>
                    ))}
                    {activeCircuit.outputs.map(o => (
                      <th key={o.name} className="py-2 px-3 text-blue-700">{o.name}</th>
                    ))}
                    <th className="py-2 px-3 text-slate-500">State / Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {activeCircuit.truthTable.map((row, idx) => {
                    const inputMatch =
                      truthTableInputCols.length === row.inputs.length &&
                      truthTableInputCols.every((colName, iIdx) => inputs[colName] === row.inputs[iIdx]);

                    const outputMatch =
                      activeCircuit.category === 'Counters & Registers' &&
                      activeCircuit.outputs.every((o, oIdx) => liveOutputs[o.name] === row.outputs[oIdx]);

                    const isCurrentRow =
                      activeCircuit.category === 'Counters & Registers' ? outputMatch : inputMatch;

                    return (
                      <tr
                        key={idx}
                        className={`transition-colors ${
                          isCurrentRow
                            ? 'bg-blue-50 ring-1 ring-inset ring-blue-300 text-slate-900 font-bold'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {row.inputs.map((val, vIdx) => (
                          <td key={vIdx} className="py-2.5 px-3 tabular-nums">{val}</td>
                        ))}
                        {row.outputs.map((val, vIdx) => (
                          <td
                            key={vIdx}
                            className={`py-2.5 px-3 font-bold tabular-nums ${
                              val === 1 ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {val}
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-slate-700 text-[11px] font-sans">
                          {row.state || (row.outputs[0] === 1 ? 'Active High (1)' : 'Active Low (0)')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Theory & University Exam Relevance Deck */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 mb-2">
                <Info className="w-4 h-4" />
                <span>Theory &amp; Exam Relevance</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">{activeCircuit.name} Analysis</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeCircuit.description} This circuit is directly covered under <strong>{activeCircuit.unitId.toUpperCase()}</strong> of the university syllabus and frequently examined in JNTUH previous-year question papers.
              </p>

              <div className="mt-4">
                <BooleanFunctionDisplay
                  expression={activeCircuit.booleanExpression}
                  details={activeCircuit.booleanDetails}
                  circuitName={activeCircuit.name}
                />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span className="text-[11px]">Interactive Logic Engine · {CIRCUITS_DATA.length} Built-In Circuits</span>
              <button
                onClick={resetCircuit}
                className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Circuit</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Full Resolution Modal for Engineering Chart Sheets */}
      <ChartSheetModal
        isOpen={isChartModalOpen}
        onClose={() => setIsChartModalOpen(false)}
        initialChart={activeChartSheet}
        onSimulateCircuit={id => setActiveCircuitId(id)}
      />
    </div>
  );
};
