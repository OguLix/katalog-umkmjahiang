-- ============================================================================
-- SKEMA DATABASE SUPABASE (POSTGRESQL) - E-KATALOG UMKM DESA JAHIANG
-- ============================================================================
-- Cara Pemasangan:
-- 1. Buka Supabase Dashboard -> SQL Editor -> New Query.
-- 2. Tempel seluruh isi file ini lalu klik "Run".
-- 3. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di Vercel / Cloudflare.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabel Master UMKM
create table if not exists public.umkm (
  id text primary key,
  nama_usaha text not null,
  kategori text not null check (kategori in ('kuliner', 'kerajinan', 'hasil-bumi', 'jasa')),
  dusun text not null check (dusun in (
    'Dusun Jahiang',
    'Dusun Wanasari',
    'Dusun Mekarjaya',
    'Dusun Sindangpalay',
    'Dusun Cikareo'
  )),
  unggulan boolean not null default false,
  foto text not null default '',
  fallback_tema text not null default 'kuliner-keripik',
  deskripsi_singkat text not null,
  cerita_usaha text not null,
  nama_pemilik text not null,
  alamat_lengkap text not null,
  jam_operasional text not null,
  kisaran_harga text not null,
  produk_unggulan jsonb not null default '[]'::jsonb,
  whatsapp text not null,
  shopee_url text,
  tiktok_shop_url text,
  google_maps_url text not null,
  tahun_berdiri text,
  is_published boolean not null default true,
  urutan integer not null default 100,
  -- Dienkripsi di server memakai AES-256-GCM sebelum disimpan
  catatan_internal_enc text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text
);

create index if not exists idx_umkm_published_order
  on public.umkm (is_published, urutan asc, created_at desc);

create index if not exists idx_umkm_kategori
  on public.umkm (kategori)
  where is_published = true;

create index if not exists idx_umkm_dusun
  on public.umkm (dusun)
  where is_published = true;

-- 2. Tabel Akun Perangkat Desa / Admin (Password di-hash PBKDF2-HMAC-SHA512)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  display_name text not null,
  password_hash text not null,
  role text not null default 'operator' check (role in ('super_admin', 'operator')),
  is_active boolean not null default true,
  -- Kontak pribadi operator dienkripsi memakai AES-256-GCM
  contact_enc text,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

-- 3. Tabel Audit Log Kriptografi (Jejak Integritas SHA-256)
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_username text not null,
  action text not null,
  target_id text,
  summary text not null,
  payload_sha256 text not null
);

create index if not exists idx_audit_logs_created_at
  on public.audit_logs (created_at desc);

-- 4. Tabel Rate Limiting Login Terdistribusi (Anti Brute-Force Serverless)
create table if not exists public.login_attempts (
  attempt_key text primary key,
  fail_count integer not null default 0,
  first_failed_at timestamptz not null default now(),
  locked_until timestamptz
);

-- ============================================================================
-- KEAMANAN ROW LEVEL SECURITY (RLS) & PEMBATASAN AKSES DATA API
-- ============================================================================
alter table public.umkm enable row level security;
alter table public.admin_users enable row level security;
alter table public.audit_logs enable row level security;
alter table public.login_attempts enable row level security;

-- Cabut semua hak akses langsung anon/authenticated dari tabel sensitif
-- (Hanya API server dengan service_role yang boleh mengaksesnya)
revoke all on table public.admin_users from anon, authenticated;
revoke all on table public.audit_logs from anon, authenticated;
revoke all on table public.login_attempts from anon, authenticated;
revoke all on table public.umkm from anon, authenticated;

-- Publik hanya boleh membaca kolom non-sensitif via endpoint /api/umkm;
-- jika suatu saat memakai publishable key, batasi SELECT hanya pada baris tayang
-- dan tetap lindungi kolom catatan_internal_enc.
grant select (
  id, nama_usaha, kategori, dusun, unggulan, foto, fallback_tema,
  deskripsi_singkat, cerita_usaha, nama_pemilik, alamat_lengkap,
  jam_operasional, kisaran_harga, produk_unggulan, whatsapp,
  shopee_url, tiktok_shop_url, google_maps_url, tahun_berdiri,
  is_published, urutan, created_at, updated_at
) on table public.umkm to anon, authenticated;

drop policy if exists "umkm_public_read_published" on public.umkm;
create policy "umkm_public_read_published"
  on public.umkm
  for select
  to anon, authenticated
  using (is_published = true);

-- ============================================================================
-- BUCKET STORAGE FOTO UMKM (Maks. 2 MB, Hanya JPEG/PNG/WebP)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'umkm-images',
  'umkm-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "umkm_images_public_read" on storage.objects;
create policy "umkm_images_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'umkm-images');
