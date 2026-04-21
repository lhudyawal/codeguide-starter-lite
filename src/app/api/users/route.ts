import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getCurrentUser, hashPassword, isValidEmail, isValidPassword } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * GET /api/users
 * Get all users (requires admin or superadmin role)
 */
export async function GET(request: NextRequest) {
  try {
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

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const isActive = searchParams.get('is_active');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build query
    let query = supabase
      .from('users')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    // Apply filters
    if (role) {
      query = query.eq('role', role);
    }
    
    if (isActive !== null && isActive !== undefined) {
      query = query.eq('is_active', isActive === 'true');
    }

    if (search) {
      query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`);
    }

    // Pagination
    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data: users, error, count } = await query;

    if (error) {
      console.error('Error fetching users:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch users' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error('Error in GET /api/users:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/users
 * Create a new user (requires admin or superadmin role)
 */
export async function POST(request: NextRequest) {
  try {
    console.log('[CreateUser API] Request received');
    
    // Check authentication and authorization
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      console.log('[CreateUser API] Unauthorized - no current user');
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[CreateUser API] Current user:', currentUser.email, currentUser.role);

    // Only superadmin and admin can create users
    if (!['superadmin', 'admin'].includes(currentUser.role)) {
      console.log('[CreateUser API] Forbidden - insufficient permissions');
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { email, password, full_name, role, is_active, phone } = body;

    console.log('[CreateUser API] Request body:', { email, full_name, role, is_active });

    // Validation
    if (!email || !password || !full_name || !role) {
      console.log('[CreateUser API] Missing required fields');
      return NextResponse.json(
        { success: false, error: 'Email, password, full name, and role are required' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      console.log('[CreateUser API] Invalid email format:', email);
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate role
    const validRoles = ['superadmin', 'admin', 'asesor'];
    if (!validRoles.includes(role)) {
      console.log('[CreateUser API] Invalid role:', role);
      return NextResponse.json(
        { success: false, error: 'Invalid role. Must be superadmin, admin, or asesor' },
        { status: 400 }
      );
    }

    // Validate password
    const passwordValidation = isValidPassword(password);
    if (!passwordValidation.valid) {
      console.log('[CreateUser API] Password validation failed:', passwordValidation.error);
      return NextResponse.json(
        { success: false, error: passwordValidation.error },
        { status: 400 }
      );
    }

    console.log('[CreateUser API] All validations passed, creating user...');

    // Check if email already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single();

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const password_hash = await hashPassword(password);

    // Create user
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        email: email.toLowerCase().trim(),
        password_hash,
        full_name,
        role,
        is_active: is_active !== undefined ? is_active : true,
        phone: phone || null,
        created_by: currentUser.id,
        updated_by: currentUser.id,
      })
      .select('id, email, full_name, role, is_active, phone, last_login, created_at, updated_at')
      .single();

    if (error) {
      console.error('Error creating user:', error);
      return NextResponse.json(
        { success: false, error: 'Failed to create user' },
        { status: 500 }
      );
    }

    // Log the creation
    try {
      await supabase.from('auth_logs').insert({
        user_id: currentUser.id,
        email: currentUser.email,
        action: 'create_user',
        success: true,
        ip_address: request.ip || request.headers.get('x-forwarded-for'),
        user_agent: request.headers.get('user-agent'),
      });
    } catch (logError) {
      console.error('Failed to log user creation:', logError);
    }

    return NextResponse.json({
      success: true,
      data: newUser,
      message: 'User created successfully',
    });
  } catch (error) {
    console.error('Error in POST /api/users:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
