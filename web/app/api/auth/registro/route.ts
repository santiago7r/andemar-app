import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { randomInt } from 'node:crypto';
import type { SignupRole } from '@/lib/types';

// Código de referido de 8 caracteres en mayúsculas, sin letras ni números que se confunden (O/0, I/1).
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newReferralCode(): string {
  let code = '';
  for (let i = 0; i < 8; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      fullName?: string;
      email?: string;
      password?: string;
      role?: SignupRole;
    } | null;

    const fullName = body?.fullName?.trim();
    const email = body?.email?.trim().toLowerCase();
    const password = body?.password;
    const role: SignupRole = body?.role === 'seller' ? 'seller' : 'traveler';

    if (!fullName || !email || !password || password.length < 6 || fullName.length > 120 || email.length > 254) {
      return NextResponse.json(
        { error: 'Datos incompletos. La contraseña debe tener al menos 6 caracteres.' },
        { status: 400 }
      );
    }

    const admin = getSupabaseAdmin({ source: 'registro' });

    // 1. Crear el usuario en auth confirmando el correo automáticamente
    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        role,
      },
    });

    if (authError || !authData.user) {
      // Si ya existe, indicar mensaje amigable
      if (authError?.message?.includes('already registered') || authError?.message?.includes('unique')) {
        return NextResponse.json(
          { error: 'Ya existe una cuenta con este correo electrónico.' },
          { status: 409 }
        );
      }
      console.error('[registro:auth]', authError);
      return NextResponse.json({ error: 'No se pudo crear la cuenta. Intenta de nuevo.' }, { status: 500 });
    }

    const userId = authData.user.id;

    // 2. El código de referido se genera abajo con crypto (antes Math.random: podía salir más corto)
    //    y se reintenta si choca con uno existente (la columna es única).

    // 2.1 Si viene un código de referido (viajero referido por un vendedor)
    let referredById: string | null = null;
    const incomingRef = (body as { referralCode?: string; ref?: string } | null)?.referralCode || (body as { referralCode?: string; ref?: string } | null)?.ref;
    if (incomingRef) {
      const { data: referrer } = await admin
        .from('profiles')
        .select('id')
        .eq('referral_code', incomingRef.trim().toUpperCase())
        .eq('role', 'seller')
        .maybeSingle();

      if (referrer?.id) {
        referredById = referrer.id;
      }
    }

    // 3. Asegurar la creación del perfil en la tabla profiles
    const profilePayload: Record<string, unknown> = {
      id: userId,
      full_name: fullName,
      role,
    };
    if (referredById) {
      profilePayload.referred_by_id = referredById;
    }

    let profileError: { code?: string; message?: string } | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      profilePayload.referral_code = newReferralCode();
      ({ error: profileError } = await admin.from('profiles').upsert(profilePayload, { onConflict: 'id' }));

      // Si la columna referred_by_id aún no existe en Supabase, reintentar sin ella
      if (profileError && profileError.message?.includes('referred_by_id')) {
        delete profilePayload.referred_by_id;
        ({ error: profileError } = await admin.from('profiles').upsert(profilePayload, { onConflict: 'id' }));
      }

      const codeTaken = profileError?.code === '23505' && profileError.message?.includes('referral_code');
      if (!codeTaken) break;
    }

    if (profileError) {
      // Sin perfil la cuenta queda a medias (sin rol ni código): se borra para que pueda volver a registrarse
      console.error('[registro:profile]', profileError);
      await admin.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: 'No se pudo crear la cuenta. Intenta de nuevo.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: userId,
        email,
        fullName,
        role,
      },
    });
  } catch (err: unknown) {
    console.error('[registro:error]', err);
    return NextResponse.json({ error: 'Error interno al registrar usuario.' }, { status: 500 });
  }
}
