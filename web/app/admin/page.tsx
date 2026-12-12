'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Tour, TourCategory, UserRole } from '@/lib/types';
import { buttonStyle, cardStyle, inputStyle, labelStyle, outlineButtonStyle } from '@/components/ui';
import AdminBookingsTab from '@/components/admin/AdminBookingsTab';
import AdminCommissionsTab from '@/components/admin/AdminCommissionsTab';
import AdminOffersTab from '@/components/admin/AdminOffersTab';
import AdminAuditTab from '@/components/admin/AdminAuditTab';
import AdminMfaGate from '@/components/admin/AdminMfaGate';
import { TEST_VIDEO_360_URL, youtubeId } from '@/lib/video';
import { ROLE_LABELS, isGod, isStaff } from '@/lib/roles';

interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  referralCode: string;
  isActive: boolean;
  createdAt: string;
}

type TourForm = Omit<Tour, 'id' | 'created_at' | 'includes' | 'video_360_url' | 'youtube_url' | 'description' | 'group_min_people' | 'group_discount_pct' | 'offer'> & {
  includes: string;
  video_360_url: string;
  youtube_url: string;
  description: string;
  /** Vacíos = sin descuento por grupo */
  group_min_people: string;
  group_discount_pct: string;
};

const EMPTY_FORM: TourForm = {
  slug: '',
  title: '',
  category: 'playa',
  location: '',
  price_cop: 0,
  rating: 5,
  cover_color: '#0E7C90',
  video_360_url: '',
  youtube_url: '',
  includes: '',
  description: '',
  commission_pct: 10,
  group_min_people: '',
  group_discount_pct: '',
  active: true,
};

const CATEGORIES: { value: TourCategory; label: string }[] = [
  { value: 'playa', label: 'Playa' },
  { value: 'isla', label: 'Isla' },
  { value: 'montana', label: 'Montaña' },
];

function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function toForm({ id: _id, created_at: _createdAt, offer: _offer, ...tour }: Tour): TourForm {
  return {
    ...tour,
    includes: tour.includes.join('\n'),
    video_360_url: tour.video_360_url ?? '',
    youtube_url: tour.youtube_url ?? '',
    description: tour.description ?? '',
    group_min_people: tour.group_min_people ? String(tour.group_min_people) : '',
    group_discount_pct: tour.group_discount_pct ? String(tour.group_discount_pct) : '',
  };
}

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'users' | 'bookings' | 'commissions' | 'offers' | 'tours' | 'team' | 'audit'>('users');
  const [pendingBookings, setPendingBookings] = useState<number | null>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [viewerRole, setViewerRole] = useState<'admin' | 'god' | null>(null);
  const viewerIsGod = isGod(viewerRole);

  // Estados de Usuarios
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [filterRole, setFilterRole] = useState<'all' | 'traveler' | 'seller'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [userActionMessage, setUserActionMessage] = useState<{ ok: boolean; text: string } | null>(null);
  // Acciones delicadas (convertir en Admin, quitar Admin) piden un segundo clic
  const [confirmAction, setConfirmAction] = useState<{ userId: string; role: UserRole | 'mfa' } | null>(null);

  // Estados de Tours
  const [tours, setTours] = useState<Tour[]>([]);
  const [editingTourId, setEditingTourId] = useState<string | null>(null);
  const [form, setForm] = useState<TourForm>(EMPTY_FORM);
  const [savingTour, setSavingTour] = useState(false);
  const [tourMessage, setTourMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function loadUsers() {
    setLoadingUsers(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const res = await fetch('/api/admin/users', {
        headers: {
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.users) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error('Error cargando usuarios:', err);
    }
    setLoadingUsers(false);
  }

  async function loadTours() {
    const { data } = await supabase.from('tours').select('*').order('created_at', { ascending: false });
    setTours((data as Tour[]) ?? []);
  }

  useEffect(() => {
    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/iniciar-sesion');
        return;
      }

      setCurrentUserId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      const role = profile?.role as string | undefined;
      const staff = isStaff(role);
      setAllowed(staff);
      setViewerRole(staff ? role : null);

      // Los datos se cargan después de la verificación en 2 pasos (AdminMfaGate)
    }
    init();
  }, [router]);

  // Verificación en 2 pasos: hasta que no se confirme el código, el panel no carga nada
  const [mfaOk, setMfaOk] = useState(false);
  const handleMfaVerified = useCallback(() => setMfaOk(true), []);
  useEffect(() => {
    if (!mfaOk) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial al pasar la verificación
    loadUsers();
    loadTours();
  }, [mfaOk]);

  // Acciones sobre usuarios
  async function updateUser(userId: string, updates: { fullName?: string; role?: UserRole; isActive?: boolean }) {
    setUserActionMessage(null);
    setConfirmAction(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ userId, ...updates }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) {
        setUserActionMessage({ ok: false, text: data.error ?? 'No se pudo actualizar' });
        return;
      }

      setUserActionMessage({ ok: true, text: '✓ Cuenta actualizada.' });
      setEditingUserId(null);
      loadUsers();
      setTimeout(() => setUserActionMessage(null), 3500);
    } catch (err) {
      console.error(err);
      setUserActionMessage({ ok: false, text: 'Error de conexión al actualizar la cuenta.' });
    }
  }

  // Solo God: quitar la verificación en 2 pasos de un Admin que perdió el celular
  async function resetMfa(userId: string) {
    setUserActionMessage(null);
    setConfirmAction(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch('/api/admin/users/mfa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) {
        setUserActionMessage({ ok: false, text: data.error ?? 'No se pudo quitar el código' });
        return;
      }
      setUserActionMessage({ ok: true, text: '✓ Código quitado. La próxima vez que entre deberá configurarlo de nuevo.' });
    } catch {
      setUserActionMessage({ ok: false, text: 'Error de conexión al quitar el código.' });
    }
  }

  // Acciones sobre tours
  function setTourField<K extends keyof TourForm>(key: K, value: TourForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startEditTour(tour: Tour | null) {
    setEditingTourId(tour?.id ?? null);
    setForm(tour ? toForm(tour) : EMPTY_FORM);
    setTourMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleTourSubmit(e: FormEvent) {
    e.preventDefault();
    setSavingTour(true);
    setTourMessage(null);

    const youtubeUrl = form.youtube_url.trim();
    if (youtubeUrl && !youtubeId(youtubeUrl)) {
      setSavingTour(false);
      setTourMessage({ ok: false, text: 'El enlace de YouTube no es válido. Copia el enlace de "Compartir" del video.' });
      return;
    }
    const groupMin = form.group_min_people.trim() ? Number(form.group_min_people) : null;
    const groupPct = form.group_discount_pct.trim() ? Number(form.group_discount_pct) : null;
    if ((groupMin === null) !== (groupPct === null)) {
      setSavingTour(false);
      setTourMessage({ ok: false, text: 'Para el descuento por grupo llena las dos casillas (personas y %), o deja ambas vacías.' });
      return;
    }
    if (groupMin !== null && groupPct !== null && (!Number.isInteger(groupMin) || groupMin < 2 || groupPct <= 0 || groupPct > 90)) {
      setSavingTour(false);
      setTourMessage({ ok: false, text: 'El descuento por grupo necesita 2 personas o más y un % entre 1 y 90.' });
      return;
    }
    const { youtube_url: _youtube, group_min_people: _gm, group_discount_pct: _gp, ...rest } = form;
    const row: Record<string, unknown> = {
      ...rest,
      slug: slugify(form.slug || form.title),
      includes: form.includes.split('\n').map((s) => s.trim()).filter(Boolean),
      video_360_url: form.video_360_url.trim() || null,
      description: form.description.trim() || null,
    };
    // Solo se envía si hay enlace o si el tour ya tenía uno: así guardar sigue funcionando
    // aunque todavía no se haya aplicado la migración que crea la columna youtube_url.
    const hadYoutube = editingTourId ? Boolean(tours.find((t) => t.id === editingTourId)?.youtube_url) : false;
    if (youtubeUrl || hadYoutube) row.youtube_url = youtubeUrl || null;
    // Igual con el descuento por grupo (columnas de la migración 20261213_ofertas)
    const hadGroup = editingTourId ? Boolean(tours.find((t) => t.id === editingTourId)?.group_min_people) : false;
    if (groupMin !== null || hadGroup) {
      row.group_min_people = groupMin;
      row.group_discount_pct = groupPct;
    }

    const { error } = editingTourId
      ? await supabase.from('tours').update(row).eq('id', editingTourId)
      : await supabase.from('tours').insert(row);

    setSavingTour(false);
    if (error) {
      setTourMessage({
        ok: false,
        text: error.code === '23505' ? 'Ya existe un tour con ese slug.' : error.message,
      });
      return;
    }
    setTourMessage({ ok: true, text: editingTourId ? 'Tour actualizado.' : 'Tour creado.' });
    if (!editingTourId) setForm(EMPTY_FORM);
    loadTours();
  }

  async function toggleTourActive(tour: Tour) {
    await supabase.from('tours').update({ active: !tour.active }).eq('id', tour.id);
    loadTours();
  }

  const wrap = (children: React.ReactNode) => (
    <main style={{ maxWidth: 1040, margin: '0 auto', padding: '32px 24px' }}>{children}</main>
  );

  if (allowed === null) return wrap(<p style={{ color: 'var(--muted)' }}>Cargando panel de propietario…</p>);

  if (!allowed) {
    return wrap(
      <div style={{ maxWidth: 640, margin: '40px auto', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--brand-dark)' }}>Solo para el equipo de Andemar</h1>
        <p style={{ color: 'var(--muted)', lineHeight: 1.6 }}>
          Tu cuenta no es de administración. Las cuentas Admin las crea un God desde este panel.
        </p>
        <div style={{ ...cardStyle, background: '#f8fafc', padding: 20, textAlign: 'left', marginTop: 24, fontSize: 13 }}>
          <strong style={{ display: 'block', marginBottom: 8, color: 'var(--brand-dark)' }}>
            ¿Eres el dueño del proyecto? Vuelve God tu cuenta en Supabase:
          </strong>
          <p style={{ color: 'var(--muted)', margin: '0 0 10px' }}>
            Ve al <strong>SQL Editor</strong> en tu dashboard de Supabase y corre:
          </p>
          <pre style={{ background: '#1e293b', color: '#f8fafc', padding: '12px', borderRadius: 8, overflowX: 'auto' }}>
            {`UPDATE profiles SET role = 'god' WHERE id = '${currentUserId ?? 'TU_USER_ID'}';`}
          </pre>
        </div>
        <div style={{ marginTop: 24 }}>
          <Link href="/" style={{ color: 'var(--brand)', fontWeight: 600 }}>
            ← Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  if (!mfaOk) return wrap(<AdminMfaGate onVerified={handleMfaVerified} />);

  // Usuarios de la plataforma (viajeros y vendedores) y equipo (Admin y God, solo lo ve un God)
  const clientUsers = users.filter((u) => !isStaff(u.role));
  const teamUsers = users.filter((u) => isStaff(u.role));

  const filteredUsers = clientUsers.filter((u) => {
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.referralCode?.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const totalTravelers = clientUsers.filter((u) => u.role === 'traveler').length;
  const totalSellers = clientUsers.filter((u) => u.role === 'seller').length;
  const totalActive = clientUsers.filter((u) => u.isActive).length;

  return wrap(
    <>
      <header style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ color: 'var(--brand-dark)', margin: '0 0 4px', fontSize: 28 }}>
            Panel de administración
          </h1>
          <p style={{ color: 'var(--muted)', margin: 0, fontSize: 14 }}>
            Entraste como <strong>{viewerRole ? ROLE_LABELS[viewerRole] : ''}</strong> · usuarios, reservas y catálogo de tours
          </p>
        </div>

        {/* Selector de Pestaña Principal */}
        <div style={{ display: 'flex', gap: 8, background: '#e2e8f0', padding: 4, borderRadius: 12 }}>
          <button
            onClick={() => setActiveTab('users')}
            style={{
              border: 'none',
              background: activeTab === 'users' ? '#fff' : 'transparent',
              color: activeTab === 'users' ? 'var(--brand-dark)' : '#64748b',
              fontWeight: 700,
              fontSize: 14,
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: activeTab === 'users' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            👥 Usuarios ({clientUsers.length})
          </button>

          {viewerIsGod && (
            <button
              onClick={() => setActiveTab('team')}
              style={{
                border: 'none',
                background: activeTab === 'team' ? '#fff' : 'transparent',
                color: activeTab === 'team' ? 'var(--brand-dark)' : '#64748b',
                fontWeight: 700,
                fontSize: 14,
                padding: '8px 16px',
                borderRadius: 8,
                cursor: 'pointer',
                boxShadow: activeTab === 'team' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              🛡️ Equipo ({teamUsers.length})
            </button>
          )}

          {viewerIsGod && (
            <button
              onClick={() => setActiveTab('audit')}
              style={{
                border: 'none',
                background: activeTab === 'audit' ? '#fff' : 'transparent',
                color: activeTab === 'audit' ? 'var(--brand-dark)' : '#64748b',
                fontWeight: 700,
                fontSize: 14,
                padding: '8px 16px',
                borderRadius: 8,
                cursor: 'pointer',
                boxShadow: activeTab === 'audit' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              📜 Registro
            </button>
          )}

          <button
            onClick={() => setActiveTab('bookings')}
            style={{
              border: 'none',
              background: activeTab === 'bookings' ? '#fff' : 'transparent',
              color: activeTab === 'bookings' ? 'var(--brand-dark)' : '#64748b',
              fontWeight: 700,
              fontSize: 14,
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: activeTab === 'bookings' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            📅 Reservas{pendingBookings ? ` (${pendingBookings} por confirmar)` : ''}
          </button>

          <button
            onClick={() => setActiveTab('commissions')}
            style={{
              border: 'none',
              background: activeTab === 'commissions' ? '#fff' : 'transparent',
              color: activeTab === 'commissions' ? 'var(--brand-dark)' : '#64748b',
              fontWeight: 700,
              fontSize: 14,
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: activeTab === 'commissions' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            💸 Comisiones
          </button>

          <button
            onClick={() => setActiveTab('offers')}
            style={{
              border: 'none',
              background: activeTab === 'offers' ? '#fff' : 'transparent',
              color: activeTab === 'offers' ? 'var(--brand-dark)' : '#64748b',
              fontWeight: 700,
              fontSize: 14,
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: activeTab === 'offers' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            🏷️ Ofertas
          </button>

          <button
            onClick={() => setActiveTab('tours')}
            style={{
              border: 'none',
              background: activeTab === 'tours' ? '#fff' : 'transparent',
              color: activeTab === 'tours' ? 'var(--brand-dark)' : '#64748b',
              fontWeight: 700,
              fontSize: 14,
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              boxShadow: activeTab === 'tours' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            🏔️ Catálogo Tours ({tours.length})
          </button>
        </div>
      </header>

      {/* ============================================================ */}
      {/* PESTAÑA 1: GESTIÓN DE USUARIOS Y PERFILES                     */}
      {/* ============================================================ */}
      {activeTab === 'bookings' && <AdminBookingsTab onCountsChange={setPendingBookings} />}
      {activeTab === 'commissions' && <AdminCommissionsTab />}
      {activeTab === 'offers' && <AdminOffersTab tours={tours} />}
      {activeTab === 'audit' && viewerIsGod && <AdminAuditTab />}

      {activeTab === 'users' && (
        <section>
          {/* Tarjetas Resumen */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
            <div style={{ ...cardStyle, padding: 18 }}>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>Total Registrados</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--brand-dark)', marginTop: 4 }}>
                {clientUsers.length}
              </div>
              <div style={{ fontSize: 12, color: '#16a34a', marginTop: 4 }}>
                {totalActive} activos · {clientUsers.length - totalActive} inactivos
              </div>
            </div>

            <div style={{ ...cardStyle, padding: 18 }}>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>🎒 Viajeros Registrados</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: '#0284c7', marginTop: 4 }}>
                {totalTravelers}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Pueden reservar tours</div>
            </div>

            <div style={{ ...cardStyle, padding: 18 }}>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>💼 Vendedores / Embajadores</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: '#b45309', marginTop: 4 }}>
                {totalSellers}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Tienen código de referido</div>
            </div>
          </div>

          {/* Barra de Filtros y Búsqueda */}
          <div style={{ ...cardStyle, padding: 16, marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>Filtrar por rol:</span>
              {(['all', 'traveler', 'seller'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setFilterRole(r)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: '1px solid var(--surface-200)',
                    background: filterRole === r ? 'var(--brand)' : '#fff',
                    color: filterRole === r ? '#fff' : 'var(--brand-dark)',
                  }}
                >
                  {r === 'all' ? 'Todos' : r === 'traveler' ? 'Viajeros' : 'Vendedores'}
                </button>
              ))}
            </div>

            <input
              placeholder="Buscar por nombre, correo o código…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ ...inputStyle, width: 280, marginBottom: 0, padding: '8px 12px', fontSize: 13 }}
            />
          </div>

          {userActionMessage && <ActionMessage message={userActionMessage} />}

          {/* Listado de Usuarios */}
          {loadingUsers ? (
            <p style={{ color: 'var(--muted)' }}>Cargando usuarios…</p>
          ) : filteredUsers.length === 0 ? (
            <div style={{ ...cardStyle, padding: 32, textAlign: 'center' }}>
              <p style={{ color: 'var(--muted)', margin: 0 }}>No se encontraron usuarios con ese criterio.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredUsers.map((u) => {
                const isEditing = editingUserId === u.id;
                const formattedDate = new Date(u.createdAt).toLocaleDateString('es-CO', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <div
                    key={u.id}
                    style={{
                      ...cardStyle,
                      padding: 18,
                      opacity: u.isActive ? 1 : 0.6,
                      background: u.isActive ? '#fff' : '#f8fafc',
                      borderLeft: u.role === 'seller' ? '4px solid #b45309' : '4px solid #0284c7',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 16,
                    }}
                  >
                    {/* Información Principal */}
                    <div style={{ flex: '1 1 300px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {isEditing ? (
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            style={{ ...inputStyle, width: 220, marginBottom: 0, padding: '4px 8px' }}
                          />
                        ) : (
                          <strong style={{ fontSize: 16, color: 'var(--brand-dark)' }}>{u.fullName}</strong>
                        )}

                        {/* Badge de Rol */}
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 12,
                            background: u.role === 'seller' ? '#fef3c7' : '#e0f2fe',
                            color: u.role === 'seller' ? '#92400e' : '#0369a1',
                          }}
                        >
                          {u.role === 'seller' ? '💼 Vendedor' : '🎒 Viajero'}
                        </span>

                        {/* Badge de Estado */}
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 12,
                            background: u.isActive ? '#dcfce7' : '#fee2e2',
                            color: u.isActive ? '#15803d' : '#b91c1c',
                          }}
                        >
                          {u.isActive ? 'Activo' : 'Inactivo'}
                        </span>

                      </div>

                      <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                        ✉️ {u.email} · Registrado el {formattedDate}
                      </div>

                      {u.role === 'seller' && u.referralCode && (
                        <div style={{ fontSize: 12, color: '#b45309', marginTop: 4 }}>
                          🏷️ Código de referido: <strong>{u.referralCode}</strong>
                        </div>
                      )}
                    </div>

                    {/* Acciones de Edición y Control */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => updateUser(u.id, { fullName: editName })}
                            style={{ ...buttonStyle, padding: '6px 12px', fontSize: 12 }}
                          >
                            Guardar
                          </button>
                          <button
                            onClick={() => setEditingUserId(null)}
                            style={{ ...outlineButtonStyle, padding: '6px 12px', fontSize: 12 }}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingUserId(u.id);
                            setEditName(u.fullName);
                          }}
                          style={{ ...outlineButtonStyle, padding: '6px 12px', fontSize: 12 }}
                        >
                          Editar nombre
                        </button>
                      )}

                      {/* Cambiar Rol */}
                      <button
                        onClick={() => updateUser(u.id, { role: u.role === 'seller' ? 'traveler' : 'seller' })}
                        title="Cambiar entre Viajero y Vendedor"
                        style={{
                          ...outlineButtonStyle,
                          padding: '6px 12px',
                          fontSize: 12,
                          color: u.role === 'seller' ? '#0369a1' : '#b45309',
                          borderColor: u.role === 'seller' ? '#0369a1' : '#b45309',
                        }}
                      >
                        {u.role === 'seller' ? 'Convertir a Viajero' : 'Convertir a Vendedor'}
                      </button>

                      {/* Activar / Desactivar */}
                      <button
                        onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 14,
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: 'none',
                          background: u.isActive ? '#fee2e2' : '#dcfce7',
                          color: u.isActive ? '#b91c1c' : '#15803d',
                        }}
                      >
                        {u.isActive ? 'Desactivar' : 'Activar'}
                      </button>

                      {/* Solo God: convertir en Admin (segundo clic para confirmar) */}
                      {viewerIsGod && (
                        <ConfirmButton
                          pending={confirmAction?.userId === u.id && confirmAction.role === 'admin'}
                          label="Convertir en Admin"
                          confirmLabel="¿Seguro? Deja de ser viajero o vendedor"
                          onFirstClick={() => setConfirmAction({ userId: u.id, role: 'admin' })}
                          onConfirm={() => updateUser(u.id, { role: 'admin' })}
                          onCancel={() => setConfirmAction(null)}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ============================================================ */}
      {/* EQUIPO (solo God): cuentas Admin y God                        */}
      {/* ============================================================ */}
      {activeTab === 'team' && viewerIsGod && (
        <section>
          <div style={{ ...cardStyle, padding: 16, marginBottom: 20, fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
            Las cuentas <strong>Admin</strong> gestionan tours, reservas, viajeros y vendedores. Para crear un Admin, ve a
            Usuarios y usa <strong>Convertir en Admin</strong> en una cuenta ya registrada (no puede tener comisiones
            pendientes). Las cuentas <strong>God</strong> solo se asignan o se quitan desde el SQL Editor de Supabase.
          </div>

          {userActionMessage && <ActionMessage message={userActionMessage} />}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {teamUsers.map((u) => {
              const isSelf = u.id === currentUserId;
              return (
                <div
                  key={u.id}
                  style={{
                    ...cardStyle,
                    padding: 18,
                    opacity: u.isActive ? 1 : 0.6,
                    borderLeft: isGod(u.role) ? '4px solid #1B4D3E' : '4px solid #0E7C90',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 16,
                  }}
                >
                  <div style={{ flex: '1 1 300px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 16, color: 'var(--brand-dark)' }}>{u.fullName}</strong>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 12,
                          background: isGod(u.role) ? '#1B4D3E' : '#E3F1F3',
                          color: isGod(u.role) ? '#fff' : '#0E7C90',
                        }}
                      >
                        {ROLE_LABELS[u.role]}
                      </span>
                      {!u.isActive && (
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 12, background: '#fee2e2', color: '#b91c1c' }}>
                          Inactivo
                        </span>
                      )}
                      {isSelf && <span style={{ fontSize: 12, color: 'var(--muted)' }}>(tú)</span>}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>✉️ {u.email}</div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    {isGod(u.role) ? (
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>Solo se cambia por SQL</span>
                    ) : (
                      <>
                        <ConfirmButton
                          pending={confirmAction?.userId === u.id && confirmAction.role === 'traveler'}
                          label="Quitar Admin"
                          confirmLabel="¿Seguro? Pasa a ser viajero"
                          onFirstClick={() => setConfirmAction({ userId: u.id, role: 'traveler' })}
                          onConfirm={() => updateUser(u.id, { role: 'traveler' })}
                          onCancel={() => setConfirmAction(null)}
                        />
                        {!isSelf && (
                          <ConfirmButton
                            pending={confirmAction?.userId === u.id && confirmAction.role === 'mfa'}
                            label="Quitar código del celular"
                            confirmLabel="¿Seguro? Deberá configurarlo de nuevo"
                            onFirstClick={() => setConfirmAction({ userId: u.id, role: 'mfa' })}
                            onConfirm={() => resetMfa(u.id)}
                            onCancel={() => setConfirmAction(null)}
                          />
                        )}
                        <button
                          onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 14,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: 'none',
                            background: u.isActive ? '#fee2e2' : '#dcfce7',
                            color: u.isActive ? '#b91c1c' : '#15803d',
                          }}
                        >
                          {u.isActive ? 'Desactivar' : 'Activar'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* PESTAÑA 2: CATÁLOGO DE TOURS (CREAR Y EDITAR)                 */}
      {/* ============================================================ */}
      {activeTab === 'tours' && (
        <section>
          <form onSubmit={handleTourSubmit} style={{ ...cardStyle, marginBottom: 32 }}>
            <h3 style={{ marginTop: 0 }}>{editingTourId ? 'Editar tour' : 'Nuevo tour'}</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', columnGap: 16 }}>
              <div>
                <label style={labelStyle}>Título</label>
                <input required value={form.title} onChange={(e) => setTourField('title', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Slug (URL) — vacío = se genera del título</label>
                <input value={form.slug} onChange={(e) => setTourField('slug', e.target.value)} placeholder={slugify(form.title)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Categoría</label>
                <select value={form.category} onChange={(e) => setTourField('category', e.target.value as TourCategory)} style={inputStyle}>
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Ubicación</label>
                <input required value={form.location} onChange={(e) => setTourField('location', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Precio por persona (COP)</label>
                <input required type="number" min={1000} step={1000} value={form.price_cop} onChange={(e) => setTourField('price_cop', Number(e.target.value))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Comisión vendedor (%)</label>
                <input required type="number" min={0} max={99} step={0.5} value={form.commission_pct} onChange={(e) => setTourField('commission_pct', Number(e.target.value))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Descuento por grupo: desde (personas)</label>
                <input type="number" min={2} max={20} step={1} value={form.group_min_people} onChange={(e) => setTourField('group_min_people', e.target.value)} placeholder="Sin descuento" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Descuento por grupo (%)</label>
                <input type="number" min={1} max={90} step={1} value={form.group_discount_pct} onChange={(e) => setTourField('group_discount_pct', e.target.value)} placeholder="Ej.: 10" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Calificación</label>
                <input required type="number" min={0} max={5} step={0.1} value={form.rating} onChange={(e) => setTourField('rating', Number(e.target.value))} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Color de portada</label>
                <input type="color" value={form.cover_color} onChange={(e) => setTourField('cover_color', e.target.value)} style={{ ...inputStyle, height: 42, padding: 4 }} />
              </div>
            </div>

            <label style={labelStyle}>Video 360° corto (opcional)</label>
            <input type="url" value={form.video_360_url} onChange={(e) => setTourField('video_360_url', e.target.value)} style={inputStyle} placeholder="https://…/tour-360.mp4" />
            <p style={{ margin: '-8px 0 16px', fontSize: 12.5, lineHeight: '18px', color: 'var(--muted)' }}>
              Enlace directo a un MP4 equirectangular (proporción 2:1) de 10 a 15 segundos: se repite en bucle en el visor. Para probar puedes usar {TEST_VIDEO_360_URL}
            </p>

            <label style={labelStyle}>Video completo en YouTube (opcional)</label>
            <input type="url" value={form.youtube_url} onChange={(e) => setTourField('youtube_url', e.target.value)} style={inputStyle} placeholder="https://youtu.be/…" />
            <p style={{ margin: '-8px 0 16px', fontSize: 12.5, lineHeight: '18px', color: 'var(--muted)' }}>
              Sube el video largo a YouTube como “No listado” (solo lo ve quien tiene el enlace) y pega aquí el enlace de Compartir.
            </p>

            <label style={labelStyle}>Qué incluye (uno por línea)</label>
            <textarea rows={4} value={form.includes} onChange={(e) => setTourField('includes', e.target.value)} style={inputStyle} />

            <label style={labelStyle}>Descripción</label>
            <textarea rows={4} value={form.description} onChange={(e) => setTourField('description', e.target.value)} style={inputStyle} />

            <label style={{ ...labelStyle, display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
              <input type="checkbox" checked={form.active} onChange={(e) => setTourField('active', e.target.checked)} />
              Visible en el catálogo
            </label>

            {tourMessage && (
              <p style={{ color: tourMessage.ok ? 'var(--brand)' : 'var(--accent)' }}>{tourMessage.text}</p>
            )}

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button type="submit" disabled={savingTour} style={buttonStyle}>
                {savingTour ? 'Guardando…' : editingTourId ? 'Guardar cambios' : 'Crear tour'}
              </button>
              {editingTourId && (
                <button type="button" onClick={() => startEditTour(null)} style={outlineButtonStyle}>
                  Cancelar edición
                </button>
              )}
            </div>
          </form>

          <h3>Tours ({tours.length})</h3>
          {tours.map((tour) => (
            <section
              key={tour.id}
              style={{ ...cardStyle, marginBottom: 12, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', opacity: tour.active ? 1 : 0.6 }}
            >
              <div style={{ width: 48, height: 48, borderRadius: 12, background: tour.cover_color, flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontWeight: 600 }}>
                  {tour.title} {!tour.active && <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(oculto)</span>}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {tour.location} · ${tour.price_cop.toLocaleString('es-CO')} · {tour.commission_pct}% comisión
                  {tour.group_min_people ? ` · grupo ${tour.group_min_people}+ −${Number(tour.group_discount_pct)} %` : ''}
                </div>
              </div>
              <button onClick={() => startEditTour(tour)} style={outlineButtonStyle}>Editar</button>
              <button onClick={() => toggleTourActive(tour)} style={outlineButtonStyle}>
                {tour.active ? 'Ocultar' : 'Mostrar'}
              </button>
            </section>
          ))}
        </section>
      )}
    </>
  );
}

function ActionMessage({ message }: { message: { ok: boolean; text: string } }) {
  return (
    <div
      role="status"
      style={{
        padding: '10px 16px',
        borderRadius: 10,
        background: message.ok ? '#f0fdf4' : '#fef2f2',
        color: message.ok ? '#15803d' : '#b91c1c',
        border: `1px solid ${message.ok ? '#bbf7d0' : '#fecaca'}`,
        marginBottom: 16,
        fontSize: 14,
      }}
    >
      {message.text}
    </div>
  );
}

// Botón de dos pasos: el primer clic muestra la confirmación; el segundo hace el cambio
function ConfirmButton({
  pending,
  label,
  confirmLabel,
  onFirstClick,
  onConfirm,
  onCancel,
}: {
  pending: boolean;
  label: string;
  confirmLabel: string;
  onFirstClick: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const base = { padding: '6px 12px', fontSize: 12 };
  if (!pending) {
    return (
      <button onClick={onFirstClick} style={{ ...outlineButtonStyle, ...base, color: '#1B4D3E', borderColor: '#1B4D3E' }}>
        {label}
      </button>
    );
  }
  return (
    <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
      <button onClick={onConfirm} style={{ ...buttonStyle, ...base, background: '#1B4D3E' }}>
        {confirmLabel}
      </button>
      <button onClick={onCancel} style={{ ...outlineButtonStyle, ...base }}>
        Cancelar
      </button>
    </span>
  );
}
