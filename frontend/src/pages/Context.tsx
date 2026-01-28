import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface MasterContext {
  id: string;
  version: string;
  context: any;
}

const Context: React.FC = () => {
  const [master, setMaster] = useState<MasterContext | null>(null);
  useEffect(() => {
    async function fetchContext() {
      const { data, error } = await supabase
        .from('master_context')
        .select('id, version, context')
        .eq('active', true)
        .maybeSingle();
      if (!error && data) {
        setMaster(data as any);
      }
    }
    fetchContext();
  }, []);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Master Context</h1>
      {master ? (
        <div className="p-4 border rounded bg-gray-50 space-y-2">
          <p><strong>Version:</strong> {master.version}</p>
          <pre className="text-sm whitespace-pre-wrap">{JSON.stringify(master.context, null, 2)}</pre>
        </div>
      ) : (
        <p>No active context found.  Set your Master Context from the backend.</p>
      )}
    </div>
  );
};

export default Context;