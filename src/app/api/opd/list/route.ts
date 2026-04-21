import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    let allEmployees: any[] = [];
    let from = 0;
    const step = 1000;
    let hasMore = true;

    // Lakukan looping untuk mengambil semua data (bypass limit 1000 server)
    while (hasMore) {
      const { data, error } = await supabase
        .from('employees')
        .select('opd')
        .not('opd', 'is', null)
        .neq('opd', '')
        .range(from, from + step - 1);

      if (error) throw error;

      if (data && data.length > 0) {
        allEmployees = [...allEmployees, ...data];
        from += step;
        
        // Jika data yang didapat kurang dari step, berarti sudah habis
        if (data.length < step) hasMore = false;
      } else {
        hasMore = false;
      }

      // Safety break agar tidak infinite loop jika data sangat besar
      if (from > 20000) hasMore = false;
    }

    const consolidated = new Map<string, number>();

    allEmployees.forEach((item: any) => {
      const key = item.opd.trim().toUpperCase();
      if (key) {
        const count = consolidated.get(key) || 0;
        consolidated.set(key, count + 1);
      }
    });

    const formattedData = Array.from(consolidated.entries())
      .map(([name, count]) => {
        const displayName = name
          .toLowerCase()
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        return {
          name: displayName,
          count: count,
          has_programs: false
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({
      success: true,
      data: formattedData,
      total_opd: formattedData.length,
      total_records: allEmployees.length // Sekarang harusnya 7000+
    });

  } catch (error) {
    console.error('Error fetching all records:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}