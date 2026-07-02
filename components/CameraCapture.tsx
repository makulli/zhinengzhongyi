import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, RefreshCw, X } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [error, setError] = useState<string>('');

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode }
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setError('');
    } catch (err) {
      console.error("Camera Access Error:", err);
      setError("无法访问摄像头，请检查权限。");
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Get base64 string (remove data prefix for Gemini)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
        
        // Stop stream
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      }
    }
  };

  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
      {error ? (
        <div className="text-white p-6 text-center">
          <p className="mb-4">{error}</p>
          <button onClick={onClose} className="px-4 py-2 bg-tcm-600 rounded">关闭</button>
        </div>
      ) : (
        <>
          <div className="relative w-full h-full max-w-lg bg-black flex items-center justify-center overflow-hidden">
             {/* Overlay Guidelines */}
            <div className="absolute inset-0 z-10 pointer-events-none border-2 border-white/20 m-8 rounded-3xl flex items-center justify-center">
               <p className="text-white/50 text-sm font-sans bg-black/40 px-3 py-1 rounded-full">请将拍摄主体置于此处</p>
            </div>

            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* Controls */}
          <div className="absolute bottom-0 w-full p-8 flex justify-between items-center bg-gradient-to-t from-black/80 to-transparent z-20">
            <button 
              onClick={onClose}
              className="p-4 rounded-full bg-white/10 backdrop-blur text-white hover:bg-white/20 transition"
            >
              <X size={24} />
            </button>
            
            <button 
              onClick={handleCapture}
              className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center hover:scale-105 transition active:scale-95 bg-white/20 backdrop-blur-sm"
            >
              <div className="w-16 h-16 bg-white rounded-full" />
            </button>

            <button 
              onClick={switchCamera}
              className="p-4 rounded-full bg-white/10 backdrop-blur text-white hover:bg-white/20 transition"
            >
              <RefreshCw size={24} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};