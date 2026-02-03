
import React, { useState, useEffect, useRef } from 'react';
import { COLORS } from '../constants';
import { BreathExercise } from '../types';

interface Props {
  exercise: BreathExercise;
  onComplete: () => void;
}

const BreathPacer: React.FC<Props> = ({ exercise, onComplete }) => {
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Pause'>('Inhale');
  const [timeLeft, setTimeLeft] = useState(exercise.durationSeconds);
  const [scale, setScale] = useState(1);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    let currentPhase = 0;
    const phases = [
      { type: 'Inhale', duration: exercise.pattern.inhale, scale: 1.5 },
      { type: 'Hold', duration: exercise.pattern.hold || 0, scale: 1.5 },
      { type: 'Exhale', duration: exercise.pattern.exhale, scale: 1 },
      { type: 'Pause', duration: exercise.pattern.pause || 0, scale: 1 }
    ].filter(p => p.duration > 0);

    const runPhase = () => {
      const p = phases[currentPhase % phases.length];
      setPhase(p.type as any);
      setScale(p.scale);
      
      setTimeout(() => {
        currentPhase++;
        if (timeLeft > 0) runPhase();
      }, p.duration * 1000);
    };

    runPhase();

    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [exercise]);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-3xl shadow-sm border border-gray-100">
      <div className="text-center mb-10">
        <h3 className="text-2xl font-bold mb-2" style={{ color: COLORS.charcoal }}>{exercise.name}</h3>
        <p className="text-sm text-gray-500">{exercise.description}</p>
      </div>

      <div className="relative flex items-center justify-center w-64 h-64 mb-10">
        {/* Animated Circle */}
        <div 
          className="absolute rounded-full opacity-20 transition-all duration-[4s] ease-in-out"
          style={{ 
            backgroundColor: COLORS.sage,
            width: `${scale * 100}%`,
            height: `${scale * 100}%`
          }}
        />
        <div className="z-10 text-center">
          <p className="text-3xl font-bold tracking-tight" style={{ color: COLORS.leaf }}>{phase}</p>
          <p className="text-gray-400 font-medium">{timeLeft}s remaining</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 w-full">
        <div className="bg-stone p-4 rounded-xl">
          <p className="text-xs font-bold uppercase text-gray-400 mb-2">Science Insight</p>
          <p className="text-sm text-gray-700">{exercise.benefits}</p>
        </div>
      </div>
    </div>
  );
};

export default BreathPacer;
