import React from 'react';
import { BooleanTransferFunction } from '../types/digitalElectronics';
import { FunctionSquare, CheckCircle2 } from 'lucide-react';

interface BooleanFunctionDisplayProps {
  expression?: string;
  details?: BooleanTransferFunction;
  circuitName: string;
  compact?: boolean;
}

export const BooleanFunctionDisplay: React.FC<BooleanFunctionDisplayProps> = ({
  expression,
  details,
  compact = false
}) => {
  const primaryEquation = details?.standardForm || expression || '';

  if (!primaryEquation) return null;

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-blue-200 text-xs">
        <span className="text-blue-700 font-mono text-[11px] font-bold uppercase tracking-wider">
          Boolean Function:
        </span>
        <span className="text-amber-800 font-mono font-extrabold text-sm tracking-wide bg-white px-2 py-0.5 rounded border border-amber-200">
          {primaryEquation}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <FunctionSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700">
              Boolean Transfer Function
            </h4>
            <span className="text-[11px] text-slate-500">
              Mathematical relationship between input switching variables &amp; output
            </span>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-white text-blue-700 px-2.5 py-1 rounded-md border border-slate-200 font-bold">
          Standard Logic Notation
        </span>
      </div>

      {/* Primary Mathematical Transfer Equation */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold block mb-1">
            Primary Transfer Function (Output Equation):
          </span>
          <div className="text-lg sm:text-xl font-black font-mono text-amber-800 tracking-wider select-all bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 inline-block">
            {primaryEquation}
          </div>
        </div>

        {details?.characteristicEquation && (
          <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-4">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold block mb-1">
              Characteristic Equation:
            </span>
            <span className="text-sm sm:text-base font-mono text-emerald-800 font-bold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 inline-block">
              {details.characteristicEquation}
            </span>
          </div>
        )}
      </div>

      {/* Expanded Forms & De Morgan's Equivalents */}
      {(details?.deMorganForm || details?.expandedForm) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          {details.deMorganForm && (
            <div className="p-3 bg-white rounded-xl border border-indigo-200">
              <span className="text-[10px] text-indigo-700 font-sans font-bold uppercase tracking-wider block mb-1">
                De Morgan&apos;s Theorem Dual Form:
              </span>
              <span className="text-indigo-900 font-bold text-sm block">
                {details.deMorganForm}
              </span>
            </div>
          )}

          {details.expandedForm && (
            <div className="p-3 bg-white rounded-xl border border-blue-200">
              <span className="text-[10px] text-blue-700 font-sans font-bold uppercase tracking-wider block mb-1">
                Expanded / Canonical Form:
              </span>
              <span className="text-slate-900 font-bold text-sm block">
                {details.expandedForm}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Logical Rule in Plain Words */}
      {details?.wordDescription && (
        <div className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-700 font-bold">Transfer Rule: </strong>
            <span>{details.wordDescription}</span>
          </div>
        </div>
      )}
    </div>
  );
};
