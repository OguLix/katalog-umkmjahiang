import {
  ArrowUpDown,
  Check,
  ChevronDown,
  MessageCircle,
  RotateCcw,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  DUSUN_LIST,
  KATEGORI_LIST,
  STATUS_DATA_SEMENTARA,
  UMKM_LIST,
  buildWhatsAppLink,
  getNamaKategoriPendek,
  type KategoriId,
  type NamaDusun,
  type SortOption,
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
  onlyUnggulan: boolean;
  onOnlyUnggulanChange: (value: boolean) => void;
  sortBy: SortOption;
  onSortByChange: (value: SortOption) => void;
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
  onlyUnggulan,
  onOnlyUnggulanChange,
  sortBy,
  onSortByChange,
  filteredUmkm,
  onResetFilters,
  onSelectUmkm,
}: CatalogSectionProps) {
  const hasActiveFilter =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'semua' ||
    selectedDusun !== 'semua' ||
    onlyUnggulan ||
    sortBy !== 'unggulan';

  const getCountForCategory = (kat: KategoriId | 'semua') =>
    UMKM_LIST.filter((item) => {
      const matchesKat = kat === 'semua' || item.kategori === kat;
      const matchesDusun =
        selectedDusun === 'semua' || item.dusun === selectedDusun;
      const matchesUnggulan = !onlyUnggulan || Boolean(item.unggulan);
      return matchesKat && matchesDusun && matchesUnggulan;
    }).length;

  const unggulanCount = UMKM_LIST.filter((item) => {
    const matchesKat =
      selectedCategory === 'semua' || item.kategori === selectedCategory;
    const matchesDusun =
      selectedDusun === 'semua' || item.dusun === selectedDusun;
    return matchesKat && matchesDusun && Boolean(item.unggulan);
  }).length;

  return (
    <section id="katalog" className="py-12 sm:py-16 bg-[#F7F5EE]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Ringkas */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B5E3C] leading-tight">
              Katalog UMKM
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#4A554E]">
              Cari usaha atau produk, lalu hubungi pemilik langsung via WhatsApp.
            </p>
          </div>

          <p
            aria-live="polite"
            className="text-sm text-[#4A554E] tabular-nums shrink-0"
          >
            Menampilkan{' '}
            <strong className="font-semibold text-[#1F2922]">
              {filteredUmkm.length}
            </strong>{' '}
            dari{' '}
            <strong className="font-semibold text-[#1F2922]">
              {UMKM_LIST.length}
            </strong>{' '}
            UMKM
          </p>
        </div>

        {/* Catatan Data Sementara (transparan, otomatis hilang saat STATUS_DATA_SEMENTARA = false) */}
        {STATUS_DATA_SEMENTARA && (
          <p className="mt-3 text-xs text-[#4A554E] bg-[#EFECE2] border border-[#E2DDD0] rounded-lg px-3.5 py-2 inline-block">
            Menampilkan data contoh sementara. Profil, foto, dan kontak asli
            akan diperbarui setelah pendataan lapangan selesai.
          </p>
        )}

        {/* Toolbar Pencarian & Filter */}
        <div className="mt-6 bg-white border border-[#E2DDD0] rounded-2xl p-4 space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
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
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari sale pisang, boboko, gula aren..."
                className="w-full h-11 pl-10 pr-12 text-sm text-[#1F2922] placeholder:text-[#4A554E]/80 bg-[#F7F5EE] border border-[#8C8577]/60 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C] focus:ring-2 focus:ring-[#1B5E3C]/20 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Hapus kata kunci pencarian"
                  className="absolute right-0 top-1/2 -translate-y-1/2 h-11 w-11 inline-flex items-center justify-center rounded-r-lg text-[#4A554E] hover:text-[#1F2922] hover:bg-[#EDE9DC]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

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
                className="w-full h-11 pl-3.5 pr-10 text-sm font-medium text-[#1F2922] bg-[#F7F5EE] border border-[#8C8577]/60 rounded-lg appearance-none focus:outline-none focus:bg-white focus:border-[#1B5E3C] focus:ring-2 focus:ring-[#1B5E3C]/20 transition-colors"
              >
                <option value="semua">
                  Semua Dusun ({DUSUN_LIST.length})
                </option>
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

          {/* M3 Filter Chips + Urutkan */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#E2DDD0]/80">
            <div
              role="group"
              aria-label="Filter kategori UMKM"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1 sm:pb-0 -mx-1 px-1"
            >
              <FilterChip
                label="Semua"
                count={getCountForCategory('semua')}
                active={selectedCategory === 'semua'}
                onClick={() => onCategoryChange('semua')}
              />
              {KATEGORI_LIST.map((kat) => (
                <FilterChip
                  key={kat.id}
                  label={kat.namaPendek}
                  count={getCountForCategory(kat.id)}
                  active={selectedCategory === kat.id}
                  onClick={() => onCategoryChange(kat.id)}
                />
              ))}

              <button
                type="button"
                onClick={() => onOnlyUnggulanChange(!onlyUnggulan)}
                aria-pressed={onlyUnggulan}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                  onlyUnggulan
                    ? 'bg-[#E3EFE8] text-[#14482E] border-[#1B5E3C] font-semibold'
                    : 'bg-[#F7F5EE] text-[#1F2922] border-[#E2DDD0] hover:bg-[#EFECE2] hover:border-[#8C8577]'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 shrink-0 ${
                    onlyUnggulan
                      ? 'fill-[#14482E] text-[#14482E]'
                      : 'text-[#A64B17]'
                  }`}
                  aria-hidden="true"
                />
                <span>Unggulan</span>
                <span className="text-xs opacity-80 tabular-nums">
                  ({unggulanCount})
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
              <div className="relative">
                <label htmlFor="urutkan-umkm" className="sr-only">
                  Urutkan daftar UMKM
                </label>
                <ArrowUpDown
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#4A554E]"
                  aria-hidden="true"
                />
                <select
                  id="urutkan-umkm"
                  value={sortBy}
                  onChange={(e) => onSortByChange(e.target.value as SortOption)}
                  className="h-11 pl-8 pr-8 text-sm font-medium text-[#1F2922] bg-[#F7F5EE] border border-[#E2DDD0] rounded-lg appearance-none focus:outline-none focus:bg-white focus:border-[#1B5E3C] focus:ring-2 focus:ring-[#1B5E3C]/20 transition-colors"
                >
                  <option value="unggulan">Urutkan: Unggulan</option>
                  <option value="nama-asc">Nama: A - Z</option>
                  <option value="harga-termurah">Harga: Termurah</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A554E]"
                  aria-hidden="true"
                />
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-2.5 text-sm font-semibold text-[#A64B17] hover:text-[#8F3F12] hover:bg-[#EFECE2] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Grid Kartu Produk Ringkas & Mudah Dipindai */}
        {filteredUmkm.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredUmkm.map((umkm) => (
              <article
                key={umkm.id}
                className="group bg-white border border-[#E2DDD0] rounded-2xl overflow-hidden flex flex-col transition-colors hover:border-[#3B6649]/70"
              >
                <button
                  type="button"
                  onClick={() => onSelectUmkm(umkm)}
                  aria-label={`Lihat detail ${umkm.namaUsaha}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE9DC] block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B5E3C]"
                >
                  <UmkmVisual
                    foto={umkm.foto}
                    alt={`Produk ${umkm.namaUsaha} dari ${umkm.dusun}`}
                    fallbackTema={umkm.fallbackTema}
                    namaUsaha={umkm.namaUsaha}
                    fit={umkm.fotoFit}
                    className="w-full h-full"
                    imageClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  {umkm.unggulan && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#EAB308] text-[#1F2922] px-2.5 py-1 rounded-md text-xs font-bold">
                      <Star
                        className="h-3.5 w-3.5 fill-[#1F2922]"
                        aria-hidden="true"
                      />
                      <span>Unggulan</span>
                    </span>
                  )}
                </button>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold">
                      <span className="text-[#A64B17]">
                        {getNamaKategoriPendek(umkm.kategori)}
                      </span>
                      <span aria-hidden="true" className="text-[#4A554E]/60">
                        ·
                      </span>
                      <span className="text-[#3B6649]">{umkm.dusun}</span>
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-bold text-[#1F2922] leading-snug group-hover:text-[#1B5E3C] transition-colors">
                      <button
                        type="button"
                        onClick={() => onSelectUmkm(umkm)}
                        className="text-left focus-visible:outline-none focus-visible:underline"
                      >
                        {umkm.namaUsaha}
                      </button>
                    </h3>

                    <p className="mt-1.5 text-sm text-[#4A554E] leading-relaxed line-clamp-2">
                      {umkm.deskripsiSingkat}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#E2DDD0]">
                    <p className="text-sm font-bold text-[#1B5E3C] tabular-nums mb-3">
                      {umkm.kisaranHarga}
                    </p>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectUmkm(umkm)}
                        className="min-h-[44px] inline-flex items-center justify-center px-3 py-2 text-sm font-semibold text-[#1B5E3C] bg-transparent hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                      >
                        Detail
                      </button>

                      <a
                        href={buildWhatsAppLink(umkm.whatsapp, umkm.namaUsaha)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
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
          <div className="mt-7 bg-white border border-[#E2DDD0] rounded-2xl px-6 py-12 text-center">
            <p className="font-display text-xl font-bold text-[#1B5E3C]">
              Tidak ada UMKM yang cocok
            </p>
            <p className="mt-1.5 text-sm text-[#4A554E] max-w-sm mx-auto">
              Ubah kata kunci pencarian, kategori, atau dusun untuk melihat
              daftar usaha lainnya.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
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

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
        active
          ? 'bg-[#E3EFE8] text-[#14482E] border-[#1B5E3C] font-semibold'
          : 'bg-[#F7F5EE] text-[#1F2922] border-[#E2DDD0] hover:bg-[#EFECE2] hover:border-[#8C8577]'
      }`}
    >
      {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
      <span className="text-xs opacity-80 tabular-nums">({count})</span>
    </button>
  );
}
