import { ArrowRight, MapPin } from 'lucide-react';
import { buildStatistikDesa, VILLAGE_ASSETS } from '../data/umkmData';

interface HeroSectionProps {
  totalUmkmCount: number;
  onExploreCatalog: () => void;
  onExploreDusun: () => void;
}

export function HeroSection({
  totalUmkmCount,
  onExploreCatalog,
  onExploreDusun,
}: HeroSectionProps) {
  const statistik = buildStatistikDesa(totalUmkmCount);
  return (
    <section
      id="beranda"
      className="bg-[#F7F5EE] pt-6 pb-8 sm:pt-10 sm:pb-12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Kolom Kiri: Pesan Utama Singkat & Hierarki CTA M3 */}
          <div className="lg:col-span-6">
            <h1
              className="font-display font-bold text-[#1B5E3C] tracking-tight leading-[1.1] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
            >
              Produk Lokal Warga Desa Jahiang
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#4A554E] leading-relaxed max-w-lg">
              E-katalog resmi UMKM Kecamatan Salawu, Tasikmalaya. Pilih produk
              kuliner, anyaman bambu, hasil bumi, atau jasa warga dan hubungi
              pemiliknya langsung via WhatsApp.
            </p>

            <div className="mt-3.5 flex items-center gap-1.5 text-sm font-medium text-[#3B6649]">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kec. Salawu, Kab. Tasikmalaya, Jawa Barat</span>
            </div>

            {/* M3 Button Hierarchy: 1 Filled Primary + 1 Outlined Secondary */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
              >
                <span>Jelajahi Katalog</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreDusun}
                className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 text-sm sm:text-base font-semibold text-[#1B5E3C] bg-transparent hover:bg-[#E3EFE8] border border-[#1B5E3C] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
              >
                Sebaran Dusun
              </button>
            </div>

            {/* Ringkasan Statistik Kompak (Otomatis dari Data) */}
            <dl className="mt-8 pt-6 border-t border-[#E2DDD0] grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4">
              {statistik.map((stat) => (
                <div key={stat.label}>
                  <dd className="font-display text-2xl sm:text-[1.75rem] font-bold text-[#1B5E3C] tabular-nums leading-none">
                    {stat.angka}
                  </dd>
                  <dt className="mt-1.5 text-xs font-medium text-[#4A554E]">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          </div>

          {/* Kolom Kanan: Kolase Bersih Tanpa Ornamen Berlebihan */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3 sm:gap-3.5">
              <figure className="col-span-12 relative rounded-2xl overflow-hidden bg-[#EDE9DC] border border-[#E2DDD0] aspect-[16/10]">
                <img
                  src={VILLAGE_ASSETS.heroLanskap}
                  alt="Persawahan terasering dan rumpun bambu Desa Jahiang, Salawu, Tasikmalaya"
                  width={1200}
                  height={896}
                  fetchPriority="high"
                  decoding="sync"
                  className="w-full h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F2922]/85 via-[#1F2922]/35 to-transparent px-4 py-2.5 text-xs sm:text-sm font-medium text-[#F7F5EE]">
                  Desa Jahiang, Salawu
                </figcaption>
              </figure>

              <figure className="col-span-6 relative rounded-2xl overflow-hidden bg-[#EDE9DC] border border-[#E2DDD0] aspect-[4/3]">
                <img
                  src={VILLAGE_ASSETS.heroKuliner}
                  alt="Sale pisang tradisional khas Desa Jahiang"
                  width={960}
                  height={717}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F2922]/85 via-[#1F2922]/35 to-transparent px-3.5 py-2 text-xs font-medium text-[#F7F5EE]">
                  Kuliner Lokal
                </figcaption>
              </figure>

              <figure className="col-span-6 relative rounded-2xl overflow-hidden bg-[#EDE9DC] border border-[#E2DDD0] aspect-[4/3]">
                <img
                  src={VILLAGE_ASSETS.heroKerajinan}
                  alt="Anyaman bambu karya perajin Desa Jahiang"
                  width={960}
                  height={717}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F2922]/85 via-[#1F2922]/35 to-transparent px-3.5 py-2 text-xs font-medium text-[#F7F5EE]">
                  Anyaman Bambu
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
