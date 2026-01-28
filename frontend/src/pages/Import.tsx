import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const ImportPage: React.FC = () => {
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const handleUpload = async () => {
    if (!files || files.length === 0) return;
    const formData = new FormData();
    for (const file of Array.from(files)) {
      formData.append('file', file);
    }
    setMessage('Uploading…');
    try {
      const { data, error } = await supabase.functions.invoke('importWorkout', {
        body: formData,
      } as any);
      if (error) {
        setMessage(`Error: ${error.message}`);
      } else {
        setMessage('Upload complete.  Your workouts will appear shortly.');
      }
    } catch (err: any) {
      setMessage(err.message);
    }
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Import Workouts</h1>
      <p className="text-gray-700">
        Select one or more GPX/TCX/FIT files exported from Strava or Apple Health and
        import them into your training log.  After uploading, your workouts will be
        evaluated according to your Master Context.
      </p>
      <input
        type="file"
        accept=".gpx,.tcx,.fit"
        multiple
        onChange={(e) => setFiles(e.target.files)}
      />
      <button
        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        onClick={handleUpload}
      >
        Upload
      </button>
      {message && <p>{message}</p>}
    </div>
  );
};

export default ImportPage;