import React from 'react';
import { BooleanTransferFunction } from '../types/digitalElectronics';
import { FunctionSquare, CheckCircle2, Sparkles, BookOpen } from 'lucide-react';

interface BooleanFunctionDisplayProps {
  expression?: string;
  details?: BooleanTransferFunction;
  circuitName: string;
  compact?: boolean;
}

export const BooleanFunctionDisplay: React.FC<BooleanFunctionDisplayProps> = ({
  expression,
  details,
  circuitName,
  compact = false
}) => {
  const primaryEquation = details?.standardForm || expression || '';

  if (!primaryEquation) return null;

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2 bg-[#061129] px-3 py-1.5 rounded-lg border border-sky-400/40 text-xs">
        <span className="text-sky-300 font-mono text-[11px] font-bold uppercase tracking-wider">
          Boolean Transfer Function:
        </span>
        <span className="text-amber-300 font-mono font-extrabold text-sm tracking-wide bg-[#040B1B] px-2 py-0.5 rounded border border-blue-800/70">
          {primaryEquation}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-[#061129] rounded-xl border border-sky-400/40 p-4 sm:p-5 shadow-md space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-blue-800/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <FunctionSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-300">
              Boolean Transfer Function
            </h4>
            <span className="text-[11px] text-blue-200/75">
              Mathematical relationship between input switching variables &amp; output
            </span>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-[#0B1B3B] text-sky-300 px-2.5 py-1 rounded-md border border-blue-800/70 font-bold">
          Standard Logic Notation
        </span>
      </div>

      {/* Primary Mathematical Transfer Equation */}
      <div className="bg-[#0B1B3B] rounded-xl p-4 border border-blue-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-blue-200/75 uppercase tracking-widest font-mono font-bold block mb-1">
            Primary Transfer Function (Output Equation):
          </span>
          <div className="text-xl sm:text-2xl font-black font-mono text-amber-300 tracking-wider select-all bg-[#040B1B] px-3 py-1.5 rounded-lg border border-amber-400/30 inline-block">
            {primaryEquation}
          </div>
        </div>

        {details?.characteristicEquation && (
          <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-blue-800/60 pt-2 sm:pt-0 sm:pl-4">
            <span className="text-[10px] text-blue-200/75 uppercase tracking-widest font-mono font-bold block mb-1">
              Characteristic Equation:
            </span>
            <span className="text-base font-mono text-emerald-300 font-bold bg-[#040B1B] px-2.5 py-1 rounded-md border border-emerald-400/30 inline-block">
              {details.characteristicEquation}
            </span>
          </div>
        )}
      </div>

      {/* Expanded Forms & De Morgan's Equivalents */}
      {(details?.deMorganForm || details?.expandedForm) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          {details.deMorganForm && (
            <div className="p-3 bg-[#0B1B3B] rounded-xl border border-indigo-400/30">
              <span className="text-[10px] text-indigo-300 font-sans font-bold uppercase tracking-wider block mb-1">
                De Morgan&apos;s Theorem Dual Form:
              </span>
              <span className="text-indigo-200 font-bold text-sm block">
                {details.deMorganForm}
              </span>
            </div>
          )}

          {details.expandedForm && (
            <div className="p-3 bg-[#0B1B3B] rounded-xl border border-sky-400/30">
              <span className="text-[10px] text-sky-300 font-sans font-bold uppercase tracking-wider block mb-1">
                Sum of Products (SOP) Expansion:
              </span>
              <span className="text-sky-200 font-bold text-sm block">
                {details.expandedForm}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Logical Rule in Plain Words */}
      {details?.wordDescription && (
        <div className="text-xs text-blue-100 leading-relaxed bg-[#0B1B3B] p-3 rounded-xl border border-blue-800/60 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-300 font-bold">Transfer Rule: </strong>
            <span>{details.wordDescription}</span>
          </div>
        </div>
      )}
    </div>
  );
};
