import { useEffect, useMemo, useState } from 'react';
import { AboutAndCategories } from './components/AboutAndCategories';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { HamletAndMapSection } from './components/HamletAndMapSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { UmkmDetailModal } from './components/UmkmDetailModal';
import {
  UMKM_LIST,
  getMinPrice,
  type KategoriId,
  type NamaDusun,
  type SortOption,
  type UmkmItem,
} from './data/umkmData';

function getInitialUmkmFromUrl(): UmkmItem | null {
  if (typeof window === 'undefined') return null;
  const umkmId = new URLSearchParams(window.location.search).get('umkm');
  if (!umkmId) return null;
  return UMKM_LIST.find((item) => item.id === umkmId) ?? null;
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    KategoriId | 'semua'
  >('semua');
  const [selectedDusun, setSelectedDusun] = useState<NamaDusun | 'semua'>(
    'semua'
  );
  const [onlyUnggulan, setOnlyUnggulan] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('unggulan');
  const [activeUmkm, setActiveUmkm] = useState<UmkmItem | null>(
    getInitialUmkmFromUrl
  );

  useEffect(() => {
    const handlePopState = () => {
      setActiveUmkm(getInitialUmkmFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sinkronkan URL query ?umkm=... agar profil bisa dibagikan langsung
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeUmkm) {
      url.searchParams.set('umkm', activeUmkm.id);
    } else {
      url.searchParams.delete('umkm');
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeUmkm]);

  const filteredUmkm = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    const filtered = UMKM_LIST.filter((item) => {
      const matchesCategory =
        selectedCategory === 'semua' || item.kategori === selectedCategory;
      const matchesDusun =
        selectedDusun === 'semua' || item.dusun === selectedDusun;
      const matchesUnggulan = !onlyUnggulan || Boolean(item.unggulan);

      if (!matchesCategory || !matchesDusun || !matchesUnggulan) {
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

    return [...filtered].sort((a, b) => {
      if (sortBy === 'nama-asc') {
        return a.namaUsaha.localeCompare(b.namaUsaha, 'id');
      }
      if (sortBy === 'harga-termurah') {
        return getMinPrice(a.kisaranHarga) - getMinPrice(b.kisaranHarga);
      }
      return Number(Boolean(b.unggulan)) - Number(Boolean(a.unggulan));
    });
  }, [searchQuery, selectedCategory, selectedDusun, onlyUnggulan, sortBy]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategoryFromStrip = (kategori: KategoriId) => {
    // Toggle off jika kategori aktif diklik ulang; selalu reset dusun, unggulan & pencarian agar tidak menghasilkan 0 data
    setSelectedCategory((prev) => (prev === kategori ? 'semua' : kategori));
    setSelectedDusun('semua');
    setOnlyUnggulan(false);
    setSearchQuery('');
    scrollToSection('katalog');
  };

  const handleSelectDusunFromSection = (dusun: NamaDusun) => {
    setSelectedDusun(dusun);
    setSelectedCategory('semua');
    setOnlyUnggulan(false);
    setSearchQuery('');
    scrollToSection('katalog');
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('semua');
    setSelectedDusun('semua');
    setOnlyUnggulan(false);
    setSortBy('unggulan');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#1F2922]">
      <Navbar onExploreClick={() => scrollToSection('katalog')} />

      <main id="konten-utama" tabIndex={-1} className="flex-1 focus:outline-none">
        <HeroSection
          onExploreCatalog={() => scrollToSection('katalog')}
          onExploreDusun={() => scrollToSection('dusun')}
        />

        <AboutAndCategories
          activeCategory={selectedCategory}
          onSelectCategory={handleSelectCategoryFromStrip}
        />

        <CatalogSection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedDusun={selectedDusun}
          onDusunChange={setSelectedDusun}
          onlyUnggulan={onlyUnggulan}
          onOnlyUnggulanChange={setOnlyUnggulan}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          filteredUmkm={filteredUmkm}
          onResetFilters={handleResetFilters}
          onSelectUmkm={setActiveUmkm}
        />

        <HamletAndMapSection
          selectedDusun={selectedDusun}
          onSelectDusun={handleSelectDusunFromSection}
        />
      </main>

      <Footer />

      <UmkmDetailModal
        umkm={activeUmkm}
        onClose={() => setActiveUmkm(null)}
      />
    </div>
  );
}
