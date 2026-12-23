import { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight, ExternalLink, MapPin } from 'lucide-react';
import {
  DUSUN_LIST,
  KONTAK_DESA,
  UMKM_LIST,
  getSafeHttpsUrl,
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
  const [focusedDusunName, setFocusedDusunName] = useState<NamaDusun>(
    selectedDusun === 'semua' ? DUSUN_LIST[0].nama : selectedDusun
  );

  useEffect(() => {
    if (selectedDusun !== 'semua') {
      setFocusedDusunName(selectedDusun);
    }
  }, [selectedDusun]);

  const getCatalogCount = (dusunNama: NamaDusun) =>
    UMKM_LIST.filter((item) => item.dusun === dusunNama).length;

  const activeDusun =
    DUSUN_LIST.find((d) => d.nama === focusedDusunName) ?? DUSUN_LIST[0];
  const activeCount = getCatalogCount(activeDusun.nama);
  const safeMapsEmbedUrl = getSafeHttpsUrl(KONTAK_DESA.mapsEmbedUrl);
  const safeMapsDirectUrl = getSafeHttpsUrl(KONTAK_DESA.mapsDirectUrl);

  return (
    <section
      id="dusun"
      className="py-12 sm:py-16 bg-white border-t border-[#E2DDD0]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B5E3C] leading-tight">
            Sebaran 5 Dusun & Peta Desa
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#4A554E]">
            Pilih dusun untuk melihat produk khasnya dan menyaring katalog.
          </p>
        </div>

        {/* Master-Detail: daftar ringkas di kiri, peta & detail dusun di kanan */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Daftar 5 Dusun (M3 List Item Style) */}
          <div
            role="group"
            aria-label="Daftar dusun Desa Jahiang"
            className="lg:col-span-5 divide-y divide-[#E2DDD0] border border-[#E2DDD0] rounded-2xl overflow-hidden bg-white"
          >
            {DUSUN_LIST.map((dusun) => {
              const isFocused = activeDusun.nama === dusun.nama;
              const catalogCount = getCatalogCount(dusun.nama);

              return (
                <button
                  key={dusun.slug}
                  type="button"
                  aria-pressed={isFocused}
                  onClick={() => setFocusedDusunName(dusun.nama)}
                  className={`w-full min-h-[68px] px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B5E3C] ${
                    isFocused
                      ? 'bg-[#E3EFE8] text-[#14482E]'
                      : 'bg-white text-[#1F2922] hover:bg-[#F7F5EE]'
                  }`}
                >
                  <div className="min-w-0">
                    <span
                      className={`block font-display text-base font-bold leading-snug ${
                        isFocused ? 'text-[#14482E]' : 'text-[#1B5E3C]'
                      }`}
                    >
                      {dusun.nama}
                    </span>
                    <span className="mt-0.5 block text-xs sm:text-sm text-[#4A554E] truncate">
                      {dusun.produkKhas}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isFocused ? 'text-[#14482E]' : 'text-[#A64B17]'
                      }`}
                    >
                      {catalogCount} UMKM
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 ${
                        isFocused ? 'text-[#14482E]' : 'text-[#4A554E]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Peta + Kartu Ringkas Dusun Terpilih */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-[#E2DDD0] bg-[#EDE9DC] aspect-[16/10] w-full">
              {safeMapsEmbedUrl && (
                <iframe
                  title="Peta Lokasi Desa Jahiang, Kecamatan Salawu, Kabupaten Tasikmalaya"
                  src={safeMapsEmbedUrl}
                  width={720}
                  height={450}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                  className="w-full h-full border-0"
                />
              )}
            </div>

            <div className="bg-[#F7F5EE] border border-[#E2DDD0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#3B6649]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{activeDusun.nama}</span>
                </div>
                <p className="mt-1 text-sm text-[#1F2922] font-medium">
                  {activeDusun.karakteristik}
                </p>
                <p className="mt-1 text-xs text-[#4A554E]">
                  {KONTAK_DESA.alamat}
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectDusun(activeDusun.nama)}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
                >
                  <span>Lihat {activeCount} UMKM</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {safeMapsDirectUrl && (
                  <a
                    href={safeMapsDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
