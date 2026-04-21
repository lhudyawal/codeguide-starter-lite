import { NextRequest, NextResponse } from 'next/server';
import { removeAuthTokenCookie } from '@/lib/auth';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/**
 * POST /api/auth/logout
 * Handle user logout
 */
export async function POST(request: NextRequest) {
  try {
    // Get current token for logging
    const token = request.cookies.get('auth-token')?.value;
    
    let userId: string | null = null;
    
    if (token) {
      // Try to get user info for logging before removing cookie
      const { verifyToken } = await import('@/lib/auth');
      const payload = await verifyToken(token);
      userId = payload?.sub || null;
    }

    // Remove auth cookie
    await removeAuthTokenCookie();

    // Log logout (optional)
    if (userId) {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      await supabase.from('auth_logs').insert({
        user_id: userId,
        action: 'logout',
        success: true,
        ip_address: request.ip || request.headers.get('x-forwarded-for'),
        user_agent: request.headers.get('user-agent'),
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Logout berhasil',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { success: false, error: 'Terjadi kesalahan saat logout' },
      { status: 500 }
    );
  }
}
