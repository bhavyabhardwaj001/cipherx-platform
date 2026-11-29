import React, { useState, useEffect, useRef } from 'react';

interface RotatingCipherWheelProps {
  onDecryptedTextSelect?: (text: string) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const RotatingCipherWheel: React.FC<RotatingCipherWheelProps> = () => {
  const [shift, setShift] = useState<number>(0);
  const [scratchpad, setScratchpad] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render ciphertext onto HTML5 Canvas so it cannot be copy-pasted
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#030805';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(0, 255, 102, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    ctx.fillStyle = '#00ff66';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('FLIGHT 12X // LUGGAGE TAG #04 (SHIFT = 12)', 14, 22);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('N  X  M  Z  W  Q  F', 16, 58);

    ctx.fillStyle = 'rgba(0, 255, 102, 0.25)';
    for (let i = 0; i < 36; i++) {
      ctx.fillRect((i * 41) % canvas.width, (i * 23) % canvas.height, 1.5, 1.5);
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
    setScratchpad(val.toUpperCase().replace(/[^A-Z]/g, ''));
  };

  const decodeWithCurrentShift = (text: string) => {
    return text
      .split('')
      .map((char) => {
        const idx = ALPHABET.indexOf(char);
        return idx === -1 ? char : getMappedLetter(idx);
      })
      .join('');
  };

  const stepAngle = 360 / 26;

  return (
    <div className="bg-[#040906] border border-[#00ff66]/30 rounded-md p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00ff66]/20 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#00ff66] block">
            ITEM #1 &bull; PRECISION CIPHER INSTRUMENT
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            Luggage Tag Compass Dial
          </h4>
        </div>
        <span className="px-2.5 py-1 bg-black border border-[#00ff66]/40 text-[#00ff66] font-mono text-xs font-bold tabular-nums">
          SHIFT: {String(shift).padStart(2, '0')}
        </span>
      </div>

      {/* Non-copyable Canvas Luggage Tag */}
      <div className="flex flex-col items-center space-y-1.5">
        <canvas
          ref={canvasRef}
          width={340}
          height={76}
          className="border border-[#00ff66]/35 max-w-full select-none pointer-events-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Precision SVG Dual-Ring Dial */}
        <div className="flex flex-col items-center space-y-3">
          <svg viewBox="-140 -140 280 280" className="w-60 h-60 sm:w-64 sm:h-64 select-none">
            {/* Outer Ring Base */}
            <circle cx="0" cy="0" r="132" fill="#020503" stroke="#00ff66" strokeOpacity="0.35" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="96" fill="none" stroke="#00ff66" strokeOpacity="0.2" strokeWidth="1" />

            {/* Top Alignment Marker */}
            <polygon points="0,-136 -5,-128 5,-128" fill="#00ff66" />

            {/* Outer Static Letters & Sector Ticks */}
            {ALPHABET.map((letter, idx) => {
              const deg = idx * stepAngle;
              const rad = ((deg - 90) * Math.PI) / 180;
              const tickRad = (((deg - stepAngle / 2) - 90) * Math.PI) / 180;
              const x = Math.cos(rad) * 114;
              const y = Math.sin(rad) * 114;
              const tx1 = Math.cos(tickRad) * 96;
              const ty1 = Math.sin(tickRad) * 96;
              const tx2 = Math.cos(tickRad) * 132;
              const ty2 = Math.sin(tickRad) * 132;
              return (
                <g key={`outer-${letter}`}>
                  <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#00ff66" strokeOpacity="0.12" strokeWidth="1" />
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#94a3b8"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {letter}
                  </text>
                </g>
              );
            })}

            {/* Rotating Inner Ring */}
            <g
              style={{
                transform: `rotate(${shift * stepAngle}deg)`,
                transformOrigin: '0px 0px',
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <circle cx="0" cy="0" r="92" fill="#06140c" stroke="#00ff66" strokeOpacity="0.6" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="56" fill="#020503" stroke="#00ff66" strokeOpacity="0.3" strokeWidth="1" />

              {ALPHABET.map((letter, idx) => {
                const deg = idx * stepAngle;
                const rad = ((deg - 90) * Math.PI) / 180;
                const x = Math.cos(rad) * 74;
                const y = Math.sin(rad) * 74;
                return (
                  <text
                    key={`inner-${letter}`}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#00ff66"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="800"
                  >
                    {letter}
                  </text>
                );
              })}
            </g>

            {/* Center Hub Readout */}
            <text
              x="0"
              y="-6"
              textAnchor="middle"
              fill="#64748b"
              fontSize="8"
              fontFamily="JetBrains Mono, monospace"
            >
              OFFSET
            </text>
            <text
              x="0"
              y="12"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="20"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="800"
            >
              {shift}
            </text>
          </svg>

          {/* Precision Dial Controls */}
          <div className="flex items-center space-x-1.5 font-mono text-xs">
            <button
              type="button"
              onClick={() => rotateShift(-5)}
              className="px-2.5 py-1.5 bg-black hover:bg-[#08150e] text-slate-300 border border-[#00ff66]/25 rounded-sm cursor-pointer"
            >
              -5
            </button>
            <button
              type="button"
              onClick={() => rotateShift(-1)}
              className="px-3 py-1.5 bg-black hover:bg-[#08150e] text-[#00ff66] border border-[#00ff66]/40 rounded-sm cursor-pointer font-bold"
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => setShift(0)}
              className="px-2.5 py-1.5 bg-black hover:bg-slate-900 text-slate-400 border border-slate-800 rounded-sm cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => rotateShift(1)}
              className="px-3 py-1.5 bg-[#00ff66] hover:bg-emerald-400 text-black rounded-sm cursor-pointer font-extrabold"
            >
              +1
            </button>
            <button
              type="button"
              onClick={() => rotateShift(5)}
              className="px-2.5 py-1.5 bg-black hover:bg-[#08150e] text-slate-300 border border-[#00ff66]/25 rounded-sm cursor-pointer"
            >
              +5
            </button>
          </div>
        </div>

        {/* Dial Scratchpad */}
        <div className="space-y-3 bg-black border border-[#00ff66]/25 rounded-md p-4">
          <label className="text-[11px] font-mono uppercase tracking-wider text-[#00ff66] block">
            Dial Scratchpad (Reads Current Alignment)
          </label>
          <input
            type="text"
            value={scratchpad}
            onChange={(e) => handleScratchpadChange(e.target.value)}
            placeholder="TYPE TAG LETTERS..."
            className="w-full px-3 py-2 rounded-sm bg-[#040906] border border-[#00ff66]/35 text-white font-mono text-sm uppercase tracking-widest focus:outline-none focus:border-[#00ff66]"
          />

          <div className="p-3 rounded-sm bg-[#040906] border border-[#00ff66]/20 min-h-[54px] flex flex-col justify-center">
            <span className="text-[10px] font-mono text-slate-500 uppercase">
              Decoded Output (Shift {shift}):
            </span>
            <p className="text-base font-mono font-bold text-[#00ff66] tracking-[0.2em] mt-0.5 break-all">
              {scratchpad ? decodeWithCurrentShift(scratchpad) : '---'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
