import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Checkpoint } from '../../types/gameplay';

interface AdminQRPostersTabProps {
  checkpoints: Checkpoint[];
}

export const AdminQRPostersTab: React.FC<AdminQRPostersTabProps> = ({ checkpoints }) => {
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const published = checkpoints.filter((cp) => cp.status === 'published');

  useEffect(() => {
    let mounted = true;
    const generateAll = async () => {
      const map: Record<string, string> = {};
      for (const cp of published) {
        const token = cp.qrToken || cp.code;
        const url = `${origin}/team/checkin?code=${encodeURIComponent(token)}`;
        try {
          map[cp._id] = await QRCode.toDataURL(url, {
            width: 320,
            margin: 2,
            color: { dark: '#000000', light: '#ffffff' },
          });
        } catch {
          // Skip on error
        }
      }
      // Also generate 7th Final Gate QR (AB1 Auditorium 2)
      try {
        const finalUrl = `${origin}/team/checkin?code=${encodeURIComponent('VX1998-AB1')}`;
        map['FINAL-AB1'] = await QRCode.toDataURL(finalUrl, {
          width: 320,
          margin: 2,
          color: { dark: '#000000', light: '#ffffff' },
        });
      } catch {
        // Skip on error
      }
      if (mounted) setQrImages(map);
    };
    void generateAll();
    return () => {
      mounted = false;
    };
  }, [checkpoints, origin]);

  return (
    <div className="space-y-6">
      <div className="bg-[#0c120f] border border-white/10 rounded-lg p-5 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-lg font-bold text-white">Printable Flight VX1998 Case Plates</h2>
          <p className="text-xs font-mono text-slate-400">
            Print and laminate these A4 Case Plates. Scanning with Google Lens or entering the Station Code starts the team&apos;s clock and unlocks their Group (A–F) puzzle.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-black uppercase tracking-wider cursor-pointer"
        >
          Print All Case Plates
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {published.map((cp) => {
          const token = cp.qrToken || cp.code;
          const checkinUrl = `${origin}/team/checkin?code=${encodeURIComponent(token)}`;
          return (
            <div
              key={cp._id}
              className="bg-white text-slate-950 rounded-lg border-4 border-slate-900 p-6 space-y-4 text-center break-inside-avoid"
            >
              <div className="border-b-2 border-slate-900 pb-3">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-700">
                  CIPHERX // FLIGHT VX1998 CASE PLATE
                </p>
                <h3 className="text-2xl font-black tracking-tight mt-1">{cp.zoneName || cp.title}</h3>
                <p className="text-xs font-mono text-slate-600 mt-0.5">
                  TIME CAP: {cp.timeCapMinutes || 8} MIN
                </p>
              </div>

              <div className="flex justify-center py-2">
                {qrImages[cp._id] ? (
                  <img
                    src={qrImages[cp._id]}
                    alt={`QR for ${cp.code}`}
                    className="w-56 h-56 border border-slate-300"
                  />
                ) : (
                  <div className="w-56 h-56 bg-slate-100 flex items-center justify-center font-mono text-xs text-slate-500">
                    Generating QR...
                  </div>
                )}
              </div>

              <div className="bg-slate-900 text-white rounded p-3.5 space-y-1 font-mono">
                <p className="text-[10px] text-emerald-400 uppercase tracking-widest">
                  STATION CODE (MANUAL BACKUP)
                </p>
                <p className="text-xl font-black tracking-widest">{token}</p>
              </div>

              <div className="bg-slate-100 rounded p-2.5 space-y-1 font-mono text-xs">
                <p className="font-bold text-slate-900">
                  SCAN WITH GOOGLE LENS OR PHONE CAMERA
                </p>
                <p className="text-[9px] text-slate-500 break-all">{checkinUrl}</p>
              </div>
            </div>
          );
        })}

        {/* 7th Final Gate QR Poster (AB1 Auditorium 2) */}
        <div className="bg-white text-slate-950 rounded-lg border-4 border-amber-600 p-6 space-y-4 text-center break-inside-avoid">
          <div className="border-b-2 border-slate-900 pb-3">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-amber-700">
              CIPHERX // FLIGHT VX1998 FINAL GATE PLATE
            </p>
            <h3 className="text-2xl font-black tracking-tight mt-1">
              AB1 Auditorium 2 &mdash; Final Gate
            </h3>
            <p className="text-xs font-mono text-slate-600 mt-0.5">
              FINAL DESTINATION CHECK-IN (AFTER ALL 6 SHARDS)
            </p>
          </div>

          <div className="flex justify-center py-2">
            {qrImages['FINAL-AB1'] ? (
              <img
                src={qrImages['FINAL-AB1']}
                alt="QR for VX1998-AB1"
                className="w-56 h-56 border border-slate-300"
              />
            ) : (
              <div className="w-56 h-56 bg-slate-100 flex items-center justify-center font-mono text-xs text-slate-500">
                Generating QR...
              </div>
            )}
          </div>

          <div className="bg-slate-900 text-white rounded p-3.5 space-y-1 font-mono">
            <p className="text-[10px] text-amber-400 uppercase tracking-widest">
              FINAL GATE CODE (MANUAL BACKUP)
            </p>
            <p className="text-xl font-black tracking-widest">VX1998-AB1</p>
          </div>

          <div className="bg-slate-100 rounded p-2.5 space-y-1 font-mono text-xs">
            <p className="font-bold text-slate-900">
              SCAN WITH GOOGLE LENS OR PHONE CAMERA
            </p>
            <p className="text-[9px] text-slate-500 break-all">
              {`${origin}/team/checkin?code=VX1998-AB1`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
