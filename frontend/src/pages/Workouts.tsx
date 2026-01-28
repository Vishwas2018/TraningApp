import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

interface Workout {
  id: string;
  start_time: string;
  duration_seconds: number;
  avg_hr: number | null;
  max_hr: number | null;
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const Workouts: React.FC = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  useEffect(() => {
    async function fetchData() {
      const { data, error } = await supabase
        .from('workouts')
        .select('id, start_time, duration_seconds, avg_hr, max_hr')
        .order('start_time', { ascending: false });
      if (!error && data) {
        setWorkouts(data as any);
      }
    }
    fetchData();
  }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Workouts</h1>
      <p className="text-gray-700">Below is a list of your imported workouts.  Click a row to view coach feedback.</p>
      <table className="w-full text-left border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Date</th>
            <th className="p-2">Duration</th>
            <th className="p-2">Avg HR</th>
            <th className="p-2">Max HR</th>
          </tr>
        </thead>
        <tbody>
          {workouts.map(w => (
            <tr key={w.id} className="border-t">
              <td className="p-2">{new Date(w.start_time).toLocaleString()}</td>
              <td className="p-2">{(w.duration_seconds / 60).toFixed(1)} min</td>
              <td className="p-2">{w.avg_hr ?? '-'}</td>
              <td className="p-2">{w.max_hr ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Workouts;