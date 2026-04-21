import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * GET /api/skj/positions
 * Mengambil daftar jabatan unik dari tabel employees untuk Manajemen SKJ
 */
export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let allData: any[] = [];
    let from = 0;
    const step = 1000;
    let hasMore = true;

    // STEP 1: Looping untuk bypass limit 1000 baris Supabase
    while (hasMore) {
      const { data, error } = await supabase
        .from('employees')
        .select('jabatan')
        .not('jabatan', 'is', null)
        .neq('jabatan', '')
        .range(from, from + step - 1);

      if (error) throw error;

      if (data && data.length > 0) {
        allData = [...allData, ...data];
        from += step;
        if (data.length < step) hasMore = false;
      } else {
        hasMore = false;
      }
      
      // Safety guard (maksimal 20rb data)
      if (from > 20000) hasMore = false;
    }

    // STEP 2: Hitung jumlah (count) dan bersihkan nama jabatan secara bersamaan
    const jabatanMap = new Map<string, number>();
    
    allData.forEach((item) => {
      // Normalisasi (TRIM & Proper Case) agar "GURU KELAS" dan "Guru Kelas" menyatu
      const rawName = item.jabatan.trim();
      // Gunakan uppercase sebagai key Map agar konsisten
      const key = rawName.toUpperCase();
      
      if (key) {
        const currentCount = jabatanMap.get(key) || 0;
        jabatanMap.set(key, currentCount + 1);
      }
    });

    // STEP 3: Format hasil akhir untuk UI
    const formattedData = Array.from(jabatanMap.entries())
      .map(([upperName, count]) => {
        // Mengubah "GURU KELAS" -> "Guru Kelas"
        const displayName = upperName
          .toLowerCase()
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        return {
          name: displayName,
          count: count,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({
      success: true,
      data: formattedData,
      total_records_processed: allData.length,
      total_unique_positions: formattedData.length
    });

  } catch (error) {
    console.error('Error in GET /api/skj/positions:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}