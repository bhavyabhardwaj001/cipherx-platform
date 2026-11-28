import React, { useEffect, useRef, useState } from 'react';

export const ForensicPhotoPuzzle: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [exposure, setExposure] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [greenGain, setGreenGain] = useState<number>(100);

  // Render near-black forensic photo onto canvas so raw screenshot shows nothing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pitch dark cabin frame
    ctx.fillStyle = '#020403';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle cabin window silhouettes (barely visible)
    ctx.fillStyle = 'rgb(6, 10, 8)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(35 + i * 75, 25, 40, 55);
    }

    // Hidden passenger note in ultra-low RGB values (3, 6, 4) — invisible at 100% exposure
    ctx.fillStyle = 'rgb(3, 6, 4)';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('PASSCODE: FLASH412', 28, 120);

    ctx.font = '12px monospace';
    ctx.fillText('04:12 AM // SEAT 12 REFLECTION', 55, 148);
  }, []);

  // Compute CSS filter values from sliders
  const filterStyle = `brightness(${exposure}%) contrast(${contrast}%) saturate(${greenGain}%)`;

  return (
    <div className="bg-[#030a06] border border-emerald-500/35 rounded-xl p-5 space-y-4 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-emerald-500/20 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            ITEM #3 &bull; FORENSIC IMAGE ENHANCER
          </span>
          <h4 className="text-sm font-bold text-white font-mono">
            4:12 AM Blackout Cabin Photograph
          </h4>
        </div>
        <span className="text-[10px] font-mono text-emerald-400/80 px-2 py-1 rounded bg-black border border-emerald-500/30">
          RAW BLACKOUT CAPTURE
        </span>
      </div>

      {/* Canvas Viewport */}
      <div className="bg-black border border-emerald-500/30 rounded-xl p-3 flex justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          width={360}
          height={175}
          style={{ filter: filterStyle }}
          className="rounded-lg max-w-full transition-all duration-100 select-none pointer-events-none"
        />
      </div>

      {/* Forensic Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-black/70 border border-emerald-500/20 rounded-xl p-4 font-mono text-xs">
        <div className="space-y-1.5">
          <div className="flex justify-between text-emerald-300">
            <span>EXPOSURE</span>
            <span>{exposure}%</span>
          </div>
          <input
            type="range"
            min={100}
            max={900}
            step={25}
            value={exposure}
            onChange={(e) => setExposure(Number(e.target.value))}
            className="w-full accent-emerald-400 cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-emerald-300">
            <span>CONTRAST</span>
            <span>{contrast}%</span>
          </div>
          <input
            type="range"
            min={100}
            max={600}
            step={25}
            value={contrast}
            onChange={(e) => setContrast(Number(e.target.value))}
            className="w-full accent-emerald-400 cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-emerald-300">
            <span>NIGHT GAIN</span>
            <span>{greenGain}%</span>
          </div>
          <input
            type="range"
            min={100}
            max={400}
            step={25}
            value={greenGain}
            onChange={(e) => setGreenGain(Number(e.target.value))}
            className="w-full accent-emerald-400 cursor-pointer"
          />
        </div>
      </div>

      <p className="text-[11px] font-mono text-slate-400">
        Boost Exposure &amp; Contrast above 500% to recover the hidden reflection in the blackout photo.
      </p>
    </div>
  );
};
