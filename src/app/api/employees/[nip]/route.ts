import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * GET /api/employees/[nip]
 * Get employee detail with training history (using NIP)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ nip: string }> }
) {
  try {
    const { nip } = await params;
    
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get employee detail
    const { data: employee, error } = await supabase
      .from('employees')
      .select('*')
      .eq('nip', nip)
      .single();

    if (error || !employee) {
      return NextResponse.json(
        { success: false, error: 'Employee not found' },
        { status: 404 }
      );
    }

    // Get training history
    const { data: trainingHistory } = await supabase
      .from('employee_training_history')
      .select('*')
      .eq('employee_id', employee.id)
      .order('start_date', { ascending: false });

    return NextResponse.json({
      success: true,
      data: {
        nip: employee.nip,
        nama: employee.nama,
        jabatan: employee.jabatan,
        opd: employee.opd,
        pendidikan: employee.pendidikan,
        program_studi: employee.program_studi,
        training_history: trainingHistory || [],
      },
    });
  } catch (error) {
    console.error('Error in GET /api/employees/[nip]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/employees/[nip]
 * Delete employee by NIP
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ nip: string }> }
) {
  try {
    const { nip } = await params;
    
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!['superadmin', 'admin'].includes(currentUser.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      );
    }

    // Check if employee exists
    const { data: existingEmployee } = await supabase
      .from('employees')
      .select('nip')
      .eq('nip', nip)
      .single();

    if (!existingEmployee) {
      return NextResponse.json(
        { success: false, error: 'Employee not found' },
        { status: 404 }
      );
    }

    // Delete employee (cascade will delete training history)
    const { error } = await supabase
      .from('employees')
      .delete()
      .eq('nip', nip);

    if (error) {
      console.error('Error deleting employee:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to delete employee' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    console.error('Error in DELETE /api/employees/[nip]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
