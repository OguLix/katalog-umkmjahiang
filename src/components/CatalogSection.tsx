import {
  ChevronDown,
  Eye,
  MessageCircle,
  RotateCcw,
  Search,
  ShoppingBag,
  Star,
  Store,
  X,
} from 'lucide-react';
import {
  DUSUN_LIST,
  KATEGORI_LIST,
  UMKM_LIST,
  buildWhatsAppLink,
  getNamaKategoriPendek,
  type KategoriId,
  type NamaDusun,
  type UmkmItem,
} from '../data/umkmData';
import { UmkmVisual } from './UmkmVisual';

interface CatalogSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: KategoriId | 'semua';
  onCategoryChange: (kategori: KategoriId | 'semua') => void;
  selectedDusun: NamaDusun | 'semua';
  onDusunChange: (dusun: NamaDusun | 'semua') => void;
  filteredUmkm: UmkmItem[];
  onResetFilters: () => void;
  onSelectUmkm: (umkm: UmkmItem) => void;
}

export function CatalogSection({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDusun,
  onDusunChange,
  filteredUmkm,
  onResetFilters,
  onSelectUmkm,
}: CatalogSectionProps) {
  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'semua' ||
    selectedDusun !== 'semua';

  const getCountForCategory = (kat: KategoriId | 'semua') => {
    return UMKM_LIST.filter((item) => {
      const matchesKat = kat === 'semua' || item.kategori === kat;
      const matchesDusun =
        selectedDusun === 'semua' || item.dusun === selectedDusun;
      return matchesKat && matchesDusun;
    }).length;
  };

  return (
    <section
      id="katalog"
      className="py-16 sm:py-20 bg-[#F7F5EE]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Katalog */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-[#B45309]">
              E-Katalog Digital Desa
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-[2.125rem] font-bold text-[#1B5E3C] leading-tight [text-wrap:balance]">
              Jelajahi Produk & Usaha Warga Desa Jahiang
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#4A554E]">
              Cari usaha berdasarkan nama produk, kategori, atau dusun, lalu
              hubungi pemilik usaha langsung melalui WhatsApp.
            </p>
          </div>

          <div className="text-sm text-[#4A554E] tabular-nums shrink-0">
            Menampilkan{' '}
            <strong className="font-semibold text-[#1F2922]">
              {filteredUmkm.length}
            </strong>{' '}
            dari{' '}
            <strong className="font-semibold text-[#1F2922]">
              {UMKM_LIST.length}
            </strong>{' '}
            UMKM terdata
          </div>
        </div>

        {/* Panel Pencarian & Filter Interaktif */}
        <div className="mt-8 bg-white border border-[#E2DDD0] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            {/* Input Pencarian Real-Time */}
            <div className="md:col-span-7 relative">
              <label htmlFor="pencarian-umkm" className="sr-only">
                Cari nama UMKM, produk, atau dusun
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A554E]"
                aria-hidden="true"
              />
              <input
                id="pencarian-umkm"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari nama UMKM, produk (misal: sale pisang, boboko), atau dusun..."
                className="w-full h-11 pl-10 pr-10 text-sm text-[#1F2922] placeholder:text-[#4A554E]/75 bg-[#F7F5EE] border border-[#E2DDD0] rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C] focus:ring-2 focus:ring-[#1B5E3C]/20 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 inline-flex items-center justify-center rounded-md text-[#4A554E] hover:text-[#1F2922] hover:bg-[#EDE9DC] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Dropdown Filter Dusun */}
            <div className="md:col-span-5 relative">
              <label htmlFor="filter-dusun" className="sr-only">
                Filter berdasarkan dusun
              </label>
              <select
                id="filter-dusun"
                value={selectedDusun}
                onChange={(e) =>
                  onDusunChange(e.target.value as NamaDusun | 'semua')
                }
                className="w-full h-11 pl-3.5 pr-10 text-sm font-medium text-[#1F2922] bg-[#F7F5EE] border border-[#E2DDD0] rounded-lg appearance-none cursor-pointer focus:outline-none focus:bg-white focus:border-[#1B5E3C] focus:ring-2 focus:ring-[#1B5E3C]/20 transition-colors"
              >
                <option value="semua">Semua Dusun (5 Dusun)</option>
                {DUSUN_LIST.map((dusun) => (
                  <option key={dusun.nama} value={dusun.nama}>
                    {dusun.nama}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A554E]"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Filter Kategori (Kontrol Segmented Interaktif) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#E2DDD0]/75">
            <div
              role="group"
              aria-label="Filter kategori UMKM"
              className="flex flex-wrap items-center gap-2 pt-2"
            >
              <button
                type="button"
                onClick={() => onCategoryChange('semua')}
                aria-pressed={selectedCategory === 'semua'}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                  selectedCategory === 'semua'
                    ? 'bg-[#1B5E3C] text-white'
                    : 'bg-[#F7F5EE] text-[#4A554E] hover:bg-[#EDE9DC] hover:text-[#1F2922]'
                }`}
              >
                Semua Kategori{' '}
                <span className="ml-1 opacity-80 tabular-nums">
                  ({getCountForCategory('semua')})
                </span>
              </button>

              {KATEGORI_LIST.map((kat) => {
                const isActive = selectedCategory === kat.id;
                return (
                  <button
                    key={kat.id}
                    type="button"
                    onClick={() => onCategoryChange(kat.id)}
                    aria-pressed={isActive}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                      isActive
                        ? 'bg-[#1B5E3C] text-white'
                        : 'bg-[#F7F5EE] text-[#4A554E] hover:bg-[#EDE9DC] hover:text-[#1F2922]'
                    }`}
                  >
                    {kat.namaPendek}{' '}
                    <span className="ml-1 opacity-80 tabular-nums">
                      ({getCountForCategory(kat.id)})
                    </span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#B45309] hover:text-[#92400E] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] rounded px-1 py-1"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>
        </div>

        {/* Grid Kartu Produk UMKM */}
        {filteredUmkm.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUmkm.map((umkm) => (
              <article
                key={umkm.id}
                className="group bg-white border border-[#E2DDD0] rounded-2xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#4A7C59]/60"
              >
                {/* Visual Produk 4:3 (Dapat Diklik untuk Membuka Detail) */}
                <button
                  type="button"
                  onClick={() => onSelectUmkm(umkm)}
                  aria-label={`Lihat detail ${umkm.namaUsaha}`}
                  className="relative block w-full aspect-[4/3] overflow-hidden bg-[#EDE9DC] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B5E3C]"
                >
                  <UmkmVisual
                    foto={umkm.foto}
                    alt={`Produk ${umkm.namaUsaha} dari ${umkm.dusun}, Desa Jahiang`}
                    fallbackTema={umkm.fallbackTema}
                    namaUsaha={umkm.namaUsaha}
                    className="w-full h-full"
                    imageClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  {/* Penanda Produk Unggulan (khusus unggulan) */}
                  {umkm.unggulan && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#EAB308] text-[#1F2922] px-2.5 py-1 rounded-md text-xs font-bold tracking-tight">
                      <Star
                        className="h-3.5 w-3.5 fill-[#1F2922]"
                        aria-hidden="true"
                      />
                      <span>Produk Unggulan</span>
                    </span>
                  )}
                </button>

                {/* Konten Kartu */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Metadata bersih tanpa tumpukan pill */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold">
                      <span className="text-[#B45309]">
                        {getNamaKategoriPendek(umkm.kategori)}
                      </span>
                      <span aria-hidden="true" className="text-[#4A554E]/45">
                        ·
                      </span>
                      <span className="text-[#3D6B4B]">{umkm.dusun}</span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#1F2922] leading-snug group-hover:text-[#1B5E3C] transition-colors">
                      <button
                        type="button"
                        onClick={() => onSelectUmkm(umkm)}
                        className="text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        {umkm.namaUsaha}
                      </button>
                    </h3>

                    <p className="mt-2 text-sm text-[#4A554E] leading-relaxed line-clamp-2">
                      {umkm.deskripsiSingkat}
                    </p>

                    {(umkm.shopeeUrl || umkm.tiktokShopUrl) && (
                      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4A554E]">
                        <span>Tersedia di</span>
                        {umkm.shopeeUrl && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                            <ShoppingBag
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Shopee</span>
                          </span>
                        )}
                        {umkm.shopeeUrl && umkm.tiktokShopUrl && (
                          <span
                            aria-hidden="true"
                            className="text-[#4A554E]/45"
                          >
                            ·
                          </span>
                        )}
                        {umkm.tiktokShopUrl && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#1F2922]">
                            <Store
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>TikTok Shop</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Kisaran Harga & Tombol Aksi */}
                  <div className="mt-5 pt-4 border-t border-[#E2DDD0]/80">
                    <div className="flex items-baseline justify-between gap-2 mb-3.5">
                      <span className="text-xs text-[#4A554E]">
                        Kisaran Harga
                      </span>
                      <span className="text-sm sm:text-[15px] font-bold text-[#1B5E3C] tabular-nums">
                        {umkm.kisaranHarga}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectUmkm(umkm)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#1B5E3C] bg-[#F7F5EE] hover:bg-[#EDE9DC] border border-[#E2DDD0] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                      >
                        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Lihat Detail</span>
                      </button>

                      <a
                        href={buildWhatsAppLink(umkm.whatsapp, umkm.namaUsaha)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
                      >
                        <MessageCircle
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* State Kosong jika Pencarian Tidak Cocok */
          <div className="mt-8 bg-white border border-[#E2DDD0] rounded-2xl px-6 py-14 text-center">
            <p className="font-display text-xl font-bold text-[#1B5E3C]">
              Belum ada UMKM yang sesuai filter
            </p>
            <p className="mt-2 text-sm text-[#4A554E] max-w-md mx-auto">
              Coba ubah kata kunci pencarian atau pilih kategori dan dusun lain
              untuk melihat produk warga Desa Jahiang.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Tampilkan Semua UMKM</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
