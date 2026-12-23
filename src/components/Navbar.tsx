import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { DesaJahiangLogo, VillageLogo } from './VillageLogo';

interface NavLinkItem {
  id: string;
  label: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'katalog', label: 'Katalog' },
  { id: 'dusun', label: 'Dusun' },
  { id: 'kontak', label: 'Kontak' },
];

interface NavbarProps {
  onExploreClick: () => void;
}

export function Navbar({ onExploreClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('beranda');
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;

      // Pastikan item "Kontak" (footer) aktif saat pengguna mencapai dasar halaman
      if (scrollY + viewportHeight >= docHeight - 64) {
        setActiveSection('kontak');
        return;
      }

      const probeLine = scrollY + 140;
      let current = 'beranda';

      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= probeLine) {
          current = link.id;
        }
      }

      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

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
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#1B5E3C] focus:text-white focus:text-sm focus:font-semibold"
      >
        Lewati ke konten utama
      </a>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('beranda');
          }}
          className="flex items-center gap-2.5 shrink-0 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
        >
          <div className="flex items-center gap-1.5 shrink-0">
            <DesaJahiangLogo size="md" />
            <VillageLogo size="md" />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-base sm:text-lg font-semibold text-[#1B5E3C] tracking-tight whitespace-nowrap">
              UMKM Desa Jahiang
            </span>
            <span className="block text-[11px] font-medium text-[#4A554E] whitespace-nowrap">
              KKN 130 UNSIL 2026
            </span>
          </div>
        </a>

        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-2"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className={`px-3.5 py-2 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                  isActive
                    ? 'bg-[#E3EFE8] text-[#14482E] font-semibold'
                    : 'text-[#4A554E] hover:text-[#1B5E3C] hover:bg-[#EDE9DC]/70 font-medium'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onExploreClick();
            }}
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
          >
            Lihat Katalog
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            aria-controls="menu-mobile"
            className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg text-[#1F2922] hover:bg-[#EDE9DC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="menu-mobile"
          className="md:hidden border-t border-[#E2DDD0] bg-[#F7F5EE] px-4 pt-2 pb-4"
        >
          <nav aria-label="Navigasi Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm flex items-center transition-colors ${
                    isActive
                      ? 'bg-[#E3EFE8] text-[#14482E] font-semibold'
                      : 'text-[#1F2922] hover:bg-[#EDE9DC] font-medium'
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
              className="mt-2 min-h-[44px] w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors"
            >
              Lihat Katalog
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
