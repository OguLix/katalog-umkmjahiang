import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutAndCategories } from './components/AboutAndCategories';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { HamletAndMapSection } from './components/HamletAndMapSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { UmkmDetailModal } from './components/UmkmDetailModal';
import {
  UMKM_LIST,
  type KategoriId,
  type NamaDusun,
  type UmkmItem,
} from './data/umkmData';

function getInitialUmkmFromUrl(): UmkmItem | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const umkmId = params.get('umkm');
  if (!umkmId) return null;
  return UMKM_LIST.find((item) => item.id === umkmId) ?? null;
}

function syncUmkmUrlParam(umkmId: string | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (umkmId) {
    url.searchParams.set('umkm', umkmId);
  } else {
    url.searchParams.delete('umkm');
  }
  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(null, '', nextUrl);
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    KategoriId | 'semua'
  >('semua');
  const [selectedDusun, setSelectedDusun] = useState<NamaDusun | 'semua'>(
    'semua'
  );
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

  const handleOpenUmkm = useCallback((umkm: UmkmItem) => {
    setActiveUmkm(umkm);
    syncUmkmUrlParam(umkm.id);
  }, []);

  const handleCloseUmkm = useCallback(() => {
    setActiveUmkm(null);
    syncUmkmUrlParam(null);
  }, []);

  const filteredUmkm = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();

    return UMKM_LIST.filter((item) => {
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
  }, [searchQuery, selectedCategory, selectedDusun]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCategoryFromAbout = (kategori: KategoriId) => {
    setSelectedCategory(kategori);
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#1F2922]">
      <Navbar onExploreClick={() => scrollToSection('katalog')} />

      <main className="flex-1">
        <HeroSection
          onExploreCatalog={() => scrollToSection('katalog')}
          onExploreAbout={() => scrollToSection('tentang')}
        />

        <AboutAndCategories
          activeCategory={selectedCategory}
          onSelectCategory={handleSelectCategoryFromAbout}
        />

        <CatalogSection
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedDusun={selectedDusun}
          onDusunChange={setSelectedDusun}
          filteredUmkm={filteredUmkm}
          onResetFilters={handleResetFilters}
          onSelectUmkm={handleOpenUmkm}
        />

        <HamletAndMapSection
          selectedDusun={selectedDusun}
          onSelectDusun={handleSelectDusunFromSection}
        />
      </main>

      <Footer />

      <UmkmDetailModal umkm={activeUmkm} onClose={handleCloseUmkm} />
    </div>
  );
}
