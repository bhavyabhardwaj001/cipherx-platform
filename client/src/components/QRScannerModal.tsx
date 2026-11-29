import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
  expectedStationTitle?: string;
  expectedStationCode?: string;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  expectedStationTitle,
  expectedStationCode,
}) => {
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);
  const onScanSuccessRef = useRef(onScanSuccess);

  // Keep latest callback in ref so timer re-renders in parent NEVER restart the camera
  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  useEffect(() => {
    if (!isOpen) return;

    let mounted = true;
    const scannerId = 'cipherx-qr-reader';

    const stopCamera = async () => {
      if (scannerRef.current && isRunningRef.current) {
        try {
          await scannerRef.current.stop();
          scannerRef.current.clear();
        } catch {
          // Ignore cleanup errors
        } finally {
          isRunningRef.current = false;
        }
      }
    };

    const startCamera = async () => {
      try {
        setScannerError(null);
        setIsScanning(true);

        const html5QrCode = new Html5Qrcode(scannerId);
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 240, height: 240 },
          },
          (decodedText) => {
            if (!mounted) return;
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              try {
                navigator.vibrate([40, 60, 40]);
              } catch {
                // Ignore vibration errors
              }
            }
            void stopCamera().then(() => {
              onScanSuccessRef.current(decodedText);
            });
          },
          () => {
            // Silent per-frame miss
          }
        );

        if (mounted) {
          isRunningRef.current = true;
        } else {
          await stopCamera();
        }
      } catch (err: unknown) {
        if (mounted) {
          setIsScanning(false);
          const msg =
            err instanceof Error ? err.message : 'Camera access blocked or unavailable.';
          setScannerError(msg);
          setShowManualInput(true);
        }
      }
    };

    const timer = setTimeout(() => {
      void startCamera();
    }, 150);

    return () => {
      mounted = false;
      clearTimeout(timer);
      void stopCamera();
    };
  }, [isOpen]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onScanSuccessRef.current(manualCode.trim());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#040906] border border-[#00ff66]/50 rounded-md overflow-hidden flex flex-col">
        {/* Top Bar */}
        <div className="bg-black border-b border-[#00ff66]/25 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-[#00ff66]" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#00ff66]">
              GATE SCANNER // {expectedStationCode || 'ZONE'}
            </span>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="px-2 py-1 text-xs font-mono text-slate-400 hover:text-white border border-slate-800 hover:border-slate-600 rounded cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Target Info */}
        <div className="px-4 py-2 bg-[#07120c] border-b border-[#00ff66]/15 text-[11px] font-mono text-slate-300 truncate">
          {expectedStationTitle || 'Physical Checkpoint Verification'}
        </div>

        {/* Camera Viewport */}
        <div className="relative w-full bg-black min-h-[290px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
            <div className="relative w-60 h-60 border border-[#00ff66]/30">
              <div className="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-2 border-l-2 border-[#00ff66]" />
              <div className="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-2 border-r-2 border-[#00ff66]" />
              <div className="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-2 border-l-2 border-[#00ff66]" />
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-2 border-r-2 border-[#00ff66]" />
              {isScanning && !scannerError && (
                <div className="absolute inset-x-0 h-0.5 bg-[#00ff66] shadow-[0_0_8px_#00ff66] animate-scan" />
              )}
            </div>
          </div>

          <div id="cipherx-qr-reader" className="w-full h-full [&>video]:object-cover" />

          {scannerError && (
            <div className="absolute inset-0 z-20 bg-black/95 flex flex-col items-center justify-center p-6 text-center space-y-2">
              <p className="font-mono text-xs font-bold text-amber-400 uppercase">
                Camera Feed Unavailable
              </p>
              <p className="text-xs text-slate-400 max-w-xs">{scannerError}</p>
            </div>
          )}
        </div>

        {/* Manual Code Entry */}
        <div className="p-4 bg-[#040906] border-t border-[#00ff66]/20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400">
              Point camera at the zone boarding pass QR
            </span>
            <button
              type="button"
              onClick={() => setShowManualInput((prev) => !prev)}
              className="text-[11px] font-mono font-bold text-[#00ff66] hover:underline cursor-pointer"
            >
              {showManualInput ? 'Hide Manual' : 'Manual Code'}
            </button>
          </div>

          {showManualInput && (
            <form onSubmit={handleManualSubmit} className="flex space-x-2">
              <input
                type="text"
                placeholder="BOARDING-PASS-..."
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                className="flex-1 px-3 py-2 rounded bg-black border border-[#00ff66]/40 text-white font-mono text-xs uppercase focus:outline-none focus:border-[#00ff66]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded bg-[#00ff66] hover:bg-emerald-400 text-black font-mono text-xs font-bold cursor-pointer"
              >
                VERIFY
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
