import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser, hashPassword, isValidEmail, isValidPassword } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * GET /api/users/[id]
 * Get a specific user by ID (requires admin or superadmin role)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Check authentication and authorization
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only superadmin and admin can view users
    if (!['superadmin', 'admin'].includes(currentUser.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      );
    }

    // Get user by ID
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, full_name, role, is_active, phone, last_login, created_at, updated_at')
      .eq('id', id)
      .single();

    if (error || !user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error in GET /api/users/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/[id]
 * Update a user by ID (requires admin or superadmin role)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Check authentication and authorization
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only superadmin and admin can update users
    if (!['superadmin', 'admin'].includes(currentUser.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { full_name, role, is_active, phone, password } = body;

    // Check if user exists
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', id)
      .single();

    if (fetchError || !existingUser) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Prevent non-superadmin from updating superadmin users
    if (existingUser.role === 'superadmin' && currentUser.role !== 'superadmin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only superadmin can update superadmin users' },
        { status: 403 }
      );
    }

    // Build update data
    const updateData: any = {
      updated_by: currentUser.id,
    };

    if (full_name !== undefined) {
      updateData.full_name = full_name;
    }

    if (role !== undefined) {
      const validRoles = ['superadmin', 'admin', 'asesor'];
      if (!validRoles.includes(role)) {
        return NextResponse.json(
          { success: false, error: 'Invalid role. Must be superadmin, admin, or asesor' },
          { status: 400 }
        );
      }
      
      // Prevent non-superadmin from changing to superadmin role
      if (role === 'superadmin' && currentUser.role !== 'superadmin') {
        return NextResponse.json(
          { success: false, error: 'Forbidden: Only superadmin can assign superadmin role' },
          { status: 403 }
        );
      }
      
      updateData.role = role;
    }

    if (is_active !== undefined) {
      updateData.is_active = is_active;
    }

    if (phone !== undefined) {
      updateData.phone = phone;
    }

    // Hash new password if provided
    if (password) {
      const passwordValidation = isValidPassword(password);
      if (!passwordValidation.valid) {
        return NextResponse.json(
          { success: false, error: passwordValidation.error },
          { status: 400 }
        );
      }
      updateData.password_hash = await hashPassword(password);
    }

    // Update user
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select('id, email, full_name, role, is_active, phone, last_login, created_at, updated_at')
      .single();

    if (error) {
      console.error('Error updating user:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to update user' },
        { status: 500 }
      );
    }

    // Log the update
    try {
      await supabase.from('auth_logs').insert({
        user_id: currentUser.id,
        email: currentUser.email,
        action: 'update_user',
        success: true,
        ip_address: request.ip || request.headers.get('x-forwarded-for'),
        user_agent: request.headers.get('user-agent'),
      });
    } catch (logError) {
      console.error('Failed to log user update:', logError);
    }

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: 'User updated successfully',
    });
  } catch (error) {
    console.error('Error in PUT /api/users/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/users/[id]
 * Delete a user by ID (requires admin or superadmin role)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Check authentication and authorization
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only superadmin and admin can delete users
    if (!['superadmin', 'admin'].includes(currentUser.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      );
    }

    // Check if user exists
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('id, role, email')
      .eq('id', id)
      .single();

    if (fetchError || !existingUser) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Prevent deleting yourself
    if (existingUser.id === currentUser.id) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete your own account' },
        { status: 400 }
      );
    }

    // Prevent non-superadmin from deleting superadmin users
    if (existingUser.role === 'superadmin' && currentUser.role !== 'superadmin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only superadmin can delete superadmin users' },
        { status: 403 }
      );
    }

    // Delete user (soft delete by setting is_active to false)
    const { error } = await supabase
      .from('users')
      .update({ 
        is_active: false,
        updated_by: currentUser.id 
      })
      .eq('id', id);

    if (error) {
      console.error('Error deleting user:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to delete user' },
        { status: 500 }
      );
    }

    // Log the deletion
    try {
      await supabase.from('auth_logs').insert({
        user_id: currentUser.id,
        email: currentUser.email,
        action: 'delete_user',
        success: true,
        ip_address: request.ip || request.headers.get('x-forwarded-for'),
        user_agent: request.headers.get('user-agent'),
      });
    } catch (logError) {
      console.error('Failed to log user deletion:', logError);
    }

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Error in DELETE /api/users/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
