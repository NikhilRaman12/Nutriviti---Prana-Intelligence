
import React from 'react';

export const COLORS = {
  sage: '#8BA18E',
  terracotta: '#C07C66',
  cream: '#FDFBF7',
  charcoal: '#2D3436',
  stone: '#F2F0EB',
  leaf: '#4A614C'
};

export const BREATH_EXERCISES = [
  {
    name: "Deep Diaphragmatic Reset",
    description: "Ideal for post-meal digestion and grounding.",
    durationSeconds: 120,
    benefits: "Activates Vagus nerve, reduces bloating, lowers cortisol.",
    steps: ["Breathe deep into belly", "Focus on slow expansion", "Gentle, natural exhale"],
    pattern: { inhale: 4, exhale: 6 }
  },
  {
    name: "Focus Box (4-4-4-4)",
    description: "The corporate standard for pre-meeting anxiety.",
    durationSeconds: 180,
    benefits: "Balances autonomic nervous system, sharpens clarity.",
    steps: ["Inhale slowly", "Hold with lungs full", "Exhale steadily", "Hold with lungs empty"],
    pattern: { inhale: 4, hold: 4, exhale: 4, pause: 4 }
  },
  {
    name: "Energizing Surya Breath",
    description: "Revive during the afternoon energy crash.",
    durationSeconds: 60,
    benefits: "Increases alertness without caffeine-like jitters.",
    steps: ["Forceful inhale", "Quick exhale", "Maintain upright posture"],
    pattern: { inhale: 2, exhale: 2 }
  }
];
