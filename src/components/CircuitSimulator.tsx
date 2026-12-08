import React, { useState, useEffect } from 'react';
import { CircuitDefinition } from '../types/digitalElectronics';
import { CIRCUITS_DATA } from '../data/deCircuitsData';
import { LogicGateSymbol, SupportedGate } from './LogicGateSymbol';
import { BooleanFunctionDisplay } from './BooleanFunctionDisplay';
import { ChartSheetModal, ChartType } from './ChartSheetModal';
import {
  Search,
  Zap,
  Play,
  RotateCcw,
  BookOpen,
  Video,
  Info,
  CheckCircle2,
  Clock,
  Layers,
  Activity,
  Sliders,
  Maximize2,
  X,
  Eye,
  Image as ImageIcon,
  Minimize2,
  Cpu,
  Sparkles
} from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';

interface CircuitSimulatorProps {
  initialCircuitId?: string;
  onOpenNotes?: (notesRef: string) => void;
  onWatchVideo?: (videoRef: number) => void;
}

const QUICK_GATES: { id: string; label: string; gate: SupportedGate }[] = [
  { id: 'gate-and', label: 'AND Gate', gate: 'AND' },
  { id: 'gate-or', label: 'OR Gate', gate: 'OR' },
  { id: 'gate-not', label: 'NOT Gate', gate: 'NOT' },
  { id: 'gate-buffer', label: 'BUFFER', gate: 'BUFFER' },
  { id: 'gate-nand', label: 'NAND Gate', gate: 'NAND' },
  { id: 'gate-nor', label: 'NOR Gate', gate: 'NOR' },
  { id: 'gate-xor', label: 'XOR Gate', gate: 'XOR' },
  { id: 'gate-xnor', label: 'XNOR Gate', gate: 'XNOR' }
];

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
    activeCircuit.id.includes('flipflop') ||
    activeCircuit.id.includes('latch') ||
    activeCircuit.id.includes('counter');

  useEffect(() => {
    if (isFlipFlopCircuit) {
      setActiveChartSheet('flipflops');
    }
  }, [activeCircuit.id, isFlipFlopCircuit]);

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

  // Circuit sequential internal state
  const [internalState, setInternalState] = useState<any>(activeCircuit.initialState || {});
  const [clockTick, setClockTick] = useState<number>(0);
  const [isAutoClock, setIsAutoClock] = useState<boolean>(false);
  const [waveformHistory, setWaveformHistory] = useState<{ time: number; values: Record<string, number> }[]>([]);

  // Reset inputs and state when active circuit changes
  useEffect(() => {
    const init: Record<string, number> = {};
    activeCircuit.inputs.forEach(inp => {
      init[inp.name] = inp.defaultVal;
    });
    setInputs(init);
    setInternalState(activeCircuit.initialState || {});
    setClockTick(0);
    setWaveformHistory([]);
  }, [activeCircuitId]);

  // Compute live outputs
  const evaluation = activeCircuit.computeOutput(inputs, internalState);
  const liveOutputs = evaluation.outputs;

  // Clock pulse trigger
  const triggerClockPulse = () => {
    setClockTick(prev => prev + 1);
    if (evaluation.nextState) {
      setInternalState(evaluation.nextState);
    }
    void recordCircuitTested(activeCircuit.unitId, activeCircuit.id, activeCircuit.name);
  };

  // Auto clock generator
  useEffect(() => {
    let interval: any;
    if (isAutoClock && activeCircuit.hasClock) {
      interval = setInterval(() => {
        triggerClockPulse();
      }, 700);
    }
    return () => clearInterval(interval);
  }, [isAutoClock, activeCircuit.hasClock, inputs, internalState]);

  // Record waveform
  useEffect(() => {
    setWaveformHistory(prev => {
      const snap = { time: clockTick, values: { ...inputs, ...liveOutputs } };
      return [...prev.slice(-15), snap];
    });
  }, [clockTick, inputs]);

  // Filter circuit list by search query and category
  const categories = ['All', 'Gates', 'Combinational', 'Sequential', 'Counters & Registers', 'Logic Families'];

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
    setInputs(prev => ({
      ...prev,
      [name]: prev[name] === 1 ? 0 : 1
    }));
    void recordCircuitTested(activeCircuit.unitId, activeCircuit.id, activeCircuit.name);
  };

  const resetCircuit = () => {
    const init: Record<string, number> = {};
    activeCircuit.inputs.forEach(inp => {
      init[inp.name] = inp.defaultVal;
    });
    setInputs(init);
    setInternalState(activeCircuit.initialState || {});
    setClockTick(0);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-57px)] lg:min-h-[calc(100vh-102px)] bg-[#040B1B] text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Left Panel: Circuit Directory (Can be collapsed in focus mode) */}
      {!isFocusMode && (
        <aside className="w-full lg:w-80 bg-[#071430] border-r border-blue-800/60 flex flex-col shrink-0 lg:max-h-[calc(100vh-102px)] lg:sticky lg:top-[102px]">
          {/* Search Bar */}
          <div className="p-4 border-b border-blue-800/60 bg-[#0B1B3B]/60">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 uppercase tracking-wider">
                <Zap className="w-4 h-4" />
                <span>Circuit Directory</span>
              </div>
              <span className="text-[10px] font-mono text-blue-200 bg-[#061129] border border-blue-800/60 px-2 py-0.5 rounded tabular-nums">
                {filteredCircuits.length} Circuits
              </span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-400" />
              <input
                type="text"
                placeholder="Search circuit (e.g. AND, XOR, Adder)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#061129] border border-blue-800/70 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-blue-300/45 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-inner"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="p-2 border-b border-blue-800/60 flex gap-1 overflow-x-auto bg-[#071430]">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'text-blue-200/80 hover:text-white hover:bg-[#0B1B3B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Circuit Items List */}
          <div className="flex-1 overflow-y-auto divide-y divide-blue-900/50 p-2 space-y-1">
            {filteredCircuits.map(cir => {
              const isActive = cir.id === activeCircuitId;
              return (
                <button
                  key={cir.id}
                  onClick={() => setActiveCircuitId(cir.id)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs transition-colors flex flex-col gap-1 cursor-pointer border ${
                    isActive
                      ? 'bg-blue-600/25 border-sky-400/70 text-white shadow-xs'
                      : 'border-transparent hover:bg-[#0B1B3B] text-blue-100/85'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-blue-300/75">
                    <span className="font-mono text-sky-400 uppercase">{cir.category}</span>
                    {cir.hasClock && <span className="text-amber-300 font-mono">Clocked</span>}
                  </div>
                  <span className={`font-semibold ${isActive ? 'text-white' : 'text-blue-50'}`}>
                    {cir.name}
                  </span>
                  <span className="text-[11px] text-blue-200/70 line-clamp-1">{cir.description}</span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      {/* Main Simulation Stage & Controls Deck */}
      <main className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto min-w-0">
        {/* Quick Gate Selector Bar (One-click access to all 8 standard logic gates) */}
        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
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
                        ? 'bg-blue-600 text-white shadow-xs border-sky-400'
                        : 'bg-[#061129] text-blue-100 hover:bg-blue-900/60 hover:text-white border-blue-800/70'
                    }`}
                  >
                    {q.gate}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions & Focus Mode */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsChartModalOpen(true)}
              className="px-2.5 py-1 bg-[#061129] hover:bg-blue-900/60 text-blue-100 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-blue-800/70 transition-colors cursor-pointer"
              title="View Engineering Chart Sheets (Flip-Flops & Logic Gates)"
            >
              <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Engineering Charts</span>
              <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-bold rounded">
                Gates & Flip-Flops
              </span>
            </button>

            <button
              onClick={() => setIsFocusMode(!isFocusMode)}
              className="px-2.5 py-1 bg-[#061129] hover:bg-blue-900/60 text-blue-100 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-blue-800/70 transition-colors cursor-pointer"
              title={isFocusMode ? 'Show Directory Sidebar' : 'Expand Simulation Canvas'}
            >
              {isFocusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isFocusMode ? 'Normal View' : 'Focus Mode'}</span>
            </button>
          </div>
        </div>

        {/* Top Header of Active Circuit */}
        <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
          <div>
            <div className="flex items-center gap-2 text-xs text-blue-300/75 font-mono mb-1">
              <span className="text-sky-400 uppercase font-semibold">{activeCircuit.category}</span>
              <span>·</span>
              <span>{activeCircuit.unitId.toUpperCase()}</span>
              {currentGateType && (
                <>
                  <span>·</span>
                  <span className="bg-sky-500/15 border border-sky-400/30 text-sky-300 px-2 py-0.2 rounded text-[10px] font-bold">
                    Standard IEEE / ANSI Symbol
                  </span>
                </>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-sans">
              {activeCircuit.name}
            </h2>
            <p className="text-xs text-blue-100/80 mt-1 max-w-xl leading-relaxed">{activeCircuit.description}</p>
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
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask AI About Circuit</span>
            </button>

            {activeCircuit.notesRef && onOpenNotes && (
              <button
                onClick={() => onOpenNotes(activeCircuit.notesRef!)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#061129] hover:bg-blue-900/60 text-blue-100 rounded-lg text-xs font-semibold border border-blue-800/70 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                <span>Read in Notes</span>
              </button>
            )}

            {activeCircuit.videoRef && onWatchVideo && (
              <button
                onClick={() => onWatchVideo(activeCircuit.videoRef!)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#061129] hover:bg-blue-900/60 text-blue-100 rounded-lg text-xs font-semibold border border-blue-800/70 transition-colors cursor-pointer"
              >
                <Video className="w-3.5 h-3.5 text-rose-400" />
                <span>Watch Video</span>
              </button>
            )}

            <button
              onClick={resetCircuit}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#061129] hover:bg-blue-900/60 text-blue-100 hover:text-white rounded-lg text-xs font-semibold border border-blue-800/70 transition-colors cursor-pointer"
              title="Reset All Inputs to Defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Interactive Breadboard Stage */}
        <div className="bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-6 sm:p-8 shadow-xl relative overflow-hidden">
          {/* Background Grid Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#1d4ed8_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 min-h-[300px]">
            {/* Left Inputs Column */}
            <div className="w-full md:w-60 flex flex-col gap-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Digital Inputs
                </span>
                <span className="text-[10px] text-blue-300/75 font-mono">Click to toggle (0 / 1)</span>
              </div>

              {activeCircuit.inputs.map(inp => {
                const val = inputs[inp.name] ?? inp.defaultVal;
                const isHigh = val === 1;
                return (
                  <div
                    key={inp.name}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 shadow-xs transition-all ${
                      isHigh ? 'bg-[#071430] border-sky-400/70' : 'bg-[#061129] border-blue-800/70'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-white block">{inp.label}</span>
                      <span className="text-[10px] font-mono text-blue-300/75">Pin {inp.name}</span>
                    </div>

                    <button
                      onClick={() => toggleInput(inp.name)}
                      className={`w-14 h-8 rounded-full transition-colors relative p-1 border cursor-pointer ${
                        isHigh
                          ? 'bg-red-600 border-red-400'
                          : 'bg-[#0B1B3B] border-blue-800'
                      }`}
                      title={`Toggle ${inp.label} (Current: ${val})`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-transform ${
                          isHigh ? 'translate-x-6 bg-white text-slate-950' : 'translate-x-0 bg-blue-800 text-blue-100'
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
                <div className="mt-2 p-3 bg-amber-500/10 border border-amber-400/35 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Clock Pulse</span>
                    </span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">#{clockTick}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={triggerClockPulse}
                      className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Trigger Pulse
                    </button>
                    <button
                      onClick={() => setIsAutoClock(!isAutoClock)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
                        isAutoClock
                          ? 'bg-rose-600 border-rose-500 text-white'
                          : 'bg-[#061129] border-blue-800/70 text-blue-100 hover:bg-blue-900/60'
                      }`}
                    >
                      {isAutoClock ? 'Stop Clock' : 'Auto Clock'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Center: Authentic IEEE / ANSI Logic Gate Schematic Stage */}
            <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 bg-[#061129] rounded-2xl border border-blue-800/70 w-full max-w-lg shadow-inner">
              {/* Top View Selector Header */}
              <div className="w-full flex items-center justify-between mb-4 pb-2 border-b border-blue-800/60">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-sky-400 uppercase tracking-widest font-bold">
                    {currentGateType ? `${currentGateType} Gate Symbol` : 'Circuit Logic Core'}
                  </span>
                </div>

                <div className="flex items-center bg-[#071430] border border-blue-800/70 rounded-lg p-0.5 text-xs">
                  <button
                    onClick={() => setSchematicView('symbol')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                      schematicView === 'symbol'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-blue-200/80 hover:text-white'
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
                        : 'text-blue-200/80 hover:text-white'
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
                  ) : (
                    /* Schematic IC Block for Combinational / Sequential circuits (Adders, Flip-Flops, MUX) */
                    <div className="w-full max-w-[360px] bg-[#071430] border-2 border-sky-400/70 rounded-2xl p-5 relative">
                      {/* IC Notch at Top */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-3 bg-[#061129] border-b border-x border-sky-400/70 rounded-b-md" />

                      <div className="text-center mt-2 mb-4">
                        <span className="text-sm font-extrabold font-mono text-white tracking-wider block">
                          {activeCircuit.name}
                        </span>
                        <span className="text-[10px] font-mono text-sky-400 uppercase tracking-widest font-bold">
                          {activeCircuit.category} CORE
                        </span>
                      </div>

                      {/* Pins Grid */}
                      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                        {/* Input Pins */}
                        <div className="space-y-2 border-r border-blue-800/60 pr-3">
                          <span className="text-[10px] text-blue-300/75 uppercase tracking-wider block font-bold">Inputs</span>
                          {activeCircuit.inputs.map(inp => {
                            const val = inputs[inp.name] ?? 0;
                            return (
                              <div key={inp.name} className="flex items-center justify-between">
                                <span className="text-blue-100">{inp.name}:</span>
                                <span className={`px-1.5 py-0.5 rounded font-bold tabular-nums ${val === 1 ? 'bg-red-600 text-white' : 'bg-[#061129] text-blue-300/70 border border-blue-800/60'}`}>
                                  {val}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Output Pins */}
                        <div className="space-y-2 pl-3">
                          <span className="text-[10px] text-blue-300/75 uppercase tracking-wider block font-bold">Outputs</span>
                          {activeCircuit.outputs.map(out => {
                            const val = liveOutputs[out.name] ?? 0;
                            return (
                              <div key={out.name} className="flex items-center justify-between">
                                <span className="text-blue-100">{out.name}:</span>
                                <span className={`px-1.5 py-0.5 rounded font-bold tabular-nums ${val === 1 ? 'bg-emerald-600 text-white' : 'bg-[#061129] text-blue-300/70 border border-blue-800/60'}`}>
                                  {val}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Transfer Function & Live Status */}
                  <div className="w-full mt-4 pt-3 border-t border-blue-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                    <BooleanFunctionDisplay
                      expression={activeCircuit.booleanExpression}
                      details={activeCircuit.booleanDetails}
                      circuitName={activeCircuit.name}
                      compact={true}
                    />
                    <span className="text-[11px] text-blue-300/75 font-mono">
                      Gate Latency: <strong className="text-emerald-400">0 ns (Ideal)</strong>
                    </span>
                  </div>
                </>
              ) : (
                /* Chart Sheet View right in the simulator stage with flip-flops and gates selector */
                <div className="w-full flex flex-col items-center p-3 bg-[#071430] rounded-xl border border-blue-800/60">
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-3 bg-[#061129] p-1 rounded-lg border border-blue-800/70">
                    <button
                      type="button"
                      onClick={() => setActiveChartSheet('flipflops')}
                      className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        activeChartSheet === 'flipflops'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-blue-200/80 hover:text-white'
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
                          : 'text-blue-200/80 hover:text-white'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Logic Gates Chart</span>
                    </button>
                  </div>

                  <div
                    onClick={() => setIsChartModalOpen(true)}
                    className="w-full flex items-center justify-center overflow-hidden rounded-xl bg-[#040B1B] border border-blue-800/70 p-2 cursor-pointer group shadow-md"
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
                    className="text-xs text-sky-300 hover:text-sky-200 font-semibold mt-2.5 flex items-center gap-1 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" /> Click to enlarge & zoom full reference chart
                  </button>
                </div>
              )}
            </div>

            {/* Right Outputs Column */}
            <div className="w-full md:w-60 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-300 mb-1 block">
                Digital Outputs
              </span>

              {activeCircuit.outputs.map(out => {
                const val = liveOutputs[out.name] ?? 0;
                const isHigh = val === 1;
                return (
                  <div
                    key={out.name}
                    className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      isHigh
                        ? 'bg-emerald-500/15 border-emerald-400/70'
                        : 'bg-[#061129] border-blue-800/70'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-semibold text-white block">{out.label}</span>
                      <span className="text-[10px] font-mono text-blue-300/75">Pin {out.name}</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-full border ${
                          isHigh
                            ? 'bg-emerald-400 border-emerald-200'
                            : 'bg-[#0B1B3B] border-blue-800'
                        }`}
                      />
                      <span
                        className={`text-xl font-mono font-bold tabular-nums ${
                          isHigh ? 'text-emerald-400' : 'text-blue-300/60'
                        }`}
                      >
                        {val}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Output Panels: Truth Table & Theoretical Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Functional Truth Table with Synchronized Row Highlight */}
          <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 shadow-md">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Functional Truth Table
              </span>
              <span className="text-[11px] text-sky-300 font-mono">Highlighted = current inputs</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-blue-800/70 text-blue-200/80 font-mono">
                    {activeCircuit.inputs.map(i => (
                      <th key={i.name} className="py-2 px-3">{i.name}</th>
                    ))}
                    {activeCircuit.outputs.map(o => (
                      <th key={o.name} className="py-2 px-3 text-sky-400">{o.name}</th>
                    ))}
                    <th className="py-2 px-3 text-blue-300/70">State / Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-900/50 font-mono">
                  {activeCircuit.truthTable.map((row, idx) => {
                    const isCurrentRow = activeCircuit.inputs.every((inp, iIdx) => {
                      return (inputs[inp.name] ?? inp.defaultVal) === row.inputs[iIdx];
                    });

                    return (
                      <tr
                        key={idx}
                        className={`transition-colors ${
                          isCurrentRow
                            ? 'bg-blue-600/25 ring-1 ring-inset ring-sky-400/60 text-white font-bold'
                            : 'text-blue-200/75 hover:bg-blue-900/30'
                        }`}
                      >
                        {row.inputs.map((val, vIdx) => (
                          <td key={vIdx} className="py-2.5 px-3 tabular-nums">{val}</td>
                        ))}
                        {row.outputs.map((val, vIdx) => (
                          <td
                            key={vIdx}
                            className={`py-2.5 px-3 font-bold tabular-nums ${val === 1 ? 'text-emerald-400' : 'text-blue-300/60'}`}
                          >
                            {val}
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-blue-100/80 text-[11px] font-sans">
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
          <div className="bg-[#0B1B3B] rounded-xl border border-blue-800/60 p-5 flex flex-col justify-between shadow-md">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 mb-2">
                <Info className="w-4 h-4" />
                <span>Theory & Exam Relevance</span>
              </div>
              <h3 className="text-sm font-bold text-white mb-2">{activeCircuit.name} Analysis</h3>
              <p className="text-xs text-blue-100/80 leading-relaxed">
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

            <div className="mt-6 pt-4 border-t border-blue-800/60 flex items-center justify-between text-xs text-blue-300/75">
              <span className="text-[11px]">Interactive Logic Engine · Active Circuit Simulation</span>
              <button
                onClick={resetCircuit}
                className="flex items-center gap-1.5 text-sky-300 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Circuit</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Full Resolution Modal for Engineering Chart Sheets (Flip-Flops & Logic Gates) */}
      <ChartSheetModal
        isOpen={isChartModalOpen}
        onClose={() => setIsChartModalOpen(false)}
        initialChart={activeChartSheet}
        onSimulateCircuit={id => setActiveCircuitId(id)}
      />
    </div>
  );
};
