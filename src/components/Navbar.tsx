import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { VillageLogo } from './VillageLogo';

interface NavLinkItem {
  id: string;
  label: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang', label: 'Tentang Desa' },
  { id: 'katalog', label: 'Katalog UMKM' },
  { id: 'dusun', label: 'Sebaran Dusun' },
  { id: 'kontak', label: 'Kontak' },
];

interface NavbarProps {
  onExploreClick: () => void;
}

export function Navbar({ onExploreClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('beranda');

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    setActiveSection(id);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F7F5EE]/95 backdrop-blur-md border-b border-[#E2DDD0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zona Kiri: Logo Lingkaran & Identitas Portal */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('beranda');
          }}
          className="flex items-center gap-3 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] rounded-lg"
        >
          <VillageLogo size="md" />
          <div className="leading-tight">
            <span className="block font-display text-base sm:text-lg font-semibold text-[#1B5E3C] tracking-tight whitespace-nowrap">
              UMKM Desa Jahiang
            </span>
            <span className="block text-[11px] font-medium text-[#4A554E] whitespace-nowrap">
              KKN 130 Universitas Siliwangi
            </span>
          </div>
        </a>

        {/* Zona Tengah: Navigasi Desktop */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] rounded ${
                  isActive
                    ? 'text-[#1B5E3C] font-semibold'
                    : 'text-[#4A554E] hover:text-[#1B5E3C]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#1B5E3C] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zona Kanan: CTA Utama + Hamburger Mobile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onExploreClick();
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
          >
            Jelajahi Produk
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg text-[#1F2922] hover:bg-[#EDE9DC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E2DDD0] bg-[#F7F5EE] px-4 pt-3 pb-5">
          <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#1B5E3C]/10 text-[#1B5E3C] font-semibold'
                      : 'text-[#1F2922] hover:bg-[#EDE9DC]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onExploreClick();
              }}
              className="mt-3 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors cursor-pointer"
            >
              Jelajahi Produk
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
