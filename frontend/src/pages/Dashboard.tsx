import React from 'react';
// Import chart library when you implement charts

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-gray-700">
        This page will display your recent workout metrics, weekly volume,
        consistency streaks and heart‑rate trends.  Integrate Recharts to plot
        average HR, resting HR and duration over time.
      </p>
    </div>
  );
};

export default Dashboard;