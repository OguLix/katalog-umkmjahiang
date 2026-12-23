import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { DesaJahiangLogo, VillageLogo } from '../components/VillageLogo';
import {
  apiClient,
  type AuthSessionUser,
  type StorageModeClient,
} from '../services/apiClient';

interface LoginPageProps {
  storageMode: StorageModeClient;
  onLoginSuccess: (user: AuthSessionUser, mode: StorageModeClient) => void;
  onBackToCatalog: () => void;
}

export function LoginPage({
  storageMode,
  onLoginSuccess,
  onBackToCatalog,
}: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await apiClient.login(username, password);
      onLoginSuccess(res.user, res.storageMode);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal masuk ke dashboard.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#1F2922] flex flex-col justify-between px-4 py-8">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="min-h-[44px] inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[#1B5E3C] hover:bg-[#E3EFE8] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Katalog Publik</span>
        </button>
      </div>

      <main className="max-w-md w-full mx-auto my-6">
        <div className="bg-white border border-[#E2DDD0] rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2.5 mb-5">
            <DesaJahiangLogo size="md" />
            <VillageLogo size="md" />
            <div>
              <h1 className="font-display text-xl font-bold text-[#1B5E3C] leading-tight">
                Admin UMKM Desa Jahiang
              </h1>
              <p className="text-xs text-[#4A554E]">
                Portal Pengelolaan Data Perangkat Desa
              </p>
            </div>
          </div>

          {storageMode === 'local-dev' && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#E3EFE8] border border-[#1B5E3C]/30 text-xs text-[#14482E] space-y-1">
              <p className="font-bold">Mode Uji Lokal Aktif (Tanpa Supabase)</p>
              <p>
                Username uji: <code className="font-bold">admin</code> ·
                Password: <code className="font-bold">Jahiang130!</code>
              </p>
            </div>
          )}

          {storageMode === 'unconfigured-prod' && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#FEF3C7] border border-[#A64B17]/30 text-xs text-[#1F2922] space-y-1">
              <p className="font-bold text-[#A64B17]">
                Database Produksi Belum Dikonfigurasi
              </p>
              <p>
                Isi <code>SUPABASE_URL</code>,{' '}
                <code>SUPABASE_SERVICE_ROLE_KEY</code>,{' '}
                <code>AUTH_SECRET</code>, <code>ADMIN_INITIAL_USERNAME</code>,
                dan <code>ADMIN_INITIAL_PASSWORD</code> di pengaturan Vercel
                atau Cloudflare Pages.
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-xl bg-[#FEE2E2] border border-[#991B1B]/30 text-sm font-medium text-[#7F1D1D]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-sm font-semibold text-[#1F2922] mb-1.5"
              >
                Username Perangkat Desa
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: admin_jahiang"
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C] focus:ring-2 focus:ring-[#1B5E3C]/20"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[#1F2922] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full h-11 pl-3.5 pr-12 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C] focus:ring-2 focus:ring-[#1B5E3C]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan password' : 'Tampilkan password'
                  }
                  className="absolute right-0 top-1/2 -translate-y-1/2 h-11 w-11 inline-flex items-center justify-center text-[#4A554E] hover:text-[#1F2922] rounded-r-lg"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || storageMode === 'unconfigured-prod'}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E2DDD0] flex items-start gap-2.5 text-xs text-[#4A554E]">
            <ShieldCheck
              className="h-4 w-4 text-[#1B5E3C] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Dilindungi kriptografi <strong>PBKDF2-HMAC-SHA512</strong>, sesi
              cookie <strong>HttpOnly HMAC-SHA256</strong>, dan enkripsi data{' '}
              <strong>AES-256-GCM</strong>.
            </p>
          </div>
        </div>
      </main>

      <p className="text-center text-xs text-[#4A554E]">
        © 2026 Pemerintah Desa Jahiang · KKN Tematik 130 UNSIL
      </p>
    </div>
  );
}
