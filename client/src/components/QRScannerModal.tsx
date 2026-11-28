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

  useEffect(() => {
    if (!isOpen) return;

    let mounted = true;
    const scannerId = 'cipherx-qr-reader';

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
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            if (mounted) {
              // Trigger haptic vibration if supported
              if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                try {
                  navigator.vibrate([40, 60, 40]);
                } catch {
                  // Ignore vibration errors
                }
              }
              stopCamera().then(() => {
                onScanSuccess(decodedText);
              });
            }
          },
          () => {
            // Frame decode error (silent frame scan)
          }
        );
        isRunningRef.current = true;
      } catch (err: unknown) {
        if (mounted) {
          setIsScanning(false);
          const msg =
            err instanceof Error ? err.message : 'Unable to access camera. Please allow camera permissions.';
          setScannerError(msg);
          setShowManualInput(true);
        }
      }
    };

    const stopCamera = async () => {
      if (scannerRef.current && isRunningRef.current) {
        try {
          await scannerRef.current.stop();
          scannerRef.current.clear();
        } catch {
          // Ignore stop errors
        } finally {
          isRunningRef.current = false;
        }
      }
    };

    // Small delay to allow modal DOM container to render
    const timer = setTimeout(() => {
      void startCamera();
    }, 150);

    return () => {
      mounted = false;
      clearTimeout(timer);
      void stopCamera();
    };
  }, [isOpen, onScanSuccess]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onScanSuccess(manualCode.trim());
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md bg-slate-950 border-2 border-emerald-500/50 rounded-2xl shadow-2xl shadow-emerald-950/50 overflow-hidden flex flex-col">
        {/* Scanner HUD Header */}
        <div className="bg-slate-900/90 border-b border-emerald-500/30 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400">
              FLIGHT 12X &bull; ZONE SCANNER
            </span>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition text-sm cursor-pointer"
          >
            &#x2715;
          </button>
        </div>

        {/* Station Target Brief */}
        <div className="px-5 py-3 bg-emerald-950/20 border-b border-emerald-900/40 text-xs font-mono text-slate-300 flex items-center justify-between">
          <span>TARGET: {expectedStationCode || 'CURRENT ZONE'}</span>
          <span className="text-emerald-400 truncate max-w-[200px]">
            {expectedStationTitle || 'Physical Checkpoint'}
          </span>
        </div>

        {/* Scanner Viewport */}
        <div className="relative w-full bg-black min-h-[300px] flex items-center justify-center overflow-hidden">
          {/* Target Reticle Graphic Overlay */}
          <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
            <div className="relative w-64 h-64 border border-emerald-500/30 rounded-lg">
              {/* Corner crosshairs */}
              <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-emerald-400" />
              <div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-emerald-400" />
              <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-emerald-400" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-emerald-400" />

              {/* Sweeping Laser Line Animation */}
              {isScanning && !scannerError && (
                <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10b981] animate-laserSweep" />
              )}
            </div>
          </div>

          {/* HTML5 QR Code Mount Node */}
          <div id="cipherx-qr-reader" className="w-full h-full min-h-[300px]" />

          {/* Camera Access Error Fallback */}
          {scannerError && (
            <div className="absolute inset-0 bg-slate-950/95 p-6 flex flex-col items-center justify-center text-center space-y-3 z-20">
              <span className="text-amber-400 text-3xl font-mono">&#9888;</span>
              <p className="text-sm font-medium text-amber-200">{scannerError}</p>
              <p className="text-xs text-slate-400">
                You can manually enter the code printed below the station QR poster.
              </p>
            </div>
          )}
        </div>

        {/* Manual Fallback Input */}
        <div className="p-5 bg-slate-900 border-t border-slate-800 space-y-3">
          {showManualInput || scannerError ? (
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <label htmlFor="manual-code-input" className="block text-xs font-mono uppercase text-slate-400 tracking-wider">
                Enter Zone Code / QR Token:
              </label>
              <div className="flex gap-2">
                <input
                  id="manual-code-input"
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="e.g. CP-01 or FLIGHT12X-CP01"
                  className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-sm placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
                />
                <button
                  type="submit"
                  disabled={!manualCode.trim()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition cursor-pointer"
                >
                  Verify
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Align camera with station poster</span>
              <button
                type="button"
                onClick={() => setShowManualInput(true)}
                className="text-emerald-400 hover:underline cursor-pointer"
              >
                Enter code manually &rarr;
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
