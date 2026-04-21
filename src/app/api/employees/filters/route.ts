import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * GET /api/employees/filters
 * Get unique filter values for dropdowns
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

    // Get unique OPD
    const { data: opdList } = await supabase
      .from('employees')
      .select('opd')
      .not('opd', 'is', null)
      .neq('opd', '')
      .order('opd');

    // Get unique Jabatan
    const { data: jabatanList } = await supabase
      .from('employees')
      .select('jabatan')
      .not('jabatan', 'is', null)
      .neq('jabatan', '')
      .order('jabatan');

    const uniqueOPD = Array.from(
      new Set(opdList?.map(p => p.opd).filter(Boolean))
    ).sort();

    const uniqueJabatan = Array.from(
      new Set(jabatanList?.map(j => j.jabatan).filter(Boolean))
    ).sort();

    return NextResponse.json({
      success: true,
      data: {
        opd: uniqueOPD,
        jabatan: uniqueJabatan,
      },
    });
  } catch (error) {
    console.error('Error in GET /api/employees/filters:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
