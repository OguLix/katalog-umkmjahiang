import { ArrowUp, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { KONTAK_DESA, buildWhatsAppLink } from '../data/umkmData';
import { VillageLogo } from './VillageLogo';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="kontak"
      className="bg-[#1B5E3C] text-[#F7F5EE] border-t border-[#14482E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Kolom Identitas Portal */}
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3.5">
              <VillageLogo size="lg" variant="dark" />
              <div>
                <h2 className="font-display text-xl font-bold text-white tracking-wide">
                  {KONTAK_DESA.namaPortal}
                </h2>
                <p className="text-xs sm:text-sm text-[#F7F5EE]/80">
                  {KONTAK_DESA.program}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#F7F5EE]/85 leading-relaxed max-w-lg tracking-[0.01em]">
              Inisiatif pendataan dan publikasi digital UMKM warga Desa Jahiang
              untuk memperluas jangkauan pemasaran produk kuliner, kerajinan
              anyaman bambu, hasil bumi, serta jasa lokal di Kabupaten
              Tasikmalaya.
            </p>

            <div className="flex items-start gap-2.5 text-sm text-[#F7F5EE]/90 pt-1">
              <MapPin
                className="h-4 w-4 text-[#EAB308] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{KONTAK_DESA.alamat}</span>
            </div>
          </div>

          {/* Kolom Navigasi Cepat */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#EAB308] tracking-wide">
              Navigasi Halaman
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F7F5EE]/85">
              <li>
                <a
                  href="#beranda"
                  className="hover:text-white transition-colors"
                >
                  Beranda
                </a>
              </li>
              <li>
                <a
                  href="#tentang"
                  className="hover:text-white transition-colors"
                >
                  Tentang Desa Jahiang
                </a>
              </li>
              <li>
                <a
                  href="#katalog"
                  className="hover:text-white transition-colors"
                >
                  Katalog UMKM
                </a>
              </li>
              <li>
                <a href="#dusun" className="hover:text-white transition-colors">
                  Sebaran Dusun & Peta
                </a>
              </li>
            </ul>
          </div>

          {/* Kolom Media Sosial & Pendataan */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-[#EAB308] tracking-wide">
              Terhubung Dengan Kami
            </h3>

            <div className="space-y-2.5">
              <a
                href={KONTAK_DESA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F7F5EE] hover:text-[#EAB308] transition-colors"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{KONTAK_DESA.instagramHandle}</span>
              </a>

              <div>
                <a
                  href={buildWhatsAppLink(
                    KONTAK_DESA.whatsappAdmin,
                    'Tim KKN 130 Desa Jahiang'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-sm font-medium text-[#F7F5EE] hover:text-[#EAB308] transition-colors"
                >
                  <MessageCircle
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Pendaftaran / Pembaruan Data UMKM</span>
                </a>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#1F2922] bg-[#EAB308] hover:bg-[#D9A306] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Atas</span>
              </button>
            </div>
          </div>
        </div>

        {/* Baris Hak Cipta */}
        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F7F5EE]/75">
          <p>
            © 2026 Portal Informasi UMKM Desa Jahiang · KKN Tematik Kelompok 130
            Universitas Siliwangi.
          </p>
          <p>Kecamatan Salawu, Kabupaten Tasikmalaya, Jawa Barat.</p>
        </div>
      </div>
    </footer>
  );
}
