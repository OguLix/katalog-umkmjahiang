import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { UmkmVisual } from '../components/UmkmVisual';
import { DesaJahiangLogo, VillageLogo } from '../components/VillageLogo';
import {
  attachBundledPhotoFallback,
  DUSUN_LIST,
  getNamaKategoriPendek,
  KATEGORI_LIST,
  type KategoriId,
  type NamaDusun,
} from '../data/umkmData';
import type { AdminUmkmRecord } from '../../server/types';
import {
  apiClient,
  type AuthSessionUser,
  type StorageModeClient,
} from '../services/apiClient';
import { LoginPage } from './LoginPage';
import { SecurityAndUsersPanel } from './SecurityAndUsersPanel';
import { UmkmFormModal } from './UmkmFormModal';

interface AdminAppProps {
  onBackToCatalog: () => void;
  onCatalogMutated: () => void;
}

type AdminTab = 'umkm' | 'security';

export default function AdminApp({
  onBackToCatalog,
  onCatalogMutated,
}: AdminAppProps) {
  const [checkingSession, setCheckingSession] = useState(true);
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [storageMode, setStorageMode] =
    useState<StorageModeClient>('local-dev');

  const [activeTab, setActiveTab] = useState<AdminTab>('umkm');
  const [items, setItems] = useState<AdminUmkmRecord[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filter daftar admin
  const [search, setSearch] = useState('');
  const [filterKat, setFilterKat] = useState<KategoriId | 'semua'>('semua');
  const [filterDusun, setFilterDusun] = useState<NamaDusun | 'semua'>('semua');

  // Modal tambah / edit & konfirmasi hapus
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminUmkmRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadUmkmList = useCallback(async () => {
    setLoadingItems(true);
    try {
      const res = await apiClient.listAdminUmkm();
      setItems(res.items);
      setStorageMode(res.storageMode);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Gagal memuat daftar UMKM.'
      );
    } finally {
      setLoadingItems(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await apiClient.getSession();
        if (!active) return;
        setStorageMode(session.storageMode);
        if (session.authenticated && session.user) {
          setUser(session.user);
        }
      } catch {
        // Tetap tampilkan halaman login
      } finally {
        if (active) setCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      void loadUmkmList();
    }
  }, [user, loadUmkmList]);

  const handleLogout = async () => {
    try {
      await apiClient.logout();
    } finally {
      setUser(null);
      setItems([]);
    }
  };

  const handleTogglePublish = async (item: AdminUmkmRecord) => {
    try {
      const res = await apiClient.updateUmkm(item.id, {
        ...item,
        isPublished: !item.isPublished,
      });
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? res.item : x))
      );
      onCatalogMutated();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Gagal mengubah status tayang.'
      );
    }
  };

  const handleDeleteConfirmed = async (id: string) => {
    try {
      await apiClient.deleteUmkm(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      setConfirmDeleteId(null);
      setFeedback('Data UMKM berhasil dihapus.');
      onCatalogMutated();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Gagal menghapus data UMKM.'
      );
    }
  };

  const handleSeedInitial = async () => {
    setLoadingItems(true);
    try {
      const res = await apiClient.seedInitialUmkm();
      setItems(res.items);
      setFeedback(`${res.count} data contoh UMKM berhasil dimuat ke database.`);
      onCatalogMutated();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Gagal memuat data awal.'
      );
    } finally {
      setLoadingItems(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (filterKat !== 'semua' && item.kategori !== filterKat) return false;
      if (filterDusun !== 'semua' && item.dusun !== filterDusun) return false;
      if (!q) return true;
      return (
        item.namaUsaha.toLowerCase().includes(q) ||
        item.namaPemilik.toLowerCase().includes(q) ||
        item.dusun.toLowerCase().includes(q)
      );
    });
  }, [items, search, filterKat, filterDusun]);

  const publishedCount = items.filter((i) => i.isPublished).length;
  const draftCount = items.length - publishedCount;
  const dusunCovered = new Set(items.map((i) => i.dusun)).size;

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#F7F5EE] flex items-center justify-center p-6">
        <p className="text-sm font-semibold text-[#1B5E3C]">
          Memeriksa sesi perangkat desa...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        storageMode={storageMode}
        onLoginSuccess={(loggedInUser, mode) => {
          setUser(loggedInUser);
          setStorageMode(mode);
        }}
        onBackToCatalog={onBackToCatalog}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#1F2922]">
      {/* Top Bar Admin */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2DDD0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <DesaJahiangLogo size="sm" />
            <VillageLogo size="sm" />
            <div className="truncate">
              <span className="block font-display text-base font-bold text-[#1B5E3C] truncate">
                Dashboard UMKM Desa Jahiang
              </span>
              <span className="block text-[11px] text-[#4A554E] truncate">
                {user.displayName} (@{user.username} ·{' '}
                {user.role === 'super_admin' ? 'Super Admin' : 'Operator'})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#1B5E3C] bg-[#F7F5EE] hover:bg-[#E3EFE8] rounded-lg transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Lihat Katalog</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#A64B17] hover:bg-[#FEE2E2]/60 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {storageMode === 'local-dev' && (
          <div className="p-3.5 rounded-xl bg-[#E3EFE8] border border-[#1B5E3C]/30 text-xs text-[#14482E] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Mode Uji Lokal:</strong> Data disimpan di memori server
              dev. Hubungkan variabel Supabase saat deploy ke Vercel /
              Cloudflare Pages agar tersimpan permanen di cloud.
            </span>
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-white border border-[#1B5E3C]/40 text-sm font-medium text-[#14482E] flex items-center justify-between gap-3"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-bold underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Navigasi Tab Admin */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Menu Dashboard Admin"
            className="inline-flex p-1 rounded-xl bg-white border border-[#E2DDD0] gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'umkm'}
              onClick={() => setActiveTab('umkm')}
              className={`min-h-[42px] px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                activeTab === 'umkm'
                  ? 'bg-[#1B5E3C] text-white'
                  : 'text-[#4A554E] hover:text-[#1F2922]'
              }`}
            >
              Kelola Data UMKM ({items.length})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'security'}
              onClick={() => setActiveTab('security')}
              className={`min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                activeTab === 'security'
                  ? 'bg-[#1B5E3C] text-white'
                  : 'text-[#4A554E] hover:text-[#1F2922]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Keamanan, Akun & Backup</span>
            </button>
          </div>

          {activeTab === 'umkm' && (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setEditorOpen(true);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah UMKM Baru</span>
            </button>
          )}
        </div>

        {activeTab === 'umkm' ? (
          <div className="space-y-5">
            {/* 4 Kartu Ringkasan */}
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-white border border-[#E2DDD0] rounded-2xl p-4">
                <dt className="text-xs font-medium text-[#4A554E]">
                  Total UMKM
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[#1B5E3C] tabular-nums">
                  {items.length}
                </dd>
              </div>
              <div className="bg-white border border-[#E2DDD0] rounded-2xl p-4">
                <dt className="text-xs font-medium text-[#4A554E]">
                  Tayang di Publik
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[#14482E] tabular-nums">
                  {publishedCount}
                </dd>
              </div>
              <div className="bg-white border border-[#E2DDD0] rounded-2xl p-4">
                <dt className="text-xs font-medium text-[#4A554E]">
                  Disembunyikan (Draft)
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[#A64B17] tabular-nums">
                  {draftCount}
                </dd>
              </div>
              <div className="bg-white border border-[#E2DDD0] rounded-2xl p-4">
                <dt className="text-xs font-medium text-[#4A554E]">
                  Dusun Terisi
                </dt>
                <dd className="mt-1 font-display text-2xl font-bold text-[#1B5E3C] tabular-nums">
                  {dusunCovered} / {DUSUN_LIST.length}
                </dd>
              </div>
            </dl>

            {/* Filter & Pencarian */}
            <div className="bg-white border border-[#E2DDD0] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-6 relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A554E]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama usaha atau pemilik..."
                  aria-label="Cari UMKM"
                  className="w-full h-11 pl-10 pr-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/60 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={filterKat}
                  onChange={(e) =>
                    setFilterKat(e.target.value as KategoriId | 'semua')
                  }
                  aria-label="Filter kategori"
                  className="w-full h-11 px-3 text-sm bg-[#F7F5EE] border border-[#8C8577]/60 rounded-lg"
                >
                  <option value="semua">Semua Kategori</option>
                  {KATEGORI_LIST.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.namaPendek}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <select
                  value={filterDusun}
                  onChange={(e) =>
                    setFilterDusun(e.target.value as NamaDusun | 'semua')
                  }
                  aria-label="Filter dusun"
                  className="w-full h-11 px-3 text-sm bg-[#F7F5EE] border border-[#8C8577]/60 rounded-lg"
                >
                  <option value="semua">Semua Dusun</option>
                  {DUSUN_LIST.map((d) => (
                    <option key={d.nama} value={d.nama}>
                      {d.nama}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Daftar UMKM */}
            {loadingItems ? (
              <div className="bg-white border border-[#E2DDD0] rounded-2xl p-10 text-center text-sm text-[#4A554E]">
                Memuat daftar UMKM...
              </div>
            ) : items.length === 0 ? (
              <div className="bg-white border border-[#E2DDD0] rounded-2xl p-10 text-center space-y-4">
                <p className="font-display text-xl font-bold text-[#1B5E3C]">
                  Database UMKM Masih Kosong
                </p>
                <p className="text-sm text-[#4A554E] max-w-md mx-auto">
                  Klik tombol <strong>Tambah UMKM Baru</strong> untuk mulai
                  memasukkan hasil pendataan lapangan, atau muat 9 data contoh
                  sebagai template awal.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItem(null);
                      setEditorOpen(true);
                    }}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Tambah UMKM Pertama</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSeedInitial}
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg"
                  >
                    <Database className="h-4 w-4" aria-hidden="true" />
                    <span>Muat 9 Data Contoh Awal</span>
                  </button>
                </div>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="bg-white border border-[#E2DDD0] rounded-2xl p-8 text-center text-sm text-[#4A554E]">
                Tidak ada UMKM yang cocok dengan pencarian.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredItems.map((raw) => {
                  const item = attachBundledPhotoFallback(raw);
                  const isDeleting = confirmDeleteId === raw.id;

                  return (
                    <article
                      key={raw.id}
                      className="bg-white border border-[#E2DDD0] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                        <div className="h-16 w-20 rounded-xl overflow-hidden bg-[#EDE9DC] border border-[#E2DDD0] shrink-0">
                          <UmkmVisual
                            foto={item.foto}
                            alt={item.namaUsaha}
                            fallbackTema={item.fallbackTema}
                            namaUsaha={item.namaUsaha}
                            className="w-full h-full"
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                            <span
                              className={`px-2 py-0.5 rounded ${
                                raw.isPublished
                                  ? 'bg-[#E3EFE8] text-[#14482E]'
                                  : 'bg-[#EFECE2] text-[#A64B17]'
                              }`}
                            >
                              {raw.isPublished ? 'Tayang' : 'Draft'}
                            </span>
                            {raw.unggulan && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EAB308] text-[#1F2922]">
                                <Star
                                  className="h-3 w-3 fill-[#1F2922]"
                                  aria-hidden="true"
                                />
                                <span>Unggulan</span>
                              </span>
                            )}
                            <span className="text-[#A64B17]">
                              {getNamaKategoriPendek(raw.kategori)}
                            </span>
                            <span className="text-[#4A554E]">·</span>
                            <span className="text-[#3B6649]">{raw.dusun}</span>
                          </div>

                          <h3 className="mt-1 font-display text-base sm:text-lg font-bold text-[#1F2922] truncate">
                            {raw.namaUsaha}
                          </h3>

                          <p className="text-xs text-[#4A554E] truncate">
                            Pemilik: {raw.namaPemilik} · WA: +{raw.whatsapp} ·{' '}
                            {raw.kisaranHarga}
                          </p>

                          {raw.catatanInternal && (
                            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#14482E]">
                              <Lock
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span>Catatan: {raw.catatanInternal}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(raw)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1F2922] bg-[#F7F5EE] hover:bg-[#EFECE2] border border-[#E2DDD0] rounded-lg"
                        >
                          {raw.isPublished ? (
                            <>
                              <EyeOff
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Sembunyikan</span>
                            </>
                          ) : (
                            <>
                              <Eye
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Tayangkan</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(raw);
                            setEditorOpen(true);
                          }}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        {isDeleting ? (
                          <div className="inline-flex items-center gap-1.5 bg-[#FEE2E2] px-2.5 py-1 rounded-lg">
                            <button
                              type="button"
                              onClick={() => handleDeleteConfirmed(raw.id)}
                              className="min-h-[32px] px-2.5 text-xs font-bold text-white bg-[#991B1B] rounded"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[32px] px-2 text-xs font-semibold text-[#7F1D1D]"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(raw.id)}
                            aria-label={`Hapus ${raw.namaUsaha}`}
                            className="min-h-[40px] px-2.5 py-1.5 text-xs font-semibold text-[#A64B17] hover:bg-[#FEE2E2]/70 rounded-lg"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <SecurityAndUsersPanel
            currentUser={user}
            onBackupRestored={(restoredItems) => {
              setItems(restoredItems);
              onCatalogMutated();
            }}
          />
        )}
      </main>

      {editorOpen && (
        <UmkmFormModal
          initialData={editingItem}
          onClose={() => {
            setEditorOpen(false);
            setEditingItem(null);
          }}
          onSaved={(saved) => {
            setItems((prev) => {
              const exists = prev.some((x) => x.id === saved.id);
              return exists
                ? prev.map((x) => (x.id === saved.id ? saved : x))
                : [saved, ...prev];
            });
            setEditorOpen(false);
            setEditingItem(null);
            setFeedback(`Data "${saved.namaUsaha}" berhasil disimpan.`);
            onCatalogMutated();
          }}
        />
      )}
    </div>
  );
}
