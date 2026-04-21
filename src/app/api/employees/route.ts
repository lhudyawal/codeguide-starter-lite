import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * GET /api/employees
 * Get all employees with search, filters, and pagination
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const opd = searchParams.get('opd');
    const jabatan = searchParams.get('jabatan');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build query - select only needed columns
    let query = supabase
      .from('employees')
      .select('nip, nama, jabatan, opd, pendidikan, program_studi', { count: 'exact' })
      .not('nip', 'is', null)
      .order('nama', { ascending: true });

    // Apply search filter
    if (search) {
      query = query.or(
        `nip.ilike.%${search}%,` +
        `nama.ilike.%${search}%,` +
        `pendidikan.ilike.%${search}%,` +
        `program_studi.ilike.%${search}%`
      );
    }

    // Apply filters
    if (opd) {
      query = query.eq('opd', opd);
    }

    if (jabatan) {
      query = query.eq('jabatan', jabatan);
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data: employees, error, count } = await query;

    if (error) {
      console.error('Error fetching employees:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch employees' },
        { status: 500 }
      );
    }

    // Get training count for each employee
    const employeesWithTraining = await Promise.all(
      (employees || []).map(async (emp) => {
        const { count: trainingCount } = await supabase
          .from('employee_training_history')
          .select('*', { count: 'exact', head: true })
          .eq('employee_id', emp.id);

        return {
          ...emp,
          total_diklat: trainingCount || 0,
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: employeesWithTraining,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Error in GET /api/employees:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
