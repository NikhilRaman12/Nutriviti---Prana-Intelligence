
import React, { useState, useRef } from 'react';

interface Props {
  onImage: (input: { data: string; mimeType: string }) => void;
  loading: boolean;
}

const ImageAnalyzer: React.FC<Props> = ({ onImage, loading }) => {
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      alert("Camera access denied. Please use the upload option.");
      setShowCamera(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context?.drawImage(videoRef.current, 0, 0);
      
      const dataUrl = canvasRef.current.toDataURL('image/jpeg');
      const base64 = dataUrl.split(',')[1];
      
      onImage({ data: base64, mimeType: 'image/jpeg' });
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setShowCamera(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      onImage({ data: base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full">
      <div className="flex gap-4">
        <button 
          onClick={startCamera}
          disabled={loading}
          className="flex-1 flex flex-col items-center justify-center gap-3 p-8 bg-white rounded-[32px] border-2 border-gray-100 hover:border-sage transition-all shadow-sm group"
        >
          <div className="w-12 h-12 rounded-full bg-sage/10 text-sage flex items-center justify-center group-hover:bg-sage group-hover:text-white transition-all">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Meal Scan</span>
        </button>

        <label className="flex-1 flex flex-col items-center justify-center gap-3 p-8 bg-white rounded-[32px] border-2 border-gray-100 hover:border-sage transition-all shadow-sm cursor-pointer group">
          <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={loading} />
          <div className="w-12 h-12 rounded-full bg-stone text-gray-400 flex items-center justify-center group-hover:bg-sage group-hover:text-white transition-all">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Upload Meal</span>
        </label>
      </div>

      {showCamera && (
        <div className="fixed inset-0 z-[600] bg-charcoal/90 backdrop-blur-xl flex flex-col items-center justify-center p-6">
          <div className="relative w-full max-w-lg aspect-[3/4] rounded-[48px] overflow-hidden shadow-2xl border-4 border-white/10 bg-black">
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted></video>
            <div className="absolute inset-x-0 bottom-12 flex justify-center gap-8">
              <button onClick={stopCamera} className="w-16 h-16 rounded-full bg-white/10 text-white flex items-center justify-center backdrop-blur-md">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
              <button onClick={capturePhoto} className="w-20 h-20 rounded-full bg-white flex items-center justify-center p-1 shadow-2xl scale-110 active:scale-95 transition-transform">
                <div className="w-full h-full rounded-full border-4 border-sage/20"></div>
              </button>
            </div>
            <div className="absolute top-8 inset-x-0 text-center">
              <span className="px-4 py-2 bg-black/40 text-white text-[10px] font-bold uppercase tracking-widest rounded-full backdrop-blur-md">Position Meal Clearly</span>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
      )}
    </div>
  );
};

export default ImageAnalyzer;
