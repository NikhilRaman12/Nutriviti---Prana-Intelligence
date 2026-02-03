
import React from 'react';
import { NutritionInsight } from '../types';
import { COLORS } from '../constants';

interface Props {
  insight: NutritionInsight;
  onSelectBreath: () => void;
}

const InsightCard: React.FC<Props> = ({ insight, onSelectBreath }) => {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-sage p-4 text-white flex justify-between items-center">
        <div>
          <h4 className="font-bold text-lg">{insight.foodName}</h4>
          <p className="text-xs opacity-80 uppercase tracking-widest font-semibold">{insight.portion}</p>
        </div>
        <div className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-xs font-bold">
          Digestibility: {insight.digestibility}
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-4 gap-2 mb-6">
          <div className="text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Carbs</p>
            <p className="font-bold">{insight.macros.carbs}g</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Protein</p>
            <p className="font-bold">{insight.macros.protein}g</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Fats</p>
            <p className="font-bold">{insight.macros.fats}g</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase">Kcal</p>
            <p className="font-bold">{insight.macros.calories}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h5 className="text-xs font-bold text-sage uppercase tracking-wider mb-1">Nutrition Intelligence</h5>
            <p className="text-sm text-gray-600 leading-relaxed">{insight.reasoning}</p>
          </div>

          <div className="p-4 bg-terracotta bg-opacity-5 rounded-2xl border border-terracotta border-opacity-10">
            <h5 className="text-xs font-bold text-terracotta uppercase tracking-wider mb-1">Prana Recommendation</h5>
            <p className="text-sm text-gray-700 leading-relaxed mb-3">{insight.breathRecommendation}</p>
            <button 
              onClick={onSelectBreath}
              className="w-full py-2 bg-terracotta text-white rounded-xl text-xs font-bold hover:shadow-md transition-shadow"
            >
              Start Breathing Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsightCard;
