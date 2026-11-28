import React, { useState, useEffect, useRef } from 'react';

interface RotatingCipherWheelProps {
  onDecryptedTextSelect?: (text: string) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const RotatingCipherWheel: React.FC<RotatingCipherWheelProps> = () => {
  const [shift, setShift] = useState<number>(0);
  const [scratchpad, setScratchpad] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Draw ciphertext onto an HTML5 Canvas so it cannot be copy-pasted into AI
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#030a06';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle diagonal security lines
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.12)';
    ctx.lineWidth = 1;
    for (let x = -canvas.height; x < canvas.width; x += 18) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + canvas.height, canvas.height);
      ctx.stroke();
    }

    // Tag header
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('FLIGHT 12X // LUGGAGE TAG #04 (SHIFT = 12)', 14, 22);

    // Ciphertext (ROT+12 of BLANKET)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px monospace';
    ctx.letterSpacing = '6px';
    ctx.fillText('N X M Z W Q F', 16, 62);

    // Subtle noise dots
    ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
    for (let i = 0; i < 45; i++) {
      ctx.fillRect((i * 37) % canvas.width, (i * 19) % canvas.height, 2, 2);
    }
  }, []);

  const rotateShift = (delta: number) => {
    setShift((prev) => (prev + delta + 26) % 26);
  };

  const getMappedLetter = (outerIdx: number): string => {
    const innerIdx = (outerIdx - shift + 26) % 26;
    return ALPHABET[innerIdx];
  };

  const handleScratchpadChange = (val: string) => {
    const cleaned = val.toUpperCase().replace(/[^A-Z]/g, '');
    setScratchpad(cleaned);
  };

  const decodeWithCurrentShift = (text: string) => {
    return text
      .split('')
      .map((char) => {
        const idx = ALPHABET.indexOf(char);
        if (idx === -1) return char;
        return getMappedLetter(idx);
      })
      .join('');
  };

  return (
    <div className="bg-[#030a06] border border-emerald-500/35 rounded-xl p-5 space-y-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-emerald-500/20 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            ITEM #1 &bull; CRYPTOGRAPHY WHEEL (ANTI-COPY CANVAS)
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            Flight 12X Luggage Tag Compass Dial
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold">
          DIAL SHIFT: {shift}
        </span>
      </div>

      {/* Non-copyable Canvas Luggage Tag */}
      <div className="flex flex-col items-center space-y-1">
        <canvas
          ref={canvasRef}
          width={340}
          height={82}
          className="rounded-lg border border-emerald-500/40 max-w-full select-none pointer-events-none"
        />
        <span className="text-[10px] font-mono text-slate-500">
          Align the inner dial to reverse the Flight 12X shift, then type the decoded word below.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Interactive Concentric Ring Dial */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-black border-2 border-emerald-500/30 flex items-center justify-center shadow-inner select-none">
            {/* Outer Static Ring (Ciphertext) */}
            {ALPHABET.map((letter, idx) => {
              const angle = (idx / 26) * 360 - 90;
              return (
                <div
                  key={`outer-${letter}`}
                  className="absolute inset-0 flex items-start justify-center pointer-events-none"
                  style={{ transform: `rotate(${angle + 90}deg)` }}
                >
                  <span className="mt-1.5 text-[10px] sm:text-xs font-mono font-bold text-slate-400">
                    {letter}
                  </span>
                </div>
              );
            })}

            {/* Inner Rotating Ring (Plaintext) */}
            <div
              className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full bg-emerald-950/30 border border-emerald-500/50 flex items-center justify-center transition-transform duration-300 shadow-[0_0_20px_rgba(34,197,94,0.15)]"
              style={{ transform: `rotate(${(shift / 26) * 360}deg)` }}
            >
              {ALPHABET.map((letter, idx) => {
                const angle = (idx / 26) * 360 - 90;
                return (
                  <div
                    key={`inner-${letter}`}
                    className="absolute inset-0 flex items-start justify-center pointer-events-none"
                    style={{ transform: `rotate(${angle + 90}deg)` }}
                  >
                    <span className="mt-1.5 text-[9px] sm:text-[11px] font-mono font-black text-emerald-400">
                      {letter}
                    </span>
                  </div>
                );
              })}

              {/* Center Hub */}
              <div
                className="w-16 h-16 rounded-full bg-black border border-emerald-500/60 flex flex-col items-center justify-center text-center shadow-md transition-transform duration-300"
                style={{ transform: `rotate(-${(shift / 26) * 360}deg)` }}
              >
                <span className="text-[9px] font-mono text-emerald-500 uppercase">SHIFT</span>
                <span className="text-lg font-black font-mono text-white">{shift}</span>
              </div>
            </div>
          </div>

          {/* Dial Rotation Controls */}
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => rotateShift(-1)}
              className="px-3 py-1.5 rounded-lg bg-black hover:bg-emerald-950/50 text-emerald-300 font-mono text-xs border border-emerald-500/30 transition cursor-pointer"
            >
              &larr; -1
            </button>
            <button
              type="button"
              onClick={() => rotateShift(1)}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold transition cursor-pointer"
            >
              +1 &rarr;
            </button>
            <button
              type="button"
              onClick={() => setShift(0)}
              className="px-2.5 py-1.5 rounded-lg bg-black hover:bg-slate-900 text-slate-400 font-mono text-xs border border-slate-800 transition cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Live Scratchpad */}
        <div className="space-y-3 bg-black/80 border border-emerald-500/20 rounded-xl p-4">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 block">
            Dial Scratchpad (Reads Current Alignment):
          </span>
          <input
            type="text"
            value={scratchpad}
            onChange={(e) => handleScratchpadChange(e.target.value)}
            placeholder="Type tag letters here..."
            className="w-full px-3 py-2 rounded-lg bg-[#020503] border border-emerald-500/30 text-white font-mono text-sm uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <div className="p-3 rounded-lg bg-[#020503] border border-emerald-500/20 min-h-[56px] flex flex-col justify-center">
            <span className="text-[10px] font-mono text-slate-500 uppercase">
              Decoded at Shift {shift}:
            </span>
            <p className="text-base font-mono font-bold text-emerald-400 tracking-widest mt-0.5 break-all">
              {scratchpad ? decodeWithCurrentShift(scratchpad) : '---'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
