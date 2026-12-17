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
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-5xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden text-slate-900">
        {/* Top Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 flex items-center justify-center text-white shadow-xs shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                  Digital Electronics Engineering Chart Sheets
                </h3>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-bold uppercase">
                  Verified Reference
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                Official infographic charts for Sequential Flip-Flops and Combinational Logic Gates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {/* Chart Switcher Tabs */}
            <div className="flex items-center bg-slate-200/70 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setActiveChart('flipflops');
                  setZoomLevel(100);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  activeChart === 'flipflops'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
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
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Logic Gates Chart</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
              title="Close Modal"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 flex flex-col items-center">
          {activeChart === 'flipflops' ? (
            <div className="w-full flex flex-col items-center gap-6">
              {/* Image Container with Contained Zoom Controls */}
              <div className="w-full bg-white rounded-2xl border border-slate-200 p-4 flex flex-col items-center shadow-sm">
                <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 text-xs text-slate-700">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-bold text-slate-900 text-sm">FLIP-FLOP Infographic Chart Sheet</span>
                    <span className="text-slate-500 font-mono text-[11px]">
                      (SR, JK, D, T Flip-Flops · Truth Tables · Characteristic Equations)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono text-xs text-blue-700 font-semibold w-12 text-center tabular-nums">
                      {zoomLevel}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.min(190, prev + 15))}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(100)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-mono text-xs cursor-pointer"
                      title="Fit Chart to Window"
                    >
                      Fit
                    </button>
                  </div>
                </div>

                {/* Contained Scrollable Chart Viewport */}
                <div className="w-full overflow-auto max-h-[62vh] flex items-start justify-center p-3 bg-slate-100 rounded-xl border border-slate-200">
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
                        ? 'max-w-full max-h-[58vh] w-auto h-auto object-contain rounded-lg shadow-md border border-slate-200 bg-white'
                        : 'rounded-lg shadow-md border border-slate-200 bg-white block'
                    }
                  />
                </div>
              </div>

              {/* Quick Simulator Launchers (Verified IDs matching deCircuitsData.ts) */}
              {onSimulateCircuit && (
                <div className="w-full bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-3 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-blue-600" />
                    <span>Launch Interactive Flip-Flop &amp; Sequential Simulators</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-clocked-sr-ff');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 flex items-center justify-between">
                        <span>1. Clocked SR Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-mono">Qn+1 = S + R&apos;Qn</div>
                    </button>

                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-jk-ff');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 flex items-center justify-between">
                        <span>2. JK Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-mono">Qn+1 = JQ&apos;n + K&apos;Qn</div>
                    </button>

                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-d-ff');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 flex items-center justify-between">
                        <span>3. D Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-mono">Qn+1 = D (Delay)</div>
                    </button>

                    <button
                      onClick={() => {
                        onSimulateCircuit('cir-t-ff');
                        onClose();
                      }}
                      className="p-2.5 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-left transition-all group cursor-pointer"
                    >
                      <div className="text-xs font-bold text-slate-900 group-hover:text-blue-700 flex items-center justify-between">
                        <span>4. T Flip-Flop</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-mono">Qn+1 = T ⊕ Qn</div>
                    </button>
                  </div>
                </div>
              )}

              {/* Flip-Flop Comparison Table */}
              <div className="w-full bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <Table className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-sm font-bold">Flip-Flop Comparison Matrix</h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 font-mono text-[11px] bg-slate-50">
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">Inputs</th>
                        <th className="py-2 px-3">Characteristic Equation</th>
                        <th className="py-2 px-3">Special Feature &amp; Behavior</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-sans">
                      <tr className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-blue-700">SR Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-slate-700">S, R</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-700 font-bold">Qn+1 = S + R̄ Qn</td>
                        <td className="py-2.5 px-3 text-rose-700">S = R = 1 is Invalid (Forbidden Condition)</td>
                      </tr>
                      <tr className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-indigo-700">JK Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-slate-700">J, K</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-700 font-bold">Qn+1 = J Q̄n + K̄ Qn</td>
                        <td className="py-2.5 px-3 text-blue-700">No Invalid State; Toggles when J = K = 1</td>
                      </tr>
                      <tr className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-emerald-700">D Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-slate-700">D</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-700 font-bold">Qn+1 = D</td>
                        <td className="py-2.5 px-3 text-slate-700">Output captures and follows Data input D</td>
                      </tr>
                      <tr className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-amber-700">T Flip-Flop</td>
                        <td className="py-2.5 px-3 font-mono text-slate-700">T</td>
                        <td className="py-2.5 px-3 font-mono text-emerald-700 font-bold">Qn+1 = T ⊕ Qn</td>
                        <td className="py-2.5 px-3 text-amber-800">Toggles state when T = 1; Holds state when T = 0</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Memory Element: Stores 1 bit of information (bistable multivibrator).</span>
                  </div>
                  <span className="font-mono text-[11px] text-blue-700">Symbols: Q (Output) · Q̄ (Complement) · n (Present) · n+1 (Next)</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-4">
              <div className="w-full bg-white rounded-2xl border border-slate-200 p-4 flex flex-col items-center shadow-sm">
                <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 text-xs text-slate-700">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="font-bold text-slate-900 text-sm">Logic Gates Reference Chart Sheet</span>
                    <span className="text-slate-500 font-mono text-[11px]">
                      (AND, OR, NOT, BUFFER, NAND, NOR, XOR, XNOR)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.max(70, prev - 15))}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <span className="font-mono text-xs text-blue-700 font-semibold w-12 text-center tabular-nums">
                      {zoomLevel}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(prev => Math.min(190, prev + 15))}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomLevel(100)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-mono text-xs cursor-pointer"
                      title="Fit Chart to Window"
                    >
                      Fit
                    </button>
                  </div>
                </div>

                <div className="w-full overflow-auto max-h-[62vh] flex items-start justify-center p-3 bg-slate-100 rounded-xl border border-slate-200">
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
                        ? 'max-w-full max-h-[58vh] w-auto h-auto object-contain rounded-lg shadow-md border border-slate-200 bg-white'
                        : 'rounded-lg shadow-md border border-slate-200 bg-white block'
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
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
              className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              <span>Open in New Tab</span>
            </a>

            <a
              href={activeChart === 'flipflops' ? '/flip-flops-chart.png' : '/logic-gates-chart.jpg'}
              download={activeChart === 'flipflops' ? 'FLIP_FLOPS_CHART.png' : 'LOGIC_GATES_CHART.jpg'}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Chart Image</span>
            </a>

            <button
              onClick={onClose}
              className="px-3.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-lg font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
