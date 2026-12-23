import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AboutAndCategories } from './components/AboutAndCategories';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { HamletAndMapSection } from './components/HamletAndMapSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { UmkmDetailModal } from './components/UmkmDetailModal';
import {
  attachBundledPhotoFallback,
  STATUS_DATA_SEMENTARA,
  UMKM_LIST,
  type KategoriId,
  type NamaDusun,
  type UmkmItem,
} from './data/umkmData';
import { apiClient } from './services/apiClient';

const LazyAdminApp = lazy(() => import('./admin/AdminApp'));

function isCurrentPathAdmin(): boolean {
  if (typeof window === 'undefined') return false;
  return /^\/admin(\/|$)/.test(window.location.pathname);
}

function getUmkmIdFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('umkm');
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(isCurrentPathAdmin);
  const [umkmItems, setUmkmItems] = useState<UmkmItem[]>(UMKM_LIST);
  const [isSampleData, setIsSampleData] = useState(STATUS_DATA_SEMENTARA);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    KategoriId | 'semua'
  >('semua');
  const [selectedDusun, setSelectedDusun] = useState<NamaDusun | 'semua'>(
    'semua'
  );
  const [activeUmkmId, setActiveUmkmId] = useState<string | null>(
    getUmkmIdFromUrl
  );

  const activeUmkm = useMemo(
    () =>
      activeUmkmId
        ? umkmItems.find((item) => item.id === activeUmkmId) ?? null
        : null,
    [activeUmkmId, umkmItems]
  );

  const refreshPublicCatalog = useCallback(async () => {
    try {
      const res = await apiClient.getPublicUmkm();
      setUmkmItems(res.items.map(attachBundledPhotoFallback));
      setIsSampleData(
        res.storageMode !== 'supabase' || Boolean(res.isSampleFallback)
      );
    } catch {
      // Tetap gunakan UMKM_LIST lokal bila dijalankan sebagai static preview murni
    }
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(isCurrentPathAdmin());
      setActiveUmkmId(getUmkmIdFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sinkronkan URL query ?umkm=... pada halaman katalog publik
  useEffect(() => {
    if (isAdminRoute) return;
    const url = new URL(window.location.href);
    if (activeUmkmId) {
      url.searchParams.set('umkm', activeUmkmId);
    } else {
      url.searchParams.delete('umkm');
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeUmkmId, isAdminRoute]);

  const navigateTo = (targetPath: '/' | '/admin') => {
    window.history.pushState({}, '', targetPath);
    setIsAdminRoute(targetPath === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const filteredUmkm = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    return umkmItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'semua' || item.kategori === selectedCategory;
      const matchesDusun =
        selectedDusun === 'semua' || item.dusun === selectedDusun;

      if (!matchesCategory || !matchesDusun) {
        return false;
      }

      if (!keyword) {
        return true;
      }

      const produkMatch = item.produkUnggulan.some((produk) =>
        produk.nama.toLowerCase().includes(keyword)
      );

      return (
        item.namaUsaha.toLowerCase().includes(keyword) ||
        item.deskripsiSingkat.toLowerCase().includes(keyword) ||
        item.dusun.toLowerCase().includes(keyword) ||
        item.namaPemilik.toLowerCase().includes(keyword) ||
        produkMatch
      );
    });
  }, [umkmItems, searchQuery, selectedCategory, selectedDusun]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategoryFromStrip = (kategori: KategoriId) => {
    setSelectedCategory((prev) => (prev === kategori ? 'semua' : kategori));
    setSelectedDusun('semua');
    setSearchQuery('');
    scrollToSection('katalog');
  };

  const handleSelectDusunFromSection = (dusun: NamaDusun) => {
    setSelectedDusun(dusun);
    setSelectedCategory('semua');
    setSearchQuery('');
    scrollToSection('katalog');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('semua');
    setSelectedDusun('semua');
  };

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#F7F5EE] flex items-center justify-center p-6">
            <p className="text-sm font-semibold text-[#1B5E3C]">
              Memuat Dashboard Admin Desa Jahiang...
            </p>
          </div>
        }
      >
        <LazyAdminApp
          onBackToCatalog={() => {
            void refreshPublicCatalog();
            navigateTo('/');
          }}
          onCatalogMutated={() => {
            void refreshPublicCatalog();
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#1F2922]">
      <Navbar onExploreClick={() => scrollToSection('katalog')} />

      <main
        id="konten-utama"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        <HeroSection
          totalUmkmCount={umkmItems.length}
          onExploreCatalog={() => scrollToSection('katalog')}
          onExploreDusun={() => scrollToSection('dusun')}
        />

        <AboutAndCategories
          allUmkm={umkmItems}
          activeCategory={selectedCategory}
          onSelectCategory={handleSelectCategoryFromStrip}
        />

        <CatalogSection
          allUmkm={umkmItems}
          isSampleData={isSampleData}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedDusun={selectedDusun}
          onDusunChange={setSelectedDusun}
          filteredUmkm={filteredUmkm}
          onResetFilters={handleResetFilters}
          onSelectUmkm={(umkm) => setActiveUmkmId(umkm.id)}
        />

        <HamletAndMapSection
          allUmkm={umkmItems}
          selectedDusun={selectedDusun}
          onSelectDusun={handleSelectDusunFromSection}
        />
      </main>

      <Footer onOpenAdmin={() => navigateTo('/admin')} />

      <UmkmDetailModal
        umkm={activeUmkm}
        onClose={() => setActiveUmkmId(null)}
      />
    </div>
  );
}
