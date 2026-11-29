import React, { useState } from 'react';

interface CodeLine {
  lineNo: number;
  code: string;
  isBuggy?: boolean;
}

const SCRIPT_LINES: CodeLine[] = [
  { lineNo: 1, code: 'def audit_flight_12x(manifest):' },
  { lineNo: 2, code: '    counted = []' },
  { lineNo: 3, code: '    # Check all 12 seats in the cabin' },
  { lineNo: 4, code: '    for seat in range(1, 12):', isBuggy: true },
  { lineNo: 5, code: '        if seat in manifest:' },
  { lineNo: 6, code: '            counted.append(seat)' },
  { lineNo: 7, code: '    return len(counted)' },
];

const PATCH_OPTIONS = [
  { id: 'opt1', label: 'for seat in range(0, 12):', isCorrect: false },
  { id: 'opt2', label: 'for seat in range(1, 13):', isCorrect: true },
  { id: 'opt3', label: 'for seat in range(1, 11):', isCorrect: false },
];

export const CodeDebuggerPuzzle: React.FC = () => {
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedPatch, setSelectedPatch] = useState<string | null>(null);
  const [runOutput, setRunOutput] = useState<{ ok: boolean; message: string } | null>(null);

  const handleRunPatch = () => {
    if (selectedLine !== 4) {
      setRunOutput({
        ok: false,
        message: `ERROR: Line ${selectedLine ?? '?'} is not the off-by-one bug skipping Seat 12.`,
      });
      return;
    }

    const patch = PATCH_OPTIONS.find((p) => p.id === selectedPatch);
    if (!patch || !patch.isCorrect) {
      setRunOutput({
        ok: false,
        message: 'AUDIT FAILED: Seat 12 is still excluded from range(). Check Python upper-bound.',
      });
      return;
    }

    setRunOutput({
      ok: true,
      message: 'AUDIT PASSED: 12/12 Seats Verified! Unlocked Passcode: QUILL12',
    });
  };

  return (
    <div className="bg-[#030a06] border border-emerald-500/35 rounded-xl overflow-hidden shadow-lg select-none">
      {/* Terminal Header */}
      <div className="px-4 py-2.5 bg-black border-b border-emerald-500/20 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="text-[11px] font-mono text-emerald-400">
          ITEM #2 // manifest_audit.py (DEBUGGER)
        </span>
      </div>

      <div className="p-5 space-y-4">
        <p className="text-xs font-mono text-slate-300">
          Step 1: Click the buggy line that caused Seat 12 to be skipped in the manifest check.
        </p>

        {/* Interactive Non-Selectable Code Lines (Mobile-Safe Horizontal Scroll) */}
        <div className="bg-black/70 border border-white/10 rounded-md p-2.5 sm:p-3 font-mono text-[11px] sm:text-sm space-y-1 overflow-x-auto">
          {SCRIPT_LINES.map((line) => {
            const isSelected = selectedLine === line.lineNo;
            return (
              <button
                key={line.lineNo}
                type="button"
                onClick={() => {
                  setSelectedLine(line.lineNo);
                  setRunOutput(null);
                }}
                className={`w-full min-w-max text-left px-2 py-1.5 rounded flex items-center space-x-2.5 transition cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/20 border border-emerald-400/70 text-white'
                    : 'hover:bg-white/5 text-emerald-200/90 border border-transparent'
                }`}
              >
                <span className="text-emerald-600 w-5 text-right shrink-0">{line.lineNo}</span>
                <span className="whitespace-pre">{line.code}</span>
              </button>
            );
          })}
        </div>

        {/* Patch Selector */}
        {selectedLine !== null && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-mono text-emerald-400">
              Step 2: Select replacement for Line {selectedLine}:
            </p>
            <div className="grid grid-cols-1 gap-2">
              {PATCH_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedPatch(opt.id);
                    setRunOutput(null);
                  }}
                  className={`px-3 py-2 rounded-lg border font-mono text-xs text-left transition cursor-pointer ${
                    selectedPatch === opt.id
                      ? 'bg-emerald-500/20 border-emerald-400 text-white font-bold'
                      : 'bg-black border-emerald-500/20 text-slate-300 hover:border-emerald-500/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleRunPatch}
              disabled={!selectedPatch}
              className="mt-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-mono text-xs font-black uppercase tracking-wider transition cursor-pointer"
            >
              Run Manifest Patch
            </button>
          </div>
        )}

        {/* Execution Output */}
        {runOutput && (
          <div
            className={`p-3.5 rounded-lg border font-mono text-xs ${
              runOutput.ok
                ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 font-bold'
                : 'bg-red-950/50 border-red-500/60 text-red-300'
            }`}
          >
            &gt; {runOutput.message}
          </div>
        )}
      </div>
    </div>
  );
};
