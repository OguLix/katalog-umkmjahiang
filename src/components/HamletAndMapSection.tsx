import { ArrowUpRight, ExternalLink, MapPin } from 'lucide-react';
import {
  DUSUN_LIST,
  KONTAK_DESA,
  UMKM_LIST,
  type NamaDusun,
} from '../data/umkmData';

interface HamletAndMapSectionProps {
  selectedDusun: NamaDusun | 'semua';
  onSelectDusun: (dusun: NamaDusun) => void;
}

export function HamletAndMapSection({
  selectedDusun,
  onSelectDusun,
}: HamletAndMapSectionProps) {
  const getCatalogCount = (dusunNama: NamaDusun) =>
    UMKM_LIST.filter((item) => item.dusun === dusunNama).length;

  return (
    <section
      id="dusun"
      className="py-16 sm:py-20 bg-white border-t border-[#E2DDD0]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading Sebaran Dusun */}
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-semibold text-[#D97736]">
            Sebaran Wilayah Desa
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl lg:text-[2.125rem] font-bold text-[#1B5E3C] leading-tight [text-wrap:balance]">
            Sebaran UMKM di 5 Dusun Desa Jahiang
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#4A554E]">
            Setiap dusun memiliki produk khas unggulan tersendiri. Klik salah
            satu dusun untuk melihat daftar pelaku UMKM dari wilayah tersebut.
          </p>
        </div>

        {/* 5 Kartu Dusun Interaktif */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {DUSUN_LIST.map((dusun) => {
            const isSelected = selectedDusun === dusun.nama;
            const catalogCount = getCatalogCount(dusun.nama);

            return (
              <button
                key={dusun.slug}
                type="button"
                onClick={() => onSelectDusun(dusun.nama)}
                className={`group text-left p-5 rounded-2xl border transition-all duration-150 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                  isSelected
                    ? 'bg-[#1B5E3C] text-white border-[#1B5E3C]'
                    : 'bg-[#F7F5EE] text-[#1F2922] border-[#E2DDD0] hover:border-[#4A7C59] hover:-translate-y-0.5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isSelected ? 'text-[#EAB308]' : 'text-[#4A7C59]'
                      }`}
                    >
                      {catalogCount} di katalog · {dusun.estimasiTotalUmkm} terdata
                    </span>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isSelected ? 'text-[#EAB308]' : 'text-[#1B5E3C]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3
                    className={`mt-2.5 font-display text-lg font-bold ${
                      isSelected ? 'text-white' : 'text-[#1B5E3C]'
                    }`}
                  >
                    {dusun.nama}
                  </h3>

                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isSelected ? 'text-[#F7F5EE]/90' : 'text-[#4A554E]'
                    }`}
                  >
                    {dusun.karakteristik}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-3 border-t ${
                    isSelected ? 'border-white/15' : 'border-[#E2DDD0]'
                  }`}
                >
                  <span
                    className={`block text-[11px] font-semibold ${
                      isSelected ? 'text-[#F7F5EE]/75' : 'text-[#D97736]'
                    }`}
                  >
                    Produk Khas
                  </span>
                  <span
                    className={`mt-0.5 block text-xs font-medium leading-snug ${
                      isSelected ? 'text-white' : 'text-[#1F2922]'
                    }`}
                  >
                    {dusun.produkKhas}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Peta Lokasi Desa Jahiang */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-[#E2DDD0] bg-[#EDE9DC] min-h-[320px] sm:min-h-[380px]">
            <iframe
              title="Peta Lokasi Desa Jahiang, Kecamatan Salawu, Kabupaten Tasikmalaya"
              src={KONTAK_DESA.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[320px] sm:min-h-[380px] border-0"
              allowFullScreen
            />
          </div>

          <div className="lg:col-span-4 bg-[#F7F5EE] border border-[#E2DDD0] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B5E3C] text-white">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>

              <h3 className="mt-4 font-display text-xl font-bold text-[#1B5E3C]">
                Lokasi Desa Jahiang
              </h3>

              <p className="mt-2 text-sm text-[#4A554E] leading-relaxed">
                Desa Jahiang berada di wilayah Kecamatan Salawu, Kabupaten
                Tasikmalaya, Jawa Barat, dan dapat diakses melalui jalur utama
                Garut-Tasikmalaya dengan suasana pedesaan pegunungan yang asri.
              </p>

              <dl className="mt-5 space-y-3 pt-4 border-t border-[#E2DDD0] text-sm">
                <div>
                  <dt className="text-xs font-medium text-[#4A554E]">
                    Alamat Administratif
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#1F2922]">
                    {KONTAK_DESA.alamat}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#4A554E]">
                    Cakupan Pendataan
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#1F2922]">
                    5 Dusun (Jahiang, Wanasari, Mekarjaya, Sindangpalay, Cikareo)
                  </dd>
                </div>
              </dl>
            </div>

            <a
              href={KONTAK_DESA.mapsDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors"
            >
              <span>Buka Peta di Google Maps</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
