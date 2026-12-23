import { ArrowUp, Instagram, Lock, MapPin, MessageCircle } from 'lucide-react';
import { KONTAK_DESA, buildAdminWhatsAppLink } from '../data/umkmData';
import { DesaJahiangLogo, VillageLogo } from './VillageLogo';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="kontak"
      className="bg-[#1B5E3C] text-[#F7F5EE] border-t border-[#14482E]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 shrink-0">
                <DesaJahiangLogo size="lg" />
                <VillageLogo size="lg" variant="dark" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {KONTAK_DESA.namaPortal}
                </h2>
                <p className="text-xs text-[#F7F5EE]/85">
                  {KONTAK_DESA.program}
                </p>
              </div>
            </div>

            <p className="flex items-start gap-2 text-sm text-[#F7F5EE]/90 pt-1">
              <MapPin
                className="h-4 w-4 text-[#F7DC7E] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{KONTAK_DESA.alamat}</span>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#F7DC7E]">Navigasi</h3>
            <ul className="mt-3 space-y-1 text-sm text-[#F7F5EE]/90">
              <li>
                <a
                  href="#beranda"
                  className="inline-flex min-h-[36px] items-center hover:text-white hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DC7E]"
                >
                  Beranda
                </a>
              </li>
              <li>
                <a
                  href="#katalog"
                  className="inline-flex min-h-[36px] items-center hover:text-white hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DC7E]"
                >
                  Katalog UMKM
                </a>
              </li>
              <li>
                <a
                  href="#dusun"
                  className="inline-flex min-h-[36px] items-center hover:text-white hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DC7E]"
                >
                  Sebaran Dusun & Peta
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-[#F7DC7E]">Kontak</h3>

            <div className="flex flex-col items-start gap-1">
              <a
                href={KONTAK_DESA.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#F7F5EE] hover:text-[#F7DC7E] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DC7E]"
              >
                <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{KONTAK_DESA.instagramHandle}</span>
              </a>

              <a
                href={buildAdminWhatsAppLink(KONTAK_DESA.whatsappAdmin)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#F7F5EE] hover:text-[#F7DC7E] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DC7E]"
              >
                <MessageCircle
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>Daftar / Perbarui Data UMKM</span>
              </a>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="mt-2 min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#1F2922] bg-[#EAB308] hover:bg-[#D9A306] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Atas</span>
            </button>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#F7F5EE]/85">
          <p>© 2026 UMKM Desa Jahiang · KKN Tematik 130 UNSIL.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Kec. Salawu, Kab. Tasikmalaya, Jawa Barat.</span>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onOpenAdmin();
              }}
              className="inline-flex items-center gap-1 text-[#F7DC7E] hover:text-white hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7DC7E]"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin Desa</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
