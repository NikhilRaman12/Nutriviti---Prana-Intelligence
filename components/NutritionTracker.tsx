
import React, { useState } from 'react';

interface Props {
  onInput: (input: string) => void;
  loading: boolean;
}

const NutritionTracker: React.FC<Props> = ({ onInput, loading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onInput(text);
    setText('');
  };

  return (
    <form onSubmit={handleSubmit} className="relative group">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Reflection (e.g., 'Heavy lunch, focus dropping')"
        className="w-full bg-white/60 border-2 border-transparent focus:border-sage/20 px-6 py-5 rounded-full outline-none transition-all pr-14 text-sm font-medium text-charcoal shadow-sm hover:shadow-md"
        disabled={loading}
      />
      <button 
        type="submit" 
        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-sage disabled:opacity-30 hover:scale-110 transition-transform"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-sage border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
        )}
      </button>
    </form>
  );
};

export default NutritionTracker;
