
import React, { useState } from 'react';
import { whisperAudio } from '../services/geminiService';

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const WhisperButton: React.FC<{ text: string }> = ({ text }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const playWhisper = async () => {
    if (isPlaying || !text) return;
    setIsPlaying(true);
    try {
      const base64 = await whisperAudio(text);
      if (base64) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const bytes = decode(base64);
        const buffer = await decodeAudioData(bytes, audioCtx, 24000, 1);

        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.onended = () => setIsPlaying(false);
        source.start();
      } else {
        setIsPlaying(false);
      }
    } catch (err) {
      console.error("Playback failed", err);
      setIsPlaying(false);
    }
  };

  return (
    <button
      onClick={playWhisper}
      className={`fixed bottom-8 right-8 w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-500 z-[100] ${isPlaying ? 'bg-terracotta scale-110' : 'bg-sage hover:scale-105'}`}
      aria-label="Activate Whisper Intelligence"
    >
      {isPlaying ? (
        <div className="flex gap-1 items-end h-4">
          <div className="w-1 bg-white animate-pulse h-full"></div>
          <div className="w-1 bg-white animate-pulse delay-75 h-2"></div>
          <div className="w-1 bg-white animate-pulse delay-150 h-3"></div>
        </div>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
      )}
    </button>
  );
};

export default WhisperButton;
