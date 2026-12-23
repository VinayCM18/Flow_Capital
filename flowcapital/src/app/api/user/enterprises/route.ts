import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!isSupabaseConfigured) {
      return NextResponse.json(
        { error: 'Database is not configured.' },
        { status: 503 }
      );
    }

    const { data: enterprises, error } = await supabase
      .from('User')
      .select('id, name, companyName, email, kycStatus')
      .eq('role', 'ENTERPRISE')
      .order('companyName', { ascending: true });

    if (error) {
      console.error('Enterprises lookup error:', error);
      return NextResponse.json({ error: 'Failed to load enterprises' }, { status: 500 });
    }

    return NextResponse.json(enterprises || [], { status: 200 });
  } catch (err) {
    console.error('GET /api/user/enterprises error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
