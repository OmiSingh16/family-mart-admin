'use client';

import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import { X, Camera, Loader2, Zap } from 'lucide-react';

interface Props {
  onDetected: (barcode: string) => void;
  onClose: () => void;
}

export function BarcodeScanner({ onDetected, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);
  const [lastScanned, setLastScanned] = useState<string | null>(null);

  useEffect(() => {
    let reader: BrowserMultiFormatReader | null = null;
    let mounted = true;

    async function startScanner() {
      try {
        reader = new BrowserMultiFormatReader();

        // Get available video devices
        const devices = await BrowserMultiFormatReader.listVideoInputDevices();

        if (!devices || devices.length === 0) {
          setError('No camera found on this device');
          setStarting(false);
          return;
        }

        // Prefer back camera on mobile
        const backCamera = devices.find(
          (d) =>
            d.label.toLowerCase().includes('back') ||
            d.label.toLowerCase().includes('rear') ||
            d.label.toLowerCase().includes('environment')
        );
        const deviceId = backCamera?.deviceId ?? devices[0].deviceId;

        // Start decoding
        const controls = await reader.decodeFromVideoDevice(
          deviceId,
          videoRef.current!,
          (result, err) => {
            if (result && mounted) {
              const code = result.getText();

              // Debounce — avoid multiple scans of same code
              if (code === lastScanned) return;
              setLastScanned(code);

              // Vibrate if supported
              if (navigator.vibrate) {
                navigator.vibrate(100);
              }

              // Beep
              try {
                const audioContext = new (window.AudioContext ||
                  (window as any).webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gain = audioContext.createGain();
                oscillator.connect(gain);
                gain.connect(audioContext.destination);
                oscillator.frequency.value = 800;
                gain.gain.value = 0.1;
                oscillator.start();
                setTimeout(() => {
                  oscillator.stop();
                  audioContext.close();
                }, 100);
              } catch {}

              onDetected(code);
            }
          }
        );

        controlsRef.current = controls;
        if (mounted) setStarting(false);
      } catch (err: any) {
        console.error('Scanner error:', err);
        if (mounted) {
          if (err.name === 'NotAllowedError') {
            setError('Camera permission denied. Please allow camera access.');
          } else if (err.name === 'NotFoundError') {
            setError('No camera found.');
          } else {
            setError('Failed to start camera. Try again.');
          }
          setStarting(false);
        }
      }
    }

    startScanner();

    return () => {
      mounted = false;
      if (controlsRef.current) {
        controlsRef.current.stop();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClose = () => {
    if (controlsRef.current) {
      controlsRef.current.stop();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Top bar */}
      <div className="flex items-center justify-between bg-black/80 p-4 text-white">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          <span className="font-semibold">Scan Barcode</span>
        </div>
        <button
          onClick={handleClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
          aria-label="Close scanner"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Camera view */}
      <div className="relative flex-1">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          playsInline
          muted
        />

        {/* Scanning frame overlay */}
        {!starting && !error && (
          <>
            {/* Dark overlay with cutout */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-64 w-80">
                {/* Corner brackets */}
                <div className="absolute -left-1 -top-1 h-8 w-8 border-l-4 border-t-4 border-emerald-400" />
                <div className="absolute -right-1 -top-1 h-8 w-8 border-r-4 border-t-4 border-emerald-400" />
                <div className="absolute -bottom-1 -left-1 h-8 w-8 border-b-4 border-l-4 border-emerald-400" />
                <div className="absolute -bottom-1 -right-1 h-8 w-8 border-b-4 border-r-4 border-emerald-400" />

                {/* Scanning line */}
                <div className="absolute left-0 right-0 top-0 h-0.5 animate-[scanline_2s_ease-in-out_infinite] bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              </div>
            </div>
          </>
        )}

        {/* Starting state */}
        {starting && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black text-white">
            <Loader2 className="mb-4 h-10 w-10 animate-spin text-emerald-400" />
            <p className="text-sm">Starting camera...</p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black p-6 text-center text-white">
            <div className="mb-4 text-6xl">📷</div>
            <p className="mb-6 text-lg">{error}</p>
            <button
              onClick={handleClose}
              className="rounded-lg bg-white px-6 py-3 font-medium text-black transition hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* Bottom instructions */}
      {!starting && !error && (
        <div className="bg-black/80 p-4 text-center text-white">
          <div className="mb-2 flex items-center justify-center gap-2 text-sm">
            <Zap className="h-4 w-4 text-emerald-400" />
            <span>Hold the barcode inside the frame</span>
          </div>
          <p className="text-xs text-white/60">
            Position the barcode clearly and wait for auto-detection
          </p>
        </div>
      )}

      {/* Custom animation */}
      <style jsx>{`
        @keyframes scanline {
          0%,
          100% {
            top: 0;
          }
          50% {
            top: 100%;
          }
        }
      `}</style>
    </div>
  );
}