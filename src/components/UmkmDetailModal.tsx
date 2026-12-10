import { useEffect } from 'react';
import {
  Clock,
  ExternalLink,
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
  type UmkmItem,
} from '../data/umkmData';
import { UmkmVisual } from './UmkmVisual';

interface UmkmDetailModalProps {
  umkm: UmkmItem | null;
  onClose: () => void;
}

export function UmkmDetailModal({ umkm, onClose }: UmkmDetailModalProps) {
  useEffect(() => {
    if (!umkm) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [umkm, onClose]);

  if (!umkm) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1F2922]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-umkm-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white border border-[#E2DDD0] rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tombol Tutup Sticky di Pojok Kanan Atas */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 py-3.5 bg-white/95 backdrop-blur-sm border-b border-[#E2DDD0]">
          <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold min-w-0">
            <span className="text-[#D97736] truncate">
              {getNamaKategori(umkm.kategori)}
            </span>
            <span aria-hidden="true" className="text-[#4A554E]/45">
              ·
            </span>
            <span className="text-[#4A7C59] whitespace-nowrap">
              {umkm.dusun}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela detail UMKM"
            className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-[#1F2922] bg-[#F7F5EE] hover:bg-[#EDE9DC] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E3C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Visual Utama */}
        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full bg-[#EDE9DC]">
          <UmkmVisual
            foto={umkm.foto}
            alt={`Foto produk ${umkm.namaUsaha}`}
            fallbackTema={umkm.fallbackTema}
            namaUsaha={umkm.namaUsaha}
            className="w-full h-full"
          />
          {umkm.unggulan && (
            <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-[#EAB308] text-[#1F2922] px-3 py-1 rounded-md text-xs font-bold">
              <Star className="h-3.5 w-3.5 fill-[#1F2922]" aria-hidden="true" />
              <span>Produk Unggulan Desa</span>
            </div>
          )}
        </div>

        {/* Isi Detail */}
        <div className="p-5 sm:p-7 space-y-6">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="modal-umkm-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#1B5E3C] leading-tight"
              >
                {umkm.namaUsaha}
              </h2>
              {umkm.tahunBerdiri && (
                <span className="text-xs font-medium text-[#4A554E] tabular-nums">
                  Berdiri sejak {umkm.tahunBerdiri}
                </span>
              )}
            </div>
            <p className="mt-3 text-sm sm:text-base text-[#4A554E] leading-relaxed">
              {umkm.ceritaUsaha}
            </p>
          </div>

          {/* Informasi Pemilik, Alamat & Jam Operasional */}
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-[#E2DDD0]">
            <div className="flex items-start gap-2.5">
              <User
                className="h-4 w-4 text-[#4A7C59] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-[#4A554E]">
                  Nama Pemilik
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-[#1F2922]">
                  {umkm.namaPemilik}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock
                className="h-4 w-4 text-[#4A7C59] mt-0.5 shrink-0"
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

            <div className="flex items-start gap-2.5 sm:col-span-3 pt-2 sm:pt-3 border-t border-[#E2DDD0]/70">
              <MapPin
                className="h-4 w-4 text-[#D97736] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs font-medium text-[#4A554E]">
                  Alamat Lengkap
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-[#1F2922]">
                  {umkm.alamatLengkap}
                </dd>
              </div>
            </div>
          </dl>

          {/* Daftar Produk Unggulan */}
          <div>
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h3 className="font-display text-lg font-bold text-[#1F2922]">
                Daftar Produk & Kisaran Harga
              </h3>
              <span className="text-xs font-semibold text-[#1B5E3C] tabular-nums">
                {umkm.kisaranHarga}
              </span>
            </div>

            <ul className="divide-y divide-[#E2DDD0] border border-[#E2DDD0] rounded-xl bg-[#F7F5EE]/70 overflow-hidden">
              {umkm.produkUnggulan.map((produk) => (
                <li
                  key={produk.nama}
                  className="px-4 py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <span className="font-medium text-[#1F2922]">
                      {produk.nama}
                    </span>
                    {produk.satuan && (
                      <span className="ml-2 text-xs text-[#4A554E]">
                        ({produk.satuan})
                      </span>
                    )}
                  </div>
                  <span className="font-bold text-[#1B5E3C] whitespace-nowrap tabular-nums">
                    {produk.harga}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tombol Aksi Lengkap */}
          <div className="pt-2 space-y-3">
            <a
              href={buildWhatsAppLink(umkm.whatsapp, umkm.namaUsaha)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B5E3C]"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Hubungi via WhatsApp</span>
            </a>

            <div className="flex flex-wrap gap-2.5">
              {umkm.shopeeUrl && (
                <a
                  href={umkm.shopeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#D97736] hover:bg-[#C06327] rounded-lg transition-colors whitespace-nowrap"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Kunjungi Shopee</span>
                </a>
              )}

              {umkm.tiktokShopUrl && (
                <a
                  href={umkm.tiktokShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#1F2922] bg-[#EAB308] hover:bg-[#D9A306] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <span>TikTok Shop</span>
                </a>
              )}

              <a
                href={umkm.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[190px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#1B5E3C] bg-[#F7F5EE] hover:bg-[#EDE9DC] border border-[#E2DDD0] rounded-lg transition-colors whitespace-nowrap"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Lihat Lokasi di Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
