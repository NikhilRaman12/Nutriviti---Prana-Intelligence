
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import NutritionTracker from './components/NutritionTracker';
import BreathPacer from './components/BreathPacer';
import VoiceInterface from './components/VoiceInterface';
import ImageAnalyzer from './components/ImageAnalyzer';
import { BREATH_EXERCISES } from './constants';
import { getPresenceIntelligence } from './services/geminiService';
import { PresenceState } from './types';

function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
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

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PresenceState | null>(null);
  const [selectedPillar, setSelectedPillar] = useState<string | null>(null);
  const [activeExercise, setActiveExercise] = useState<any>(null);
  const [processingImage, setProcessingImage] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const lastPlayedAudioRef = useRef<string | null>(null);
  const initialFetchTriggered = useRef(false);

  const playAudio = async (base64: string) => {
    // Prevent same audio from playing twice
    if (!base64 || lastPlayedAudioRef.current === base64) return;
    lastPlayedAudioRef.current = base64;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      // Stop current sound for immediate clarity on new update
      if (currentSourceRef.current) {
        try { currentSourceRef.current.stop(); } catch(e) {}
      }

      const bytes = decode(base64);
      const buffer = await decodeAudioData(bytes, audioContextRef.current, 24000, 1);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      currentSourceRef.current = source;
      source.start();
    } catch (e) {
      console.warn("Audio clarity sequence deferred.");
    }
  };

  const fetchIntelligence = async (input: any = null) => {
    setLoading(true);
    if (input?.mimeType?.startsWith('image/')) setProcessingImage(true);
    
    const result = await getPresenceIntelligence(
      input, 
      (partial) => {
        // Only trigger playback if audio data is present in the update
        if (partial.audioGuidanceBase64) {
          playAudio(partial.audioGuidanceBase64);
        }
        
        setData(prev => ({
          ...(prev || { score: 0, label: "Analyzing...", subScores: { food: 0, breath: 0, mind: 0 }, pillars: {} as any }),
          ...partial,
        }));
      },
      data || {}
    );

    if (result) {
      setData(prev => ({ ...prev, ...result }));
    }
    
    setLoading(false);
    setProcessingImage(false);
  };

  useEffect(() => {
    // Prevent double-fetch in React StrictMode to avoid "echo" from initial sound
    if (initialFetchTriggered.current) return;
    initialFetchTriggered.current = true;
    
    fetchIntelligence();
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFBF7] p-6 text-center">
        <div className="w-16 h-16 border-2 border-[#4A614C]/10 border-t-[#4A614C] rounded-full animate-spin mb-8"></div>
        <p className="text-[10px] font-bold uppercase tracking-[0.6em] text-[#4A614C] animate-pulse">Establishing Holistic Alignment</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-[#FDFBF7] pb-32 overflow-x-hidden">
      <Header />
      
      <main className="w-full max-w-5xl px-6 py-4 flex flex-col gap-12">
        
        {/* HERO: PRESENCE INDEX */}
        <section className="text-center space-y-8 py-10">
          <div className="relative inline-block">
            <div className={`w-56 h-56 rounded-full flex items-center justify-center bg-white shadow-2xl transition-all duration-1000 presence-glow ring-8 ring-[#FDFBF7] relative z-10 ${loading ? 'scale-95 opacity-80' : 'scale-100'}`}>
               <div className="text-center">
                  <span className="text-7xl font-bold text-[#4A614C] tracking-tighter transition-all duration-300">{data?.score ?? 0}</span>
                  <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-gray-300">Presence Index</p>
                  
                  {/* SUB-SCORE BREAKDOWN */}
                  <div className="mt-2 flex justify-center gap-2">
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] font-bold text-sage-light">F</span>
                      <span className="text-[10px] font-bold">{data?.subScores?.food || 0}</span>
                    </div>
                    <div className="w-px h-6 bg-gray-100 mt-1"></div>
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] font-bold text-sage-light">B</span>
                      <span className="text-[10px] font-bold">{data?.subScores?.breath || 0}</span>
                    </div>
                    <div className="w-px h-6 bg-gray-100 mt-1"></div>
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] font-bold text-sage-light">M</span>
                      <span className="text-[10px] font-bold">{data?.subScores?.mind || 0}</span>
                    </div>
                  </div>
               </div>
            </div>
            <div className="absolute inset-0 rounded-full bg-[#4A614C]/5 animate-pulse scale-110 z-0"></div>
            {(processingImage || (loading && data)) && (
              <div className="absolute -inset-2 rounded-full border-[3px] border-[#4A614C] border-t-transparent animate-spin z-20"></div>
            )}
          </div>

          <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <h2 className="serif italic text-5xl text-[#1A1D1D]">{data?.label || "Calibrating..."}</h2>
            
            <div className="flex flex-col items-center gap-3">
               <button 
                 onClick={() => setShowExplanation(!showExplanation)}
                 className="group flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 border border-gray-100 hover:border-[#4A614C]/30 transition-all shadow-sm"
               >
                 <span className="w-1.5 h-1.5 rounded-full bg-[#4A614C]/40"></span>
                 <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 group-hover:text-[#4A614C]">View Reasoning</p>
                 <svg className={`w-3 h-3 text-gray-400 transition-transform ${showExplanation ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
               </button>

               {/* REFINED DISCLAIMER: Subtly positioned and visible only when reasoning is active */}
               {data?.explanation && (
                 <p className="text-[9px] text-gray-400 font-medium px-4 opacity-70 max-w-sm mt-1 leading-relaxed">
                   Insights reflect performance-oriented physiological reasoning, not medical diagnosis or treatment.
                 </p>
               )}
               
               {/* EXPANDABLE REASONING CARD */}
               {showExplanation && data?.explanation && (
                 <div className="max-w-md mt-2 animate-in zoom-in-95 duration-300">
                   <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-xl">
                     <p className="text-xs text-gray-600 font-medium italic leading-relaxed">
                       {data.explanation}
                     </p>
                   </div>
                 </div>
               )}
               
               {!data?.explanation && (
                 <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-gray-300">Precision Protocol Active</p>
               )}
            </div>
          </div>
        </section>

        {/* INTERACTION: VOICE AND INPUT */}
        <section className="flex flex-col gap-10">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              <div className="flex flex-col gap-6">
                <VoiceInterface onInput={fetchIntelligence} loading={loading} />
                <ImageAnalyzer onImage={fetchIntelligence} loading={loading} />
              </div>
              <div className="flex flex-col gap-8 h-full">
                 <div className="flex-1 p-8 bg-white rounded-[48px] shadow-sm border border-gray-100 flex flex-col justify-center">
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-300 mb-4">Context Update</p>
                    <NutritionTracker onInput={fetchIntelligence} loading={loading} />
                 </div>
              </div>
           </div>
        </section>

        {/* THREE PILLARS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {['food', 'breath', 'mind'].map((key) => {
            const pillar = data?.pillars?.[key as keyof typeof data.pillars];
            const isActive = selectedPillar === key;
            const subScore = data?.subScores?.[key as keyof typeof data.subScores] || 0;
            const maxScore = key === 'food' ? 40 : 30;
            
            return (
              <button
                key={key}
                onClick={() => setSelectedPillar(isActive ? null : key)}
                className={`group p-10 rounded-[48px] text-center transition-all duration-500 border-2 ${
                  isActive 
                  ? 'bg-white shadow-2xl border-[#4A614C] -translate-y-3' 
                  : 'bg-white/40 border-transparent hover:border-[#4A614C]/20 hover:bg-white shadow-sm'
                }`}
              >
                <div className="flex flex-col items-center gap-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 shadow-inner ${isActive ? 'bg-[#4A614C] text-white scale-110' : 'bg-[#F2F0EB] text-[#4A614C]'}`}>
                    {key === 'food' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><path d="M6 1v3M10 1v3M14 1v3"/></svg>}
                    {key === 'breath' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20"/></svg>}
                    {key === 'mind' && <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a10 10 0 1 0 10 10 10 10 0 0 0-10-10z"/><circle cx="12" cy="12" r="4"/></svg>}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-300">{key}</p>
                    <p className={`text-xl font-bold tracking-tight transition-colors ${isActive ? 'text-[#4A614C]' : 'text-[#1A1D1D]'}`}>
                      {pillar?.state || "Calibrating"}
                    </p>
                    <div className="text-[10px] font-bold text-sage mt-2">
                       {subScore} / {maxScore}
                    </div>
                  </div>
                </div>
              </button>
            )
          })}
        </section>

        {selectedPillar && (
          <section className="bg-white p-14 rounded-[64px] shadow-2xl animate-in slide-in-from-bottom-10 duration-700 relative border border-gray-100/50 overflow-hidden">
            <div className="absolute top-0 left-0 w-3 h-full bg-[#4A614C]"></div>
            <button onClick={() => setSelectedPillar(null)} className="absolute top-10 right-10 p-4 text-gray-200 hover:text-[#1A1D1D] transition-colors bg-[#F2F0EB] rounded-full shadow-sm">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
            
            <div className="space-y-16">
              <div className="space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#4A614C]">Intelligence Protocol</span>
                <h3 className="serif text-5xl text-[#1A1D1D] capitalize">{selectedPillar} Analysis</h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
                <div className="space-y-4">
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.3em]">Signal Origin</h4>
                  <p className="text-[#1A1D1D] text-lg leading-relaxed font-medium">{data?.pillars?.[selectedPillar as keyof typeof data.pillars]?.details.whatWeSee}</p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.3em]">Performance Impact</h4>
                  <p className="text-gray-600 text-lg leading-relaxed font-medium">{data?.pillars?.[selectedPillar as keyof typeof data.pillars]?.details.whyItMatters}</p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[11px] font-bold text-[#4A614C] uppercase tracking-[0.3em]">Protocol Adjustment</h4>
                  <p className="text-[#4A614C] text-xl leading-relaxed font-bold italic underline decoration-[#8BA18E]/30 decoration-4 underline-offset-8">
                    {data?.pillars?.[selectedPillar as keyof typeof data.pillars]?.details.oneGentleAction}
                  </p>
                </div>
              </div>

              {selectedPillar === 'food' && data?.pillars.food.macros && (
                 <div className="flex flex-wrap gap-12 p-10 bg-[#F2F0EB]/30 rounded-[48px] border border-[#F2F0EB]">
                    {Object.entries(data.pillars.food.macros).map(([k, v]) => (
                      <div key={k} className="flex flex-col">
                         <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-2">{k}</p>
                         <p className="text-3xl font-bold text-[#1A1D1D]">{v}<span className="text-xs ml-1 text-gray-300 font-medium">{k === 'calories' ? 'kcal' : 'g'}</span></p>
                      </div>
                    ))}
                 </div>
              )}

              {selectedPillar === 'breath' && (
                <button 
                  onClick={() => setActiveExercise(BREATH_EXERCISES[data?.pillars.breath.suggestedExerciseIndex || 0])}
                  className="w-full py-8 bg-[#4A614C] text-white rounded-[32px] font-bold hover:shadow-2xl hover:shadow-[#4A614C]/30 transition-all flex items-center justify-center gap-6 text-xl tracking-wide group"
                >
                  <svg className="group-hover:rotate-90 transition-transform duration-500" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><path d="M12 8l4 4-4 4M8 12h8"/></svg>
                  Sync Respiratory Rhythm
                </button>
              )}
            </div>
          </section>
        )}

      </main>

      {activeExercise && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-[#1A1D1D]/95 backdrop-blur-3xl">
           <div className="w-full max-w-xl animate-in zoom-in-95 duration-700">
              <button onClick={() => setActiveExercise(null)} className="mb-10 text-white/40 hover:text-white font-bold flex items-center gap-4 transition-colors tracking-[0.4em] uppercase text-[10px]">
                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                 Exit Session
              </button>
              <BreathPacer exercise={activeExercise} onComplete={() => setActiveExercise(null)} />
           </div>
        </div>
      )}

      {/* MINIMAL FOOTER: Tagline duplication removed entirely */}
      <footer className="fixed bottom-0 inset-x-0 py-6 bg-[#FDFBF7]/90 backdrop-blur-sm z-50 border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-6 flex justify-between items-center text-[8px] font-bold text-[#1A1D1D] uppercase tracking-[0.4em] opacity-30 hover:opacity-100 transition-opacity duration-300">
          <p>System Protocol: G3N-Native</p>
          <p>&copy; Nutriviti-Prana Intelligence Engine</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
