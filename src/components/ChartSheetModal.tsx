import React, { useState } from 'react';
import {
  X,
  Zap,
  Cpu,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Table,
  CheckCircle2,
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';

export type ChartType = 'flipflops' | 'gates';

interface ChartSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialChart?: ChartType;
  onSimulateCircuit?: (circuitId: string) => void;
}

export const ChartSheetModal: React.FC<ChartSheetModalProps> = ({
  isOpen,
  onClose,
  initialChart = 'flipflops',
  onSimulateCircuit
}) => {
  const [activeChart, setActiveChart] = useState<ChartType>(initialChart);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#020714]/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-[#071430] border border-blue-800/70 rounded-2xl max-w-5xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        {/* Top Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#050E24] border-b border-blue-800/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-sky-400 flex items-center justify-center text-white shadow-md shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                  Digital Electronics Engineering Chart Sheets
                </h3>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-[10px] font-mono font-bold uppercase">
                  Verified Reference
                </span>
              </div>
              <p className="text-xs text-blue-200/75 truncate">
                Official infographic charts for Sequential Flip-Flops and Combinational Logic Gates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Chart Switcher Tabs */}
            <div className="flex items-center bg-[#0B1B3B] p-1 rounded-xl border border-blue-800/60">
              <button
                type="button"
                onClick={() => {
                  setActiveChart('flipflops');
                  setZoomLevel(100);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeChart === 'flipflops'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-blue-200/80 hover:text-white'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Flip-Flops Chart</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveChart('gates');
                  setZoomLevel(100);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeChart === 'gates'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-blue-200/80 hover:text-white'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Logic Gates Chart</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-blue-300 hover:text-white hover:bg-[#0D2149] rounded-lg transition-colors cursor-pointer"
              title="Close Modal"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto bg-[#040B1B] p-4 sm:p-6 flex flex-col items-center">
          {activeChart === 'flipflops' ? (
            <div className="w-full flex flex-col items-center gap-6">
              {/* Image Container with Contained Zoom Controls (No Scale Overflow) */}
              <div className="w-full bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-4 flex flex-col items-center shadow-xl">
                <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-blue-800/60 text-xs text-blue-100">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-bold text-white text-sm">FLIP-FLOP Infographic Chart Sheet</span>
                    <span className="text-blue-300/75 font-mono text-[11px]">
                      (SR, JK, D, T Flip-Flops · Truth Tables · Characteristic Equations)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                      className="p-1.5 rounded-lg bg-[#061129] hover:bg-[#132959] border border-blue-800/60 text-blue-200 transition-colors cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono text-xs text-sky-300 w-12 text-center tabular-nums">
                      {zoomLevel}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.min(190, prev + 15))}
                      className="p-1.5 rounded-lg bg-[#061129] hover:bg-[#132959] border border-blue-800/60 text-blue-200 transition-colors cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(100)}
                      className="px-2.5 py-1 rounded-lg bg-[#061129] hover:bg-[#132959] border border-blue-800/60 text-blue-200 font-mono text-xs cursor-pointer"
                      title="Fit Chart to Window"
                    >
                      Fit
                    </button>
                  </div>
                </div>

                {/* Contained Scrollable Chart Viewport */}
                <div className="w-full overflow-auto max-h-[62vh] flex items-start justify-center p-3 bg-[#050E24] rounded-xl border border-blue-900/60">
                  <img
                    src="/flip-flops-chart.png"
                    alt="FLIP-FLOP Engineering Reference Chart Sheet (SR, JK, D, T Flip-Flops)"
                    style={
                      zoomLevel === 100
                        ? undefined
                        : { width: `${zoomLevel}%`, maxWidth: 'none', height: 'auto' }
                    }
                    className={
                      zoomLevel === 100
                        ? 'max-w-full max-h-[58vh] w-auto h-auto object-contain rounded-lg shadow-xl border border-blue-800/60 bg-white'
                        : 'rounded-lg shadow-xl border border-blue-800/60 bg-white block'
                    }
                  />
                </div>
              </div>

              {/* Quick Simulator Launchers */}
              {onSimulateCircuit && (
                <div className="w-full bg-[#0B1B3B] border border-blue-800/60 rounded-xl p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300 mb-3 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-sky-400" />
                    <span>Launch Corresponding Interactive Circuit Simulators</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-sr-latch');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-[#061129] hover:bg-[#112856] border border-blue-800/60 hover:border-sky-400/60 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white group-hover:text-sky-300 flex items-center justify-between">
                        <span>3. SR Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-blue-300/75 mt-0.5 font-mono">Qn+1 = S + R&apos;Qn</div>
                    </button>

                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-jk-flipflop');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-[#061129] hover:bg-[#112856] border border-blue-800/60 hover:border-sky-400/60 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white group-hover:text-sky-300 flex items-center justify-between">
                        <span>4. JK Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-blue-300/75 mt-0.5 font-mono">Qn+1 = JQ&apos;n + K&apos;Qn</div>
                    </button>

                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-d-flipflop');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-[#061129] hover:bg-[#112856] border border-blue-800/60 hover:border-sky-400/60 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white group-hover:text-sky-300 flex items-center justify-between">
                        <span>5. D Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-blue-300/75 mt-0.5 font-mono">Qn+1 = D (Delay)</div>
                    </button>

                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-t-flipflop');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-[#061129] hover:bg-[#112856] border border-blue-800/60 hover:border-sky-400/60 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white group-hover:text-sky-300 flex items-center justify-between">
                        <span>6. T Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-blue-300/75 mt-0.5 font-mono">Qn+1 = T ⊕ Qn</div>
                    </button>
                  </div>
                </div>
              )}

              {/* Flip-Flop Comparison Table */}
              <div className="w-full bg-[#0B1B3B] border border-blue-800/60 rounded-xl p-5 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <Table className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-sm font-bold">Flip-Flop Comparison Matrix</h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-blue-800/60 text-blue-300/80 font-mono text-[11px]">
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">Inputs</th>
                        <th className="py-2 px-3">Characteristic Equation</th>
                        <th className="py-2 px-3">Special Feature &amp; Behavior</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blue-900/50 font-sans">
                      <tr className="hover:bg-[#112856]/60">
                        <td className="py-2.5 px-3 font-bold text-sky-300">SR Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-blue-100">S, R</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300 font-bold">Qn+1 = S + R̄ Qn</td>
                        <td className="py-2.5 px-3 text-rose-300">S = R = 1 is Invalid (Forbidden Condition)</td>
                      </tr>
                      <tr className="hover:bg-[#112856]/60">
                        <td className="py-2.5 px-3 font-bold text-blue-300">JK Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-blue-100">J, K</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300 font-bold">Qn+1 = J Q̄n + K̄ Qn</td>
                        <td className="py-2.5 px-3 text-sky-200">No Invalid State; Toggles when J = K = 1</td>
                      </tr>
                      <tr className="hover:bg-[#112856]/60">
                        <td className="py-2.5 px-3 font-bold text-emerald-300">D Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-blue-100">D</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300 font-bold">Qn+1 = D</td>
                        <td className="py-2.5 px-3 text-blue-100">Output captures and follows Data input D</td>
                      </tr>
                      <tr className="hover:bg-[#112856]/60">
                        <td className="py-2.5 px-3 font-bold text-amber-300">T Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-blue-100">T</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-300 font-bold">Qn+1 = T ⊕ Qn</td>
                        <td className="py-2.5 px-3 text-amber-200">Toggles state when T = 1; Holds state when T = 0</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-3 border-t border-blue-900/60 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-300/80">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Memory Element: Stores 1 bit of information (bistable multivibrator).</span>
                  </div>
                  <span className="font-mono text-[11px] text-sky-300">Symbols: Q (Output) · Q̄ (Complement) · n (Present) · n+1 (Next)</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-4">
              <div className="w-full bg-[#0B1B3B] rounded-2xl border border-blue-800/60 p-4 flex flex-col items-center shadow-xl">
                <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-blue-800/60 text-xs text-blue-100">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-bold text-white text-sm">Logic Gates Reference Chart Sheet</span>
                    <span className="text-blue-300/75 font-mono text-[11px]">
                      (AND, OR, NOT, BUFFER, NAND, NOR, XOR, XNOR)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                      className="p-1.5 rounded-lg bg-[#061129] hover:bg-[#132959] border border-blue-800/60 text-blue-200 transition-colors cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono text-xs text-sky-300 w-12 text-center tabular-nums">
                      {zoomLevel}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.min(190, prev + 15))}
                      className="p-1.5 rounded-lg bg-[#061129] hover:bg-[#132959] border border-blue-800/60 text-blue-200 transition-colors cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(100)}
                      className="px-2.5 py-1 rounded-lg bg-[#061129] hover:bg-[#132959] border border-blue-800/60 text-blue-200 font-mono text-xs cursor-pointer"
                      title="Fit Chart to Window"
                    >
                      Fit
                    </button>
                  </div>
                </div>

                <div className="w-full overflow-auto max-h-[62vh] flex items-start justify-center p-3 bg-[#050E24] rounded-xl border border-blue-900/60">
                  <img
                    src="/logic-gates-chart.jpg"
                    alt="Symbols and Truth Tables of Common Logic Gates"
                    style={
                      zoomLevel === 100
                        ? undefined
                        : { width: `${zoomLevel}%`, maxWidth: 'none', height: 'auto' }
                    }
                    className={
                      zoomLevel === 100
                        ? 'max-w-full max-h-[58vh] w-auto h-auto object-contain rounded-lg shadow-xl border border-blue-800/60 bg-white'
                        : 'rounded-lg shadow-xl border border-blue-800/60 bg-white block'
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-[#050E24] border-t border-blue-800/60 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-300/80">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-sky-400 shrink-0" />
            <span>
              {activeChart === 'flipflops'
                ? 'Flip-Flops Chart Sheet: Authentic study sheet matching sequential logic syllabus.'
                : 'Logic Gates Chart Sheet: IEEE standard symbols, IEC shapes, and boolean functions.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={activeChart === 'flipflops' ? '/flip-flops-chart.png' : '/logic-gates-chart.jpg'}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 bg-[#0D2149] hover:bg-[#143066] text-blue-100 border border-blue-700/60 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
              <span>Open in New Tab</span>
            </a>

            <a
              href={activeChart === 'flipflops' ? '/flip-flops-chart.png' : '/logic-gates-chart.jpg'}
              download={activeChart === 'flipflops' ? 'FLIP_FLOPS_CHART.png' : 'LOGIC_GATES_CHART.jpg'}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Chart Image</span>
            </a>

            <button
              onClick={onClose}
              className="px-3.5 py-1.5 bg-[#0D2149] hover:bg-[#143066] border border-blue-700/60 text-blue-100 rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
