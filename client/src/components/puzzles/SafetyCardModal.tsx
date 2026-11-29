import React, { useState } from 'react';

interface SafetyCardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SafetyCardModal: React.FC<SafetyCardModalProps> = ({ isOpen, onClose }) => {
  const [zoom, setZoom] = useState<number>(1);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="max-w-2xl w-full cipherx-terminal-card rounded-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3 bg-black border-b border-emerald-500/30 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block">
              EVIDENCE DOCUMENT // SEAT 12 POCKET
            </span>
            <h3 className="text-sm font-bold text-white font-mono">
              Flight 12X Cabin Safety Card (Inspect Fine Print)
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setZoom((z) => (z === 1 ? 2 : z === 2 ? 3.5 : 1))}
              className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold cursor-pointer"
            >
              Zoom: {zoom}x
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono text-xs border border-slate-700 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

        {/* Zoomable Safety Card (Mobile-safe scrollable container) */}
        <div className="p-4 sm:p-6 overflow-auto flex-1 bg-[#070a09]">
          <div
            className="mx-auto bg-slate-100 text-slate-900 rounded-lg p-4 sm:p-6 border-4 border-emerald-600 shadow-2xl transition-all duration-300"
            style={{ width: `${Math.max(100, zoom * 100)}%`, maxWidth: `${460 * zoom}px` }}
          >
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-4">
              <span className="font-black text-lg tracking-tight">CHARTER AIRWAYS // 12X</span>
              <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded">
                SAFETY CARD
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs mb-6">
              <div className="border border-slate-300 rounded p-2.5 bg-white">
                <p className="font-bold uppercase text-[10px] text-red-600">01. Brace Position</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Fasten seatbelt low and tight across lap. Keep head down.
                </p>
              </div>
              <div className="border border-slate-300 rounded p-2.5 bg-white">
                <p className="font-bold uppercase text-[10px] text-red-600">02. Emergency Exits</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Locate nearest exit behind or ahead of Seat 12.
                </p>
              </div>
              <div className="border border-slate-300 rounded p-2.5 bg-white">
                <p className="font-bold uppercase text-[10px] text-red-600">03. Oxygen Masks</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Pull mask firmly toward you during cabin depressurization.
                </p>
              </div>
              <div className="border border-slate-300 rounded p-2.5 bg-white">
                <p className="font-bold uppercase text-[10px] text-red-600">04. Life Vest</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Stored under each of the 12 cabin seats. Do not inflate inside.
                </p>
              </div>
            </div>

            {/* Tiny Micro-Print at the bottom */}
            <div className="pt-3 border-t border-slate-300 flex items-center justify-between">
              <span className="text-[6px] text-slate-400 font-mono">
                REV 12.04 // DO NOT REMOVE FROM AIRCRAFT
              </span>
              <span className="text-[4px] text-slate-500 font-mono tracking-tighter">
                CABIN &amp; SAFETY CARD DESIGN: SIDDHARTH RAO • FLIGHT 12X
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
