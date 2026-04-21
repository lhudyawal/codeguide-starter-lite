/**
 * Test Supabase Connection
 * Access: http://localhost:3000/test-supabase
 */

'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default function TestSupabasePage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function testConnection() {
      try {
        console.log('Testing Supabase connection...');
        
        // Test 1: Simple query
        console.log('Test 1: Querying units table...');
        const { data, error } = await supabase.from('units').select('*').limit(5);
        
        console.log('Query result:', { data, error });
        
        setResult({
          connection: 'OK',
          query: error ? 'FAILED' : 'SUCCESS',
          data,
          error: error || null,
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        console.error('Test failed:', err);
        setResult({
          connection: 'FAILED',
          error: err,
          timestamp: new Date().toISOString(),
        });
      } finally {
        setLoading(false);
      }
    }

    testConnection();
  }, []);

  return (
    <div className="min-h-screen p-8">
      <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>
      
      {loading ? (
        <div>Testing connection...</div>
      ) : (
        <pre className="bg-black text-green p-4 rounded overflow-auto">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
      
      <div className="mt-4">
        <h2 className="font-bold mb-2">Check Browser Console</h2>
        <p className="text-muted-foreground">
          Detailed logs are in the browser console (F12)
        </p>
      </div>
    </div>
  );
}
