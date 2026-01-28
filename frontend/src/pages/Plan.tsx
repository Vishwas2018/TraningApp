import React, { useState } from 'react';

const Plan: React.FC = () => {
  const [plan, setPlan] = useState<any>(null);
  const generatePlan = () => {
    // Placeholder: Generate a simple run–walk plan.  In production,
    // query your Supabase database for recent workouts and use the rules
    // defined in your Master Context to compute the next session.
    setPlan({
      warmup: '5 min brisk walk (HR ≤ 120 bpm)',
      main: '4 × [1 min run @ 6.5–6.9 km/h + 3 min walk @ 5.0–5.2 km/h]',
      cooldown: '5 min easy walk (HR ≤ 110 bpm)'
    });
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Plan Generator</h1>
      <p className="text-gray-700">Generate your next session based on your recent workouts and Master Context.</p>
      <button
        onClick={generatePlan}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Generate Plan
      </button>
      {plan && (
        <div className="mt-4 p-4 border rounded bg-gray-50">
          <h2 className="font-semibold">Your Next Session</h2>
          <p><strong>Warm‑up:</strong> {plan.warmup}</p>
          <p><strong>Main:</strong> {plan.main}</p>
          <p><strong>Cool‑down:</strong> {plan.cooldown}</p>
        </div>
      )}
    </div>
  );
};

export default Plan;