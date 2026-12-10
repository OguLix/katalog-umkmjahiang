import { ArrowRight, MapPin } from 'lucide-react';
import { STATISTIK_DESA, VILLAGE_ASSETS } from '../data/umkmData';

interface HeroSectionProps {
  onExploreCatalog: () => void;
  onExploreAbout: () => void;
}

export function HeroSection({
  onExploreCatalog,
  onExploreAbout,
}: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-[#F7F5EE] pt-6 pb-10 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Split Hero 2 Kolom Seimbang */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Sisi Kiri: Narasi & CTA */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-[#B45309] mb-4">
              Program Utama KKN Tematik 130 Universitas Siliwangi 2026
            </p>

            <h1
              className="font-display font-bold text-[#1B5E3C] tracking-tight leading-[1.12] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.5rem)' }}
            >
              Maju Bersama Produk Lokal Desa Jahiang
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#4A554E] leading-relaxed max-w-xl">
              Portal informasi dan e-katalog digital Usaha Mikro, Kecil, dan
              Menengah (UMKM) asli warga Desa Jahiang, Kecamatan Salawu,
              Kabupaten Tasikmalaya. Temukan cita rasa kuliner tradisional,
              anyaman bambu buatan tangan, hingga hasil bumi terbaik langsung
              dari pelaku usaha desa.
            </p>

            <div className="mt-4 flex items-center gap-2 text-sm text-[#3D6B4B] font-medium">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya, Jawa Barat</span>
            </div>

            {/* 2 Tombol CTA */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
              >
                <span>Jelajahi Katalog UMKM</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreAbout}
                className="inline-flex items-center justify-center px-6 py-3 text-sm sm:text-base font-semibold text-[#1F2922] bg-[#EAB308] hover:bg-[#D9A306] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
              >
                Kenali Desa Jahiang
              </button>
            </div>
          </div>

          {/* Sisi Kanan: Kolase Visual Estetik dengan Ornamen Lengkungan Organik */}
          <div className="lg:col-span-6 relative flex items-center">
            {/* Ornamen Lengkungan Organik Hijau Hutan & Terakota */}
            <svg
              aria-hidden="true"
              viewBox="0 0 520 460"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute -inset-4 w-[calc(100%+2rem)] h-[calc(100%+2rem)]"
            >
              <path
                d="M72 34 C190 -18 420 12 486 146 C532 242 482 402 350 436 C216 470 52 406 24 276 C-2 152 14 60 72 34 Z"
                fill="#1B5E3C"
                fillOpacity="0.08"
              />
              <path
                d="M44 378 C118 446 286 452 426 392"
                stroke="#D97736"
                strokeWidth="3"
                strokeLinecap="round"
                strokeOpacity="0.45"
              />
              <path
                d="M362 22 C432 42 486 98 498 176"
                stroke="#4A7C59"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 8"
                strokeOpacity="0.5"
              />
            </svg>

            <div className="relative w-full grid grid-cols-12 gap-3.5 sm:gap-4">
              {/* Foto Utama: Lanskap Desa Jahiang */}
              <figure className="col-span-12 relative rounded-2xl overflow-hidden bg-[#EDE9DC] border border-[#E2DDD0] aspect-[16/10]">
                <img
                  src={VILLAGE_ASSETS.heroLanskap}
                  alt="Lanskap persawahan terasering dan rumpun bambu hijau Desa Jahiang, Kecamatan Salawu, Tasikmalaya"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F2922]/85 via-[#1F2922]/35 to-transparent px-4 py-3 text-xs sm:text-sm font-medium text-[#F7F5EE]">
                  Lanskap Hijau Pedesaan, Desa Jahiang, Salawu
                </figcaption>
              </figure>

              {/* Foto Pendukung 1: Kuliner Tradisional */}
              <figure className="col-span-6 relative rounded-2xl overflow-hidden bg-[#EDE9DC] border border-[#E2DDD0] aspect-[4/3]">
                <img
                  src={VILLAGE_ASSETS.heroKuliner}
                  alt="Sale pisang tradisional khas warga Desa Jahiang disajikan di atas daun pisang"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F2922]/85 via-[#1F2922]/35 to-transparent px-3.5 py-2.5 text-xs font-medium text-[#F7F5EE]">
                  Kuliner Tradisional
                </figcaption>
              </figure>

              {/* Foto Pendukung 2: Kerajinan Anyaman Bambu */}
              <figure className="col-span-6 relative rounded-2xl overflow-hidden bg-[#EDE9DC] border border-[#E2DDD0] aspect-[4/3]">
                <img
                  src={VILLAGE_ASSETS.heroKerajinan}
                  alt="Kerajinan anyaman bambu boboko dan nyiru hasil karya perajin Desa Jahiang"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F2922]/85 via-[#1F2922]/35 to-transparent px-3.5 py-2.5 text-xs font-medium text-[#F7F5EE]">
                  Anyaman Bambu
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        {/* Bar Statistik Ringkas (2x2 di Mobile, 4 Kolom di Desktop) */}
        <div className="mt-10 sm:mt-16 bg-white border border-[#E2DDD0] rounded-2xl overflow-hidden">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {STATISTIK_DESA.map((stat, idx) => {
              const cellBorderClass =
                idx === 0
                  ? 'border-r border-b border-[#E2DDD0] lg:border-b-0'
                  : idx === 1
                    ? 'border-b border-[#E2DDD0] lg:border-b-0 lg:border-r'
                    : idx === 2
                      ? 'border-r border-[#E2DDD0]'
                      : '';

              return (
                <div
                  key={stat.label}
                  className={`px-4 py-4 sm:px-6 sm:py-6 flex flex-col justify-between ${cellBorderClass}`}
                >
                  <dt className="text-xs font-semibold text-[#3D6B4B] tracking-wide">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-2xl sm:text-4xl font-bold text-[#1B5E3C] tabular-nums">
                    {stat.angka}
                  </dd>
                  <dd className="mt-1.5 text-xs sm:text-sm text-[#4A554E] leading-snug">
                    {stat.keterangan}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
