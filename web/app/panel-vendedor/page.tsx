'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import tokens from '@/lib/tokens';
import { supabase } from '@/lib/supabase';
import type { Profile, Tour } from '@/lib/types';
import SellerPanelView, { type SaleItem } from '@/components/SellerPanelView';
import { isStaff } from '@/lib/roles';

export default function PanelVendedorPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/iniciar-sesion');
        return;
      }

      // 1. Perfil del vendedor
      const { data: profileRes } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      const prof = profileRes as Profile | null;
      // Admin y God no venden: van a /admin
      if (isStaff(prof?.role)) {
        router.replace('/admin');
        return;
      }
      setProfile(prof);

      if (prof && prof.role === 'seller') {
        // 2. Reservas referidas
        const { data: salesData } = await supabase
          .from('bookings')
          .select('*, tour:tours(*)')
          .eq('referrer_id', user.id)
          .order('created_at', { ascending: false });

        setSales((salesData as SaleItem[]) ?? []);

        // 3. Tours activos para la sección "Comisión por tour"
        const { data: toursData } = await supabase
          .from('tours')
          .select('*')
          .eq('active', true)
          .order('title');

        setTours((toursData as Tour[]) ?? []);
      }

      setLoading(false);
    }

    loadData();
  }, [router]);

  if (loading) {
    return (
      <div style={{ backgroundColor: tokens.colors.surface100, minHeight: 'calc(100vh - 76px)', padding: '60px 24px' }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', fontFamily: tokens.typography.sans, color: tokens.colors.muted }}>
          Cargando panel de vendedor…
        </div>
      </div>
    );
  }

  if (!profile || profile.role !== 'seller') {
    return (
      <div style={{ backgroundColor: tokens.colors.surface100, minHeight: 'calc(100vh - 76px)', padding: '60px 24px' }}>
        <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: tokens.typography.display, fontSize: '32px', color: tokens.colors.brandDark, marginBottom: '12px' }}>
            Acceso exclusivo para vendedores
          </h2>
          <p style={{ fontFamily: tokens.typography.sans, fontSize: '16px', color: tokens.colors.muted, marginBottom: '28px' }}>
            Tu cuenta actual no tiene rol de vendedor.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link
              href="/mis-reservas"
              style={{
                backgroundColor: tokens.colors.brand,
                color: tokens.colors.surface100,
                padding: '12px 24px',
                borderRadius: '24px',
                fontFamily: tokens.typography.sans,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Ir a Mis Reservas
            </Link>
            <Link
              href="/registro/vendedor"
              style={{
                backgroundColor: tokens.colors.surface200,
                color: tokens.colors.ink,
                padding: '12px 24px',
                borderRadius: '24px',
                fontFamily: tokens.typography.sans,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Crear cuenta de vendedor
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <SellerPanelView profile={profile} sales={sales} tours={tours} />;
}
