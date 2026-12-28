import { useEffect, useRef, useState } from 'react';
import { Camera, X, RefreshCw, Check, RotateCcw, Upload } from 'lucide-react';

export default function CameraCaptureModal({ open, onClose, onCapture, onFallbackFile }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [facingMode, setFacingMode] = useState('environment');
  const [previewUrl, setPreviewUrl] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [loading, setLoading] = useState(true);

  function stopStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  useEffect(() => {
    if (!open || previewUrl) return;
    let cancelled = false;

    async function startCamera() {
      setLoading(true);
      setCameraError('');
      stopStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Browser ini belum mendukung kamera langsung di dalam halaman. Gunakan tombol Buka Kamera HP di bawah.'
        );
        setLoading(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            'Izin kamera ditolak atau kamera sedang dipakai aplikasi lain. Izinkan akses kamera atau pakai tombol Buka Kamera HP.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [open, facingMode, previewUrl]);

  if (!open) return null;

  function handleSnap() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const maxW = 800;
    const scale = Math.min(1, maxW / video.videoWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    stopStream();
    setPreviewUrl(dataUrl);
  }

  function handleConfirm() {
    if (!previewUrl) return;
    onCapture(previewUrl);
    setPreviewUrl('');
    stopStream();
    onClose();
  }

  function handleClose() {
    setPreviewUrl('');
    setCameraError('');
    stopStream();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-xs">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-purple-300" />
            <span className="text-sm font-bold">Ambil Foto Kamar Kost</span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Camera / Preview Area */}
        <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-black">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Hasil foto kamera"
              className="h-full w-full object-cover"
            />
          ) : cameraError ? (
            <div className="space-y-3 p-6 text-center">
              <p className="text-xs leading-relaxed text-amber-200">{cameraError}</p>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#5B21B6] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#4C1D95]">
                <Upload className="h-4 w-4" />
                Buka Kamera HP / Galeri
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    onFallbackFile(e);
                    handleClose();
                  }}
                  className="hidden"
                />
              </label>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              {loading && (
                <span className="absolute rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white">
                  Membuka kamera...
                </span>
              )}
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 p-4">
          {previewUrl ? (
            <>
              <button
                type="button"
                onClick={() => setPreviewUrl('')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
                Ulangi Foto
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600"
              >
                <Check className="h-4 w-4" />
                Pakai Foto Ini
              </button>
            </>
          ) : (
            !cameraError && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'))
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/20"
                >
                  <RefreshCw className="h-4 w-4" />
                  Balik
                </button>
                <button
                  type="button"
                  onClick={handleSnap}
                  disabled={loading}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#5B21B6] py-2.5 text-sm font-extrabold text-white shadow-lg hover:bg-[#4C1D95] disabled:opacity-50"
                >
                  <Camera className="h-5 w-5" />
                  Jepret Foto
                </button>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
