import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { verifyAuthHeader } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const { data: profile, error } = await supabase
      .from('User')
      .select('id, email, name, companyName, role, emailNotifications, riskNotifications, twoFactorEnabled, kycStatus, createdAt')
      .eq('id', user.userId)
      .maybeSingle();

    if (error || !profile) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json(profile, { status: 200 });
  } catch (err) {
    console.error('GET /api/user/profile error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = verifyAuthHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isSupabaseConfigured) return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });

    const body = await req.json();
    const updates: Record<string, unknown> = {};
    if (typeof body?.name === 'string') updates.name = body.name;
    if (typeof body?.companyName === 'string') updates.companyName = body.companyName;
    if (typeof body?.emailNotifications === 'boolean') updates.emailNotifications = body.emailNotifications;
    if (typeof body?.riskNotifications === 'boolean') updates.riskNotifications = body.riskNotifications;
    if (typeof body?.twoFactorEnabled === 'boolean') updates.twoFactorEnabled = body.twoFactorEnabled;

    const { data: profile, error } = await supabase
      .from('User')
      .update(updates)
      .eq('id', user.userId)
      .select('id, email, name, companyName, role, emailNotifications, riskNotifications, twoFactorEnabled')
      .single();

    if (error) return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    return NextResponse.json(profile, { status: 200 });
  } catch (err) {
    console.error('PUT /api/user/profile error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
