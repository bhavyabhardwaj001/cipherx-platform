import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
  expectedStationTitle?: string;
  expectedStationCode?: string;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = React.memo(({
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

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const onScanSuccessRef = useRef(onScanSuccess);

  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setScannerError(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setScannerError('Camera API unavailable. Open over HTTPS or enter the zone code manually.');
      setShowManualInput(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      await video.play();
      setIsScanning(true);

      // Scan video frames every 150ms using jsQR
      scanTimerRef.current = window.setInterval(() => {
        const v = videoRef.current;
        const canvas = canvasRef.current;
        if (!v || !canvas || v.readyState !== v.HAVE_ENOUGH_DATA) return;

        const w = v.videoWidth;
        const h = v.videoHeight;
        if (!w || !h) return;

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(v, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });

        if (code && code.data) {
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate([40, 60, 40]);
            } catch {
              // Ignore vibration errors
            }
          }
          stopCamera();
          onScanSuccessRef.current(extractQrCode(code.data));
        }
      }, 150);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Camera permission denied or unavailable.';
      setScannerError(msg);
      setShowManualInput(true);
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    void startCamera();
    return () => {
      stopCamera();
    };
  }, [isOpen, startCamera, stopCamera]);

  const extractQrCode = (raw: string): string => {
    const trimmed = raw.trim();
    try {
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        const parsed = new URL(trimmed);
        const param = parsed.searchParams.get('code');
        if (param) return param.trim();
      }
    } catch {
      // Fallback to raw payload
    }
    return trimmed;
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    stopCamera();
    onScanSuccessRef.current(extractQrCode(manualCode));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95">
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
            onClick={() => {
              stopCamera();
              onClose();
            }}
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
        <div className="relative w-full h-[300px] bg-black flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Target Reticle */}
          <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
            <div className="relative w-56 h-56 border border-[#00ff66]/35">
              <div className="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-2 border-l-2 border-[#00ff66]" />
              <div className="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-2 border-r-2 border-[#00ff66]" />
              <div className="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-2 border-l-2 border-[#00ff66]" />
              <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-2 border-r-2 border-[#00ff66]" />
              {isScanning && !scannerError && (
                <div className="absolute inset-x-0 h-0.5 bg-[#00ff66] animate-scan" />
              )}
            </div>
          </div>

          {scannerError && (
            <div className="absolute inset-0 z-20 bg-black/95 flex flex-col items-center justify-center p-6 text-center space-y-3">
              <p className="font-mono text-xs font-bold text-amber-400 uppercase">
                Camera Permission Required
              </p>
              <p className="text-xs text-slate-400 max-w-xs">{scannerError}</p>
              <button
                type="button"
                onClick={() => void startCamera()}
                className="px-4 py-2 rounded-sm bg-[#00ff66] hover:bg-emerald-400 text-black font-mono text-xs font-black uppercase cursor-pointer"
              >
                Enable Camera
              </button>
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
});
