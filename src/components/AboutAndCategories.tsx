import {
  ArrowUpRight,
  Briefcase,
  Leaf,
  Scissors,
  UtensilsCrossed,
} from 'lucide-react';
import {
  KATEGORI_LIST,
  UMKM_LIST,
  type KategoriId,
} from '../data/umkmData';

interface AboutAndCategoriesProps {
  activeCategory: KategoriId | 'semua';
  onSelectCategory: (kategori: KategoriId) => void;
}

const CATEGORY_ICON_MAP: Record<KategoriId, typeof UtensilsCrossed> = {
  kuliner: UtensilsCrossed,
  kerajinan: Scissors,
  'hasil-bumi': Leaf,
  jasa: Briefcase,
};

export function AboutAndCategories({
  activeCategory,
  onSelectCategory,
}: AboutAndCategoriesProps) {
  const countByCategory = (id: KategoriId) =>
    UMKM_LIST.filter((item) => item.kategori === id).length;

  return (
    <section
      id="tentang"
      className="py-16 sm:py-20 bg-white border-y border-[#E2DDD0]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Ringkasan Potensi Ekonomi Desa Jahiang */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs sm:text-sm font-semibold text-[#D97736]">
              Mengenal Potensi Desa
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-[2.125rem] font-bold text-[#1B5E3C] leading-tight [text-wrap:balance]">
              Akar Tradisi & Kemandirian Ekonomi Warga Desa Jahiang
            </h2>
          </div>

          <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-[#4A554E] leading-relaxed">
            <p>
              Terletak di kawasan perbukitan subur Kecamatan Salawu, Kabupaten
              Tasikmalaya, <strong className="font-semibold text-[#1F2922]">Desa Jahiang</strong>{' '}
              memiliki kekayaan sumber daya alam dan keterampilan warga yang
              telah mengakar lintas generasi. Mulai dari sentra olahan pangan
              tradisional seperti <strong className="font-medium text-[#1F2922]">sale pisang, comring singkong, dan roti rumahan</strong>,
              hingga keahlian menganyam bambu tali menjadi boboko, nyiru, dan
              produk dekorasi kreatif.
            </p>
            <p>
              Melalui program digitalisasi KKN Tematik 130 Universitas
              Siliwangi 2026, e-katalog ini hadir untuk memperkenalkan profil
              pelaku usaha dari lima dusun di Desa Jahiang agar lebih mudah
              dijangkau oleh pembeli dari dalam maupun luar Tasikmalaya secara
              langsung tanpa perantara panjang.
            </p>
          </div>
        </div>

        {/* 4 Kartu Kategori Interaktif */}
        <div className="mt-12 sm:mt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1F2922]">
                Kategori Usaha Unggulan
              </h3>
              <p className="mt-1 text-sm text-[#4A554E]">
                Pilih kategori di bawah ini untuk langsung menyaring daftar UMKM pada katalog.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {KATEGORI_LIST.map((kat) => {
              const Icon = CATEGORY_ICON_MAP[kat.id];
              const isSelected = activeCategory === kat.id;
              const count = countByCategory(kat.id);

              return (
                <button
                  key={kat.id}
                  type="button"
                  onClick={() => onSelectCategory(kat.id)}
                  className={`group text-left p-5 sm:p-6 rounded-2xl border transition-all duration-150 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                    isSelected
                      ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                      : 'bg-[#F7F5EE] text-[#1F2922] border-[#E2DDD0] hover:border-[#4A7C59] hover:-translate-y-0.5'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                          isSelected
                            ? 'bg-white/15 text-[#EAB308]'
                            : 'bg-white text-[#1B5E3C] border border-[#E2DDD0] group-hover:bg-[#1B5E3C] group-hover:text-white'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          isSelected ? 'text-[#F7F5EE]/85' : 'text-[#D97736]'
                        }`}
                      >
                        {kat.nomor} · {count} UMKM
                      </span>
                    </div>

                    <h4
                      className={`font-display text-lg font-bold leading-snug ${
                        isSelected ? 'text-white' : 'text-[#1B5E3C]'
                      }`}
                    >
                      {kat.nama}
                    </h4>

                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        isSelected ? 'text-[#F7F5EE]/90' : 'text-[#4A554E]'
                      }`}
                    >
                      {kat.deskripsi}
                    </p>
                  </div>

                  <div
                    className={`mt-5 pt-3.5 border-t flex items-center justify-between text-xs font-semibold ${
                      isSelected
                        ? 'border-white/15 text-[#EAB308]'
                        : 'border-[#E2DDD0] text-[#1B5E3C]'
                    }`}
                  >
                    <span>Lihat di Katalog</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
