import { useRef, useState, useCallback, useEffect } from "react";
import { Camera, X, SwitchCamera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  disabled?: boolean;
}

export function CameraCapture({ onCapture, disabled }: CameraCaptureProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);
    setIsLoading(true);
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Camera access failed";
      if (message.includes("NotAllowed") || message.includes("Permission")) {
        setError(t("cameraPermissionDenied"));
      } else if (message.includes("NotFound") || message.includes("Device")) {
        setError(t("cameraNotFound"));
      } else {
        setError(t("cameraError"));
      }
    } finally {
      setIsLoading(false);
    }
  }, [facingMode, stopCamera, t]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, startCamera, stopCamera]);

  const switchCamera = useCallback(() => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  }, []);

  useEffect(() => {
    if (isOpen && !isLoading) {
      startCamera();
    }
  }, [facingMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `camera-capture-${Date.now()}.jpg`, {
            type: "image/jpeg",
          });
          onCapture(file);
          setIsOpen(false);
        }
      },
      "image/jpeg",
      0.92
    );
  }, [onCapture]);

  const openCamera = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeCamera = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Check if camera is available
  const [hasCamera, setHasCamera] = useState(true);
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.mediaDevices) {
      navigator.mediaDevices
        .enumerateDevices()
        .then((devices) => {
          const videoDevices = devices.filter((d) => d.kind === "videoinput");
          setHasCamera(videoDevices.length > 0);
        })
        .catch(() => setHasCamera(false));
    } else {
      setHasCamera(false);
    }
  }, []);

  if (!hasCamera) {
    return null;
  }

  return (
    <>
      {/* Camera button */}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={openCamera}
        disabled={disabled}
        className="h-9 gap-2 rounded-xl"
      >
        <Camera className="size-4" />
        <span className="hidden sm:inline">{t("cameraButton")}</span>
      </Button>

      {/* Camera modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
          <div className="relative flex h-full w-full flex-col">
            {/* Header */}
            <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent p-4">
              <h2 className="text-lg font-semibold text-white">{t("cameraTitle")}</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={closeCamera}
                className="size-10 rounded-full text-white hover:bg-white/20"
              >
                <X className="size-5" />
              </Button>
            </div>

            {/* Video feed */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden">
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="size-8 animate-spin text-white" />
                </div>
              )}
              {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <Camera className="mb-4 size-12 text-white/50" />
                  <p className="text-sm text-white/80">{error}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={startCamera}
                    className="mt-4"
                  >
                    {t("cameraTryAgain")}
                  </Button>
                </div>
              )}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={cn(
                  "h-full w-full object-cover",
                  (isLoading || error) && "opacity-0"
                )}
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Viewfinder overlay */}
              {!isLoading && !error && (
                <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/30 sm:inset-16" />
              )}
            </div>

            {/* Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6 pb-safe">
              <div className="flex items-center justify-center gap-6">
                {/* Switch camera */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={switchCamera}
                  disabled={isLoading || !!error}
                  className="size-12 rounded-full text-white hover:bg-white/20"
                >
                  <SwitchCamera className="size-6" />
                </Button>

                {/* Capture button */}
                <button
                  type="button"
                  onClick={capturePhoto}
                  disabled={isLoading || !!error}
                  className="flex size-20 items-center justify-center rounded-full border-4 border-white bg-white/20 transition-all hover:bg-white/30 active:scale-95 disabled:opacity-50"
                >
                  <div className="size-16 rounded-full bg-white" />
                </button>

                {/* Spacer for alignment */}
                <div className="size-12" />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
