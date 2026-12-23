import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Calculator,
  ImagePlus,
  Lock,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_FALLBACK_BY_KATEGORI,
  DUSUN_LIST,
  KATEGORI_LIST,
  normalizeWhatsAppNumber,
  type KategoriId,
  type NamaDusun,
  type ProdukItem,
} from '../data/umkmShared';
import { attachBundledPhotoFallback } from '../data/umkmData';
import { UmkmVisual } from '../components/UmkmVisual';
import type { AdminUmkmRecord, UmkmInputPayload } from '../../server/types';
import { apiClient } from '../services/apiClient';
import { compressImageFileToDataUrl } from './imageCompressor';

interface UmkmFormModalProps {
  initialData: AdminUmkmRecord | null;
  onClose: () => void;
  onSaved: (saved: AdminUmkmRecord) => void;
}

function formatRupiahNumber(num: number): string {
  return `Rp ${num.toLocaleString('id-ID')}`;
}

function extractNumbersFromPrice(harga: string): number | null {
  const digits = harga.replace(/\D/g, '');
  if (!digits) return null;
  const val = Number(digits);
  return Number.isFinite(val) && val > 0 ? val : null;
}

export function UmkmFormModal({
  initialData,
  onClose,
  onSaved,
}: UmkmFormModalProps) {
  const isEdit = Boolean(initialData);

  const [namaUsaha, setNamaUsaha] = useState(initialData?.namaUsaha ?? '');
  const [kategori, setKategori] = useState<KategoriId>(
    initialData?.kategori ?? 'kuliner'
  );
  const [dusun, setDusun] = useState<NamaDusun>(
    initialData?.dusun ?? 'Dusun Jahiang'
  );
  const [namaPemilik, setNamaPemilik] = useState(
    initialData?.namaPemilik ?? ''
  );
  const [tahunBerdiri, setTahunBerdiri] = useState(
    initialData?.tahunBerdiri ?? ''
  );
  const [whatsapp, setWhatsapp] = useState(initialData?.whatsapp ?? '');
  const [jamOperasional, setJamOperasional] = useState(
    initialData?.jamOperasional ?? 'Setiap hari, 08.00 - 17.00 WIB'
  );
  const [alamatLengkap, setAlamatLengkap] = useState(
    initialData?.alamatLengkap ?? ''
  );
  const [deskripsiSingkat, setDeskripsiSingkat] = useState(
    initialData?.deskripsiSingkat ?? ''
  );
  const [ceritaUsaha, setCeritaUsaha] = useState(
    initialData?.ceritaUsaha ?? ''
  );
  const [foto, setFoto] = useState(initialData?.foto ?? '');
  const [produkUnggulan, setProdukUnggulan] = useState<ProdukItem[]>(
    initialData?.produkUnggulan?.length
      ? initialData.produkUnggulan
      : [{ nama: '', harga: '', satuan: 'bungkus' }]
  );
  const [kisaranHarga, setKisaranHarga] = useState(
    initialData?.kisaranHarga ?? ''
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    initialData?.googleMapsUrl ??
      'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya'
  );
  const [shopeeUrl, setShopeeUrl] = useState(initialData?.shopeeUrl ?? '');
  const [tiktokShopUrl, setTiktokShopUrl] = useState(
    initialData?.tiktokShopUrl ?? ''
  );
  const [unggulan, setUnggulan] = useState(Boolean(initialData?.unggulan));
  const [isPublished, setIsPublished] = useState(
    initialData ? initialData.isPublished : true
  );
  const [urutan, setUrutan] = useState(String(initialData?.urutan ?? 100));
  const [catatanInternal, setCatatanInternal] = useState(
    initialData?.catatanInternal ?? ''
  );

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoInfo, setPhotoInfo] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const handlePhotoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingPhoto(true);
    setPhotoInfo(null);

    try {
      const compressed = await compressImageFileToDataUrl(file);
      const uploaded = await apiClient.uploadPhoto(compressed.dataUrl);
      setFoto(uploaded.url);
      setPhotoInfo(
        `Foto terkompresi (${compressed.sizeKb} KB) · SHA-256: ${uploaded.sha256.slice(0, 12)}...`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memproses foto produk.'
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleAutoKisaranHarga = () => {
    const prices = produkUnggulan
      .map((p) => extractNumbersFromPrice(p.harga))
      .filter((v): v is number => v !== null);

    if (prices.length === 0) return;
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    setKisaranHarga(
      min === max
        ? formatRupiahNumber(min)
        : `${formatRupiahNumber(min)} - ${formatRupiahNumber(max)}`
    );
  };

  const updateProductRow = (
    idx: number,
    field: keyof ProdukItem,
    val: string
  ) => {
    setProdukUnggulan((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const handleFormatProductPriceBlur = (idx: number) => {
    const item = produkUnggulan[idx];
    if (!item) return;
    const num = extractNumbersFromPrice(item.harga);
    if (num && !item.harga.trim().startsWith('Rp')) {
      updateProductRow(idx, 'harga', formatRupiahNumber(num));
    }
  };

  const addProductRow = () => {
    setProdukUnggulan((prev) => [
      ...prev,
      { nama: '', harga: '', satuan: 'buah' },
    ]);
  };

  const removeProductRow = (idx: number) => {
    setProdukUnggulan((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload: UmkmInputPayload = {
      id: initialData?.id,
      namaUsaha,
      kategori,
      dusun,
      unggulan,
      foto,
      fallbackTema:
        initialData?.fallbackTema ?? DEFAULT_FALLBACK_BY_KATEGORI[kategori],
      deskripsiSingkat,
      ceritaUsaha: ceritaUsaha.trim() || deskripsiSingkat,
      namaPemilik,
      alamatLengkap,
      jamOperasional,
      kisaranHarga,
      produkUnggulan,
      whatsapp: normalizeWhatsAppNumber(whatsapp),
      shopeeUrl,
      tiktokShopUrl,
      googleMapsUrl,
      tahunBerdiri,
      isPublished,
      urutan: Number(urutan) || 100,
      catatanInternal,
    };

    try {
      const res =
        isEdit && initialData
          ? await apiClient.updateUmkm(initialData.id, payload)
          : await apiClient.createUmkm(payload);
      onSaved(res.item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan UMKM.');
    } finally {
      setSaving(false);
    }
  };

  const previewItem = attachBundledPhotoFallback({
    id: initialData?.id ?? 'preview',
    namaUsaha: namaUsaha || 'Nama Usaha UMKM',
    kategori,
    dusun,
    foto,
    fallbackTema:
      initialData?.fallbackTema ?? DEFAULT_FALLBACK_BY_KATEGORI[kategori],
    deskripsiSingkat: deskripsiSingkat || 'Deskripsi singkat produk warga.',
    ceritaUsaha: '',
    namaPemilik: '',
    alamatLengkap: '',
    jamOperasional: '',
    kisaranHarga: kisaranHarga || 'Rp -',
    produkUnggulan: [],
    whatsapp: '',
    googleMapsUrl: '',
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-umkm-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#1F2922]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[94dvh] flex flex-col bg-white border border-[#E2DDD0] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E2DDD0] bg-white shrink-0">
          <h2
            id="form-umkm-title"
            className="font-display text-lg sm:text-xl font-bold text-[#1B5E3C]"
          >
            {isEdit ? 'Edit Data UMKM' : 'Tambah UMKM Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="h-11 w-11 inline-flex items-center justify-center rounded-lg bg-[#F7F5EE] hover:bg-[#EDE9DC] text-[#1F2922]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form
          id="umkm-editor-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6"
        >
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FEE2E2] border border-[#991B1B]/30 text-sm font-medium text-[#7F1D1D]"
            >
              {error}
            </div>
          )}

          {/* Bagian 1: Identitas Usaha */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="f-nama-usaha"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Nama Usaha UMKM *
              </label>
              <input
                id="f-nama-usaha"
                type="text"
                required
                value={namaUsaha}
                onChange={(e) => setNamaUsaha(e.target.value)}
                placeholder="Contoh: Sale Pisang Tradisional Cibentang"
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div>
              <label
                htmlFor="f-kategori"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Kategori Usaha *
              </label>
              <select
                id="f-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as KategoriId)}
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              >
                {KATEGORI_LIST.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="f-dusun"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Lokasi Dusun *
              </label>
              <select
                id="f-dusun"
                value={dusun}
                onChange={(e) => setDusun(e.target.value as NamaDusun)}
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              >
                {DUSUN_LIST.map((d) => (
                  <option key={d.nama} value={d.nama}>
                    {d.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="f-pemilik"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Nama Pemilik *
              </label>
              <input
                id="f-pemilik"
                type="text"
                required
                value={namaPemilik}
                onChange={(e) => setNamaPemilik(e.target.value)}
                placeholder="Contoh: Ibu Euis Rohayati"
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div>
              <label
                htmlFor="f-whatsapp"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Nomor WhatsApp Pemilik *
              </label>
              <input
                id="f-whatsapp"
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
              {whatsapp && (
                <p className="mt-1 text-xs text-[#3B6649]">
                  Format otomatis: +{normalizeWhatsAppNumber(whatsapp)}
                </p>
              )}
            </div>
          </div>

          {/* Bagian 2: Foto Produk + Pratinjau */}
          <div className="p-4 rounded-xl bg-[#F7F5EE] border border-[#E2DDD0] grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-4 aspect-[4/3] rounded-xl overflow-hidden border border-[#E2DDD0] bg-[#EDE9DC]">
              <UmkmVisual
                foto={previewItem.foto}
                alt={previewItem.namaUsaha}
                fallbackTema={previewItem.fallbackTema}
                namaUsaha={previewItem.namaUsaha}
                className="w-full h-full"
              />
            </div>

            <div className="sm:col-span-8 space-y-2.5">
              <p className="text-sm font-semibold text-[#1F2922]">
                Foto Produk (Otomatis Dikompres)
              </p>
              <p className="text-xs text-[#4A554E]">
                Pilih foto langsung dari HP atau komputer. Jika dikosongkan,
                katalog otomatis menampilkan ilustrasi kategori usaha.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <label className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] rounded-lg transition-colors cursor-pointer">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {uploadingPhoto ? 'Mengompres & Unggah...' : 'Pilih Foto'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoSelect}
                    disabled={uploadingPhoto}
                    className="sr-only"
                  />
                </label>

                {foto && (
                  <button
                    type="button"
                    onClick={() => {
                      setFoto('');
                      setPhotoInfo(null);
                    }}
                    className="min-h-[44px] px-3 py-2 text-xs font-semibold text-[#A64B17] hover:bg-[#EFECE2] rounded-lg"
                  >
                    Gunakan Ilustrasi Default
                  </button>
                )}
              </div>

              {photoInfo && (
                <p className="text-xs font-medium text-[#14482E]">
                  {photoInfo}
                </p>
              )}
            </div>
          </div>

          {/* Bagian 3: Deskripsi */}
          <div className="space-y-4">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <label
                  htmlFor="f-ringkas"
                  className="block text-sm font-semibold text-[#1F2922]"
                >
                  Deskripsi Singkat (Tampil di Kartu Katalog) *
                </label>
                <span className="text-xs text-[#4A554E] tabular-nums">
                  {deskripsiSingkat.length}/160
                </span>
              </div>
              <input
                id="f-ringkas"
                type="text"
                required
                maxLength={160}
                value={deskripsiSingkat}
                onChange={(e) => setDeskripsiSingkat(e.target.value)}
                placeholder="1 kalimat keunggulan produk, misal: Sale pisang siam renyah tanpa pemanis buatan."
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div>
              <label
                htmlFor="f-cerita"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Profil / Cerita Singkat Usaha (Tampil di Detail)
              </label>
              <textarea
                id="f-cerita"
                rows={3}
                value={ceritaUsaha}
                onChange={(e) => setCeritaUsaha(e.target.value)}
                placeholder="Ceritakan bahan baku, proses pembuatan, atau layanan yang diterima..."
                className="w-full p-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>
          </div>

          {/* Bagian 4: Daftar Produk & Harga */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#1F2922]">
                Daftar Produk & Harga *
              </span>
              <button
                type="button"
                onClick={addProductRow}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5E3C] bg-[#E3EFE8] hover:bg-[#d3e6dc] rounded-lg"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambah Baris Produk</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {produkUnggulan.map((prod, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-[#F7F5EE] border border-[#E2DDD0]"
                >
                  <div className="sm:col-span-6">
                    <input
                      type="text"
                      aria-label={`Nama produk ${idx + 1}`}
                      required
                      value={prod.nama}
                      onChange={(e) =>
                        updateProductRow(idx, 'nama', e.target.value)
                      }
                      placeholder="Nama produk (misal: Sale Pisang 250g)"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#8C8577]/60 rounded-lg focus:outline-none focus:border-[#1B5E3C]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      type="text"
                      aria-label={`Harga produk ${idx + 1}`}
                      required
                      value={prod.harga}
                      onChange={(e) =>
                        updateProductRow(idx, 'harga', e.target.value)
                      }
                      onBlur={() => handleFormatProductPriceBlur(idx)}
                      placeholder="Harga (15000)"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#8C8577]/60 rounded-lg focus:outline-none focus:border-[#1B5E3C]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      aria-label={`Satuan produk ${idx + 1}`}
                      value={prod.satuan ?? ''}
                      onChange={(e) =>
                        updateProductRow(idx, 'satuan', e.target.value)
                      }
                      placeholder="bungkus"
                      className="w-full h-10 px-3 text-sm bg-white border border-[#8C8577]/60 rounded-lg focus:outline-none focus:border-[#1B5E3C]"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeProductRow(idx)}
                      disabled={produkUnggulan.length <= 1}
                      aria-label={`Hapus produk ${idx + 1}`}
                      className="h-10 w-10 inline-flex items-center justify-center rounded-lg text-[#A64B17] hover:bg-[#FEE2E2] disabled:opacity-35"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-1">
              <div className="sm:col-span-8">
                <label
                  htmlFor="f-kisaran"
                  className="block text-sm font-semibold text-[#1F2922] mb-1"
                >
                  Kisaran Harga di Kartu *
                </label>
                <input
                  id="f-kisaran"
                  type="text"
                  required
                  value={kisaranHarga}
                  onChange={(e) => setKisaranHarga(e.target.value)}
                  placeholder="Contoh: Rp 15.000 - Rp 45.000"
                  className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
                />
              </div>
              <div className="sm:col-span-4">
                <button
                  type="button"
                  onClick={handleAutoKisaranHarga}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B5E3C] bg-white hover:bg-[#E3EFE8] border border-[#1B5E3C]/60 rounded-lg"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  <span>Hitung Otomatis</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bagian 5: Alamat, Jam Operasional & Tautan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E2DDD0]">
            <div className="sm:col-span-2">
              <label
                htmlFor="f-alamat"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Alamat Lengkap
              </label>
              <input
                id="f-alamat"
                type="text"
                value={alamatLengkap}
                onChange={(e) => setAlamatLengkap(e.target.value)}
                placeholder="Contoh: Kp. Cibentang RT 02/RW 01, Dusun Jahiang"
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div>
              <label
                htmlFor="f-jam"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Jam Operasional
              </label>
              <input
                id="f-jam"
                type="text"
                value={jamOperasional}
                onChange={(e) => setJamOperasional(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="f-tahun"
                  className="block text-sm font-semibold text-[#1F2922] mb-1"
                >
                  Tahun Berdiri
                </label>
                <input
                  id="f-tahun"
                  type="text"
                  value={tahunBerdiri}
                  onChange={(e) => setTahunBerdiri(e.target.value)}
                  placeholder="2018"
                  className="w-full h-11 px-3 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
                />
              </div>
              <div>
                <label
                  htmlFor="f-urutan"
                  className="block text-sm font-semibold text-[#1F2922] mb-1"
                >
                  Nomor Urut
                </label>
                <input
                  id="f-urutan"
                  type="number"
                  value={urutan}
                  onChange={(e) => setUrutan(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="f-maps"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Tautan Google Maps (Opsional)
              </label>
              <input
                id="f-maps"
                type="url"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div>
              <label
                htmlFor="f-shopee"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Tautan Shopee (Opsional)
              </label>
              <input
                id="f-shopee"
                type="url"
                value={shopeeUrl}
                onChange={(e) => setShopeeUrl(e.target.value)}
                placeholder="https://shopee.co.id/..."
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>

            <div>
              <label
                htmlFor="f-tiktok"
                className="block text-sm font-semibold text-[#1F2922] mb-1"
              >
                Tautan TikTok Shop (Opsional)
              </label>
              <input
                id="f-tiktok"
                type="url"
                value={tiktokShopUrl}
                onChange={(e) => setTiktokShopUrl(e.target.value)}
                placeholder="https://www.tiktok.com/..."
                className="w-full h-11 px-3.5 text-sm bg-[#F7F5EE] border border-[#8C8577]/70 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E3C]"
              />
            </div>
          </div>

          {/* Bagian 6: Catatan Internal Terenkripsi AES-256-GCM & Status Tayang */}
          <div className="p-4 rounded-xl bg-[#E3EFE8]/65 border border-[#1B5E3C]/25 space-y-3">
            <div>
              <label
                htmlFor="f-catatan-internal"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#14482E] mb-1"
              >
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Catatan Internal Desa (Terenkripsi AES-256-GCM)</span>
              </label>
              <input
                id="f-catatan-internal"
                type="text"
                value={catatanInternal}
                onChange={(e) => setCatatanInternal(e.target.value)}
                placeholder="Opsional: status NIB/PIRT, catatan verifikasi perangkat desa (tidak tampil ke publik)"
                className="w-full h-11 px-3.5 text-sm bg-white border border-[#1B5E3C]/35 rounded-lg focus:outline-none focus:border-[#1B5E3C]"
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#1F2922]">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-5 w-5 accent-[#1B5E3C] rounded"
                />
                <span>Tampilkan di Katalog Publik (Tayang)</span>
              </label>

              <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#1F2922]">
                <input
                  type="checkbox"
                  checked={unggulan}
                  onChange={(e) => setUnggulan(e.target.checked)}
                  className="h-5 w-5 accent-[#1B5E3C] rounded"
                />
                <span>Tandai sebagai Produk Unggulan</span>
              </label>
            </div>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 bg-white border-t border-[#E2DDD0] flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 text-sm font-semibold text-[#1F2922] bg-[#F7F5EE] hover:bg-[#EDE9DC] rounded-lg"
          >
            Batal
          </button>
          <button
            type="submit"
            form="umkm-editor-form"
            disabled={saving || uploadingPhoto}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E3C] hover:bg-[#14482E] disabled:opacity-60 rounded-lg"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Data UMKM'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
