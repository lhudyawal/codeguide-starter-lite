import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createToken, setAuthTokenCookie, isValidEmail } from '@/lib/auth';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/**
 * POST /api/auth/login
 * Handle user login
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    console.log('[Login API] Attempting login for:', email);
    console.log('[Login API] Request body:', JSON.stringify(body));

    // Validation
    if (!email || !password) {
      console.log('[Login API] Missing email or password');
      return NextResponse.json(
        { success: false, error: 'Email dan password diperlukan' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      console.log('[Login API] Invalid email format');
      return NextResponse.json(
        { success: false, error: 'Format email tidak valid' },
        { status: 400 }
      );
    }

    // Check if service key exists
    if (!supabaseServiceKey || supabaseServiceKey.includes('your-') || supabaseServiceKey.length < 20) {
      console.error('[Login API] Invalid SUPABASE_SERVICE_ROLE_KEY');
      return NextResponse.json(
        { success: false, error: 'Konfigurasi server tidak valid. Hubungi administrator.' },
        { status: 500 }
      );
    }

    // Create Supabase admin client (bypass RLS)
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Test connection
    const { error: testError } = await supabase.from('users').select('count').single();
    if (testError) {
      console.error('[Login API] Database connection error:', testError.message);
      // Still continue, might be RLS issue
    }

    // Get user from database
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('id, email, password_hash, full_name, role, is_active')
      .eq('email', email.toLowerCase().trim())
      .single();

    console.log('[Login API] Query result:', { userFound: !!user, hasError: !!fetchError });

    if (fetchError) {
      console.error('[Login API] Fetch error:', fetchError);
    }

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Email atau password salah' },
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.is_active) {
      return NextResponse.json(
        { success: false, error: 'Akun Anda tidak aktif. Hubungi administrator.' },
        { status: 403 }
      );
    }

    // Verify password
    const bcrypt = await import('bcryptjs');
    const passwordValid = await bcrypt.compare(password, user.password_hash);
    
    console.log('[Login API] Password valid:', passwordValid);

    if (!passwordValid) {
      return NextResponse.json(
        { success: false, error: 'Email atau password salah' },
        { status: 401 }
      );
    }

    // Create JWT token
    const token = await createToken({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role as 'admin' | 'assessor' | 'user',
      is_active: user.is_active,
    });

    console.log('[Login API] Token created, setting cookie');

    // Set cookie
    await setAuthTokenCookie(token);

    // Log successful login (optional)
    try {
      await supabase.from('auth_logs').insert({
        user_id: user.id,
        email: user.email,
        action: 'login',
        success: true,
        ip_address: request.ip || request.headers.get('x-forwarded-for'),
        user_agent: request.headers.get('user-agent'),
      });
    } catch (logError) {
      console.error('[Login API] Failed to log auth:', logError);
    }

    console.log('[Login API] Login successful for:', user.email);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('[Login API] Unexpected error:', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan saat login: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
