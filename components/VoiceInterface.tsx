
import React, { useState, useRef } from 'react';

interface Props {
  onInput: (input: { data: string; mimeType: string }) => void;
  loading: boolean;
}

const VoiceInterface: React.FC<Props> = ({ onInput, loading }) => {
  const [status, setStatus] = useState<'Idle' | 'Listening' | 'Analyzing'>('Idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        setStatus('Analyzing');
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          onInput({ data: base64, mimeType: 'audio/webm' });
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      setStatus('Listening');
    } catch (err) {
      alert("Microphone required for Voice Check-in.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
  };

  const handleClick = () => {
    if (status === 'Listening') {
      stopRecording();
    } else if (status === 'Idle' && !loading) {
      startRecording();
    }
  };

  // Reset to idle when loading turns false
  React.useEffect(() => {
    if (!loading) setStatus('Idle');
  }, [loading]);

  return (
    <button
      onClick={handleClick}
      disabled={loading && status !== 'Listening'}
      className={`relative w-full flex items-center gap-4 px-8 py-10 rounded-[48px] transition-all duration-500 border-2 ${
        status === 'Listening'
          ? 'bg-terracotta border-terracotta text-white shadow-2xl shadow-terracotta/20' 
          : status === 'Analyzing'
          ? 'bg-sage border-sage text-white animate-pulse'
          : 'bg-white border-gray-100 text-sage hover:border-sage shadow-sm'
      }`}
    >
      <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${status === 'Idle' ? 'bg-sage/10' : 'bg-white/20'}`}>
        {status === 'Analyzing' ? (
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="23"/>
            <line x1="8" y1="23" x2="16" y2="23"/>
          </svg>
        )}
      </div>
      <div className="flex flex-col items-start text-left">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">Primary Input</span>
        <span className="font-bold text-lg tracking-wide">
          {status === 'Listening' ? 'I am listening...' : status === 'Analyzing' ? 'Processing speech...' : 'Start Voice Check-in'}
        </span>
      </div>
      
      {status === 'Listening' && (
         <div className="absolute right-12 flex gap-1.5 items-end h-6">
            <div className="w-1.5 bg-white animate-bounce h-3"></div>
            <div className="w-1.5 bg-white animate-bounce h-6 delay-75"></div>
            <div className="w-1.5 bg-white animate-bounce h-4 delay-150"></div>
            <div className="w-1.5 bg-white animate-bounce h-5 delay-100"></div>
         </div>
      )}
    </button>
  );
};

export default VoiceInterface;
