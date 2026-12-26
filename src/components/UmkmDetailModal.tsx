import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Link2,
  MapPin,
  MessageCircle,
  ShoppingBag,
  Star,
  Store,
  User,
  X,
} from 'lucide-react';
import {
  buildWhatsAppLink,
  getNamaKategori,
  getSafeHttpsUrl,
  type UmkmItem,
} from '../data/umkmData';
import { UmkmVisual } from './UmkmVisual';

interface UmkmDetailModalProps {
  umkm: UmkmItem | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function UmkmDetailModal({ umkm, onClose }: UmkmDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const photos = useMemo(() => {
    if (!umkm) return [];
    const list = [umkm.foto, ...(umkm.galeri ?? [])].filter(
      (src): src is string => Boolean(src && src.trim().length > 0)
    );
    return Array.from(new Set(list));
  }, [umkm]);

  useEffect(() => {
    setCopied(false);
    setActivePhotoIndex(0);
  }, [umkm?.id]);

  useEffect(() => {
    if (!umkm) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Pindahkan fokus ke tombol tutup saat modal terbuka
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (photos.length > 1) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          setActivePhotoIndex((prev) =>
            prev === 0 ? photos.length - 1 : prev - 1
          );
          return;
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          setActivePhotoIndex((prev) =>
            prev === photos.length - 1 ? 0 : prev + 1
          );
          return;
        }
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      lastFocusedRef.current?.focus();
    };
  }, [umkm, onClose, photos.length]);

  if (!umkm) return null;

  const handleCopyShareLink = async () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('umkm', umkm.id);
    shareUrl.hash = '';
    const urlText = shareUrl.toString();

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(urlText);
      } else {
        const input = document.createElement('input');
        input.value = urlText;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback jika izin clipboard ditolak browser
      window.prompt('Salin tautan UMKM ini:', urlText);
    }
  };

  const currentPhoto = photos[activePhotoIndex] ?? umkm.foto;
  const safeWaChannelUrl = getSafeHttpsUrl(umkm.whatsappChannelUrl);
  const safeShopeeUrl = getSafeHttpsUrl(umkm.shopeeUrl);
  const safeTiktokUrl = getSafeHttpsUrl(umkm.tiktokShopUrl);
  const safeMapsUrl = getSafeHttpsUrl(umkm.googleMapsUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 bg-[#1F2922]/65 backdrop-blur-xs animate-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-umkm-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col bg-white border border-[#E2DDD0] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden animate-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Indikator drag-handle khusus mobile bottom sheet */}
        <div
          aria-hidden="true"
          className="sm:hidden flex justify-center pt-2.5 pb-0.5 bg-white shrink-0"
        >
          <span className="h-1 w-10 rounded-full bg-[#E2DDD0]" />
        </div>

        {/* Header Sticky */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 bg-white border-b border-[#E2DDD0] shrink-0">
          <div className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold min-w-0">
            <span className="text-[#A64B17] truncate">
              {getNamaKategori(umkm.kategori)}
            </span>
            <span aria-hidden="true" className="text-[#4A554E]/60">
              ·
            </span>
            <span className="text-[#3B6649] whitespace-nowrap">
              {umkm.dusun}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareLink}
              aria-label={
                copied ? 'Tautan UMKM disalin' : 'Salin tautan profil UMKM'
              }
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                copied
                  ? 'bg-[#E3EFE8] text-[#14482E]'
                  : 'text-[#1B5E3C] bg-[#F7F5EE] hover:bg-[#EFECE2]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Disalin</span>
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Bagikan</span>
                </>
              )}
            </button>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Tutup detail UMKM"
              className="inline-flex items-center justify-center h-11 w-11 rounded-lg text-[#1F2922] bg-[#F7F5EE] hover:bg-[#EDE9DC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Konten Scrollable */}
        <div className="flex-1 overflow-y-auto">
          <div className="relative aspect-[16/10] w-full bg-[#EDE9DC]">
            <UmkmVisual
              foto={currentPhoto}
              alt={`Foto produk ${umkm.namaUsaha}${
                photos.length > 1
                  ? ` (${activePhotoIndex + 1} dari ${photos.length})`
                  : ''
              }`}
              fallbackTema={umkm.fallbackTema}
              namaUsaha={umkm.namaUsaha}
              fit={umkm.fotoFit}
              className="w-full h-full"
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

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) =>
                      prev === 0 ? photos.length - 1 : prev - 1
                    )
                  }
                  aria-label="Foto sebelumnya"
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 inline-flex items-center justify-center rounded-full bg-white/90 hover:bg-white text-[#1F2922] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) =>
                      prev === photos.length - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 inline-flex items-center justify-center rounded-full bg-white/90 hover:bg-white text-[#1F2922] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>

                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#1F2922]/80 text-[#F7F5EE] text-xs font-semibold tabular-nums">
                  {activePhotoIndex + 1} / {photos.length}
                </span>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div
              role="group"
              aria-label="Pilihan foto galeri"
              className="flex items-center gap-2 px-5 sm:px-6 pt-3 overflow-x-auto no-scrollbar"
            >
              {photos.map((src, index) => {
                const isActive = index === activePhotoIndex;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActivePhotoIndex(index)}
                    aria-label={`Tampilkan foto ${index + 1}`}
                    aria-pressed={isActive}
                    className={`h-14 w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C] ${
                      isActive
                        ? 'border-[#1B5E3C] opacity-100'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="modal-umkm-title"
                  className="font-display text-2xl sm:text-[1.75rem] font-bold text-[#1B5E3C] leading-tight"
                >
                  {umkm.namaUsaha}
                </h2>
                {umkm.tahunBerdiri && (
                  <span className="text-xs font-medium text-[#4A554E] tabular-nums">
                    Sejak {umkm.tahunBerdiri}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-sm sm:text-base text-[#4A554E] leading-relaxed">
                {umkm.ceritaUsaha}
              </p>
            </div>

            {/* Metadata Grid 2 Kolom Seimbang */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#E2DDD0]">
              <div className="flex items-start gap-2.5">
                <User
                  className="h-4 w-4 text-[#3B6649] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-medium text-[#4A554E]">
                    Pemilik
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#1F2922]">
                    {umkm.namaPemilik}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock
                  className="h-4 w-4 text-[#3B6649] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-medium text-[#4A554E]">
                    Jam Operasional
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#1F2922]">
                    {umkm.jamOperasional}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5 sm:col-span-2 pt-3 border-t border-[#E2DDD0]/70">
                <MapPin
                  className="h-4 w-4 text-[#A64B17] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-xs font-medium text-[#4A554E]">Alamat</dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#1F2922]">
                    {umkm.alamatLengkap}
                  </dd>
                </div>
              </div>

              {umkm.tiktokName && !safeTiktokUrl && (
                <div className="flex items-start gap-2.5 sm:col-span-2 pt-3 border-t border-[#E2DDD0]/70">
                  <Store
                    className="h-4 w-4 text-[#3B6649] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs font-medium text-[#4A554E]">
                      Akun TikTok
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#1F2922]">
                      {umkm.tiktokName}
                    </dd>
                  </div>
                </div>
              )}
            </dl>

            {/* Daftar Produk */}
            <div>
              <div className="flex items-baseline justify-between gap-3 mb-2.5">
                <h3 className="font-display text-lg font-bold text-[#1F2922]">
                  Daftar Produk
                </h3>
                <span className="text-xs font-semibold text-[#1B5E3C] tabular-nums">
                  {umkm.kisaranHarga}
                </span>
              </div>

              {umkm.produkUnggulan.length > 0 ? (
                <ul className="divide-y divide-[#E2DDD0] border border-[#E2DDD0] rounded-xl bg-[#F7F5EE]/70 overflow-hidden">
                  {umkm.produkUnggulan.map((produk) => (
                    <li
                      key={produk.nama}
                      className="px-4 py-3 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-[#1F2922]">
                          {produk.nama}
                        </span>
                        {produk.satuan && (
                          <span className="ml-1.5 text-xs text-[#4A554E]">
                            /{produk.satuan}
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-[#1B5E3C] whitespace-nowrap tabular-nums">
                        {produk.harga}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-3 text-sm text-[#4A554E] border border-[#E2DDD0] rounded-xl bg-[#F7F5EE]/70">
                  Daftar produk dan harga lengkap dapat ditanyakan langsung
                  melalui WhatsApp.
                </p>
              )}
            </div>

            {/* Saluran Sekunder (Seragam M3 Outlined agar tidak bersaing dengan WhatsApp) */}
            <div className="flex flex-wrap gap-2.5 pb-2">
              {safeWaChannelUrl && (
                <a
                  href={safeWaChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[155px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Saluran WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              {safeShopeeUrl && (
                <a
                  href={safeShopeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[130px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Shopee</span>
                </a>
              )}

              {safeTiktokUrl && (
                <a
                  href={safeTiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[130px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <span>TikTok Shop</span>
                </a>
              )}

              {safeMapsUrl && (
                <a
                  href={safeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[150px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Bottom CTA (nyaman dijangkau ibu jari di mobile) */}
        <div className="px-4 sm:px-6 py-3 bg-white border-t border-[#E2DDD0] shrink-0">
          <a
            href={buildWhatsAppLink(umkm.whatsapp, umkm.namaUsaha)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>Hubungi via WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
