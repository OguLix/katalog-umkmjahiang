/**
 * ============================================================================
 * DATA MASTER UMKM DESA JAHIANG (KKN TEMATIK 130 UNIVERSITAS SILIWANGI 2026)
 * ============================================================================
 * Panduan Pengisian Data Lapangan Asli:
 * 1. Tambahkan / perbarui entri di array `UMKM_LIST` dengan hasil pendataan.
 * 2. Untuk foto baru hasil lapangan, ada 2 cara:
 *    - Import dari `src/assets/images/` (direkomendasikan agar teroptimasi & aman
 *      saat deploy di subpath), seperti contoh impor di bawah ini.
 *    - Atau letakkan di `public/images/umkm/` lalu gunakan
 *      `${import.meta.env.BASE_URL}images/umkm/nama-file.jpg`.
 *    Jika `foto` dikosongkan atau gagal dimuat, antarmuka otomatis menampilkan
 *    ilustrasi cadangan bertema kategori usaha (`fallbackTema`).
 * 3. Format `whatsapp` gunakan kode negara tanpa tanda `+` atau spasi,
 *    contoh: `"6281234567890"`.
 * 4. Field `whatsappChannelUrl`, `tiktokName`, `tiktokShopUrl`, `shopeeUrl`,
 *    `jamOperasional`, dan `galeri` bersifat opsional.
 */

import heroLanskap from '../assets/images/hero-desa-jahiang.jpg';
import imgAnyamanBambu from '../assets/images/anyaman-bambu.jpg';
import imgSalePisang from '../assets/images/sale-pisang.jpg';
import imgSyahanaCake from '../assets/images/umkm_syahana_birthday_cake_1798252446760.jpg';
import imgAdangUlen from '../assets/images/adang-ulen.jpg';
import imgAmihSajodo from '../assets/images/amih-sajodo.jpg';

export type KategoriId = 'kuliner' | 'kerajinan' | 'hasil-bumi' | 'jasa';

export type NamaDusun =
  | 'Dusun Jahiang'
  | 'Dusun Wanasari'
  | 'Dusun Mekarjaya'
  | 'Dusun Sindangpalay'
  | 'Dusun Cikareo';

export type FallbackTema =
  | 'kuliner-sale'
  | 'kuliner-keripik'
  | 'kuliner-roti'
  | 'kerajinan-bambu'
  | 'kerajinan-tas'
  | 'hasil-bumi-kopi'
  | 'hasil-bumi-padi'
  | 'jasa-konveksi';

export interface ProdukItem {
  nama: string;
  harga: string;
  satuan?: string;
}

export interface UmkmItem {
  id: string;
  namaUsaha: string;
  kategori: KategoriId;
  dusun: NamaDusun;
  unggulan?: boolean;
  /** Hasil import gambar lokal atau path public (opsional; fallback SVG otomatis jika kosong/error) */
  foto?: string;
  /** Gunakan 'contain' untuk logo/emblem kotak agar teksnya tidak terpotong; default 'cover' untuk foto produk */
  fotoFit?: 'cover' | 'contain';
  /** Foto tambahan untuk galeri di modal detail (opsional, mis. 2-4 foto produk/tempat usaha) */
  galeri?: string[];
  fallbackTema: FallbackTema;
  /** 1 kalimat pendek untuk tampilan kartu katalog (maks. ~90 karakter agar mudah dipindai) */
  deskripsiSingkat: string;
  ceritaUsaha: string;
  namaPemilik: string;
  alamatLengkap: string;
  jamOperasional: string;
  kisaranHarga: string;
  produkUnggulan: ProdukItem[];
  /** Nomor WhatsApp format internasional tanpa +, misal 62812xxxxxxx */
  whatsapp: string;
  /** Tautan Saluran WhatsApp / Channel WA (opsional) */
  whatsappChannelUrl?: string;
  /** Nama akun TikTok (opsional, ditampilkan jika belum ada tautan TikTok Shop) */
  tiktokName?: string;
  shopeeUrl?: string;
  tiktokShopUrl?: string;
  googleMapsUrl: string;
  tahunBerdiri?: string;
}

export interface KategoriInfo {
  id: KategoriId;
  nama: string;
  namaPendek: string;
  contohProduk: string;
}

export interface DusunInfo {
  nama: NamaDusun;
  slug: string;
  karakteristik: string;
  produkKhas: string;
}

/** Ubah ke `true` hanya jika sedang menampilkan data contoh sementara */
export const STATUS_DATA_SEMENTARA = false;

export const VILLAGE_ASSETS = {
  heroLanskap,
  heroKuliner: imgSalePisang,
  heroKerajinan: imgAnyamanBambu,
};

export const KATEGORI_LIST: KategoriInfo[] = [
  {
    id: 'kuliner',
    nama: 'Kuliner & Olahan Pangan',
    namaPendek: 'Kuliner',
    contohProduk: 'Kue ulang tahun, ulen bakar, keripik pisang & cemilan lokal',
  },
  {
    id: 'kerajinan',
    nama: 'Anyaman Bambu',
    namaPendek: 'Kerajinan',
    contohProduk: 'Boboko, nyiru, besek, tas bambu',
  },
  {
    id: 'hasil-bumi',
    nama: 'Hasil Bumi',
    namaPendek: 'Hasil Bumi',
    contohProduk: 'Gula aren, kopi Salawu, beras pulen',
  },
  {
    id: 'jasa',
    nama: 'Jasa & Usaha Rumahan',
    namaPendek: 'Jasa',
    contohProduk: 'Jahit pakaian, seragam, permak',
  },
];

export const DUSUN_LIST: DusunInfo[] = [
  {
    nama: 'Dusun Jahiang',
    slug: 'dusun-jahiang',
    karakteristik: 'Pusat desa dan sentra olahan pangan warga (termasuk Kp. Cibentang).',
    produkKhas: 'Ulen bakar & jajanan tradisional',
  },
  {
    nama: 'Dusun Wanasari',
    slug: 'dusun-wanasari',
    karakteristik: 'Sentra perajin anyaman bambu tali turun-temurun.',
    produkKhas: 'Boboko, nyiru, tas & dekorasi bambu',
  },
  {
    nama: 'Dusun Mekarjaya',
    slug: 'dusun-mekarjaya',
    karakteristik: 'Area produktif untuk usaha rumahan dan kuliner warga.',
    produkKhas: 'Amih Sajodo (keripik pisang & cemilan lokal)',
  },
  {
    nama: 'Dusun Sindangpalay',
    slug: 'dusun-sindangpalay',
    karakteristik: 'Sawah terasering dan kebun singkong warga.',
    produkKhas: 'Comring, keripik singkong & beras',
  },
  {
    nama: 'Dusun Cikareo',
    slug: 'dusun-cikareo',
    karakteristik: 'Perbukitan sejuk dan sentra usaha kue & hasil bumi warga.',
    produkKhas: 'Syahana Birthday Cake, gula aren & kopi',
  },
];

export const UMKM_LIST: UmkmItem[] = [
  {
    id: 'syahana-birthday-cake',
    namaUsaha: 'Syahana Birthday Cake',
    kategori: 'kuliner',
    dusun: 'Dusun Cikareo',
    unggulan: false,
    foto: imgSyahanaCake,
    fallbackTema: 'kuliner-roti',
    deskripsiSingkat: 'Kue ulang tahun dan pesanan kue rumahan warga Dusun Cikareo.',
    ceritaUsaha:
      'Usaha kue ulang tahun milik Ai Nurhayati di Dusun Cikareo. Informasi pilihan model, ukuran, harga, dan pemesanan dapat dilihat melalui Saluran WhatsApp atau dihubungi langsung via WhatsApp.',
    namaPemilik: 'Ai Nurhayati',
    alamatLengkap: 'Dusun Cikareo, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Sesuai pesanan (konfirmasi via WhatsApp)',
    kisaranHarga: 'Tanya via WhatsApp',
    produkUnggulan: [],
    whatsapp: '628985462073',
    whatsappChannelUrl: 'https://whatsapp.com/channel/0029VbD80IqJ3jutq8tMuP08',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Dusun+Cikareo,+Desa+Jahiang,+Salawu,+Tasikmalaya',
  },
  {
    id: 'adang-ulen-bakar',
    namaUsaha: 'Adang Ulen Bakar',
    kategori: 'kuliner',
    dusun: 'Dusun Jahiang',
    unggulan: false,
    foto: imgAdangUlen,
    fotoFit: 'contain',
    fallbackTema: 'kuliner-sale',
    deskripsiSingkat: 'Ulen bakar tradisional buatan Adang di Kampung Cibentang.',
    ceritaUsaha:
      'Usaha kuliner ulen bakar milik Adang yang berlokasi di Kampung Cibentang, Dusun Jahiang. Informasi harga dan ketersediaan dapat ditanyakan langsung melalui WhatsApp.',
    namaPemilik: 'Adang',
    alamatLengkap: 'Kp. Cibentang, Dusun Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Konfirmasi via WhatsApp',
    kisaranHarga: 'Tanya via WhatsApp',
    produkUnggulan: [],
    whatsapp: '6282119378484',
    tiktokName: 'Adang Ulen',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Kampung+Cibentang,+Desa+Jahiang,+Salawu,+Tasikmalaya',
  },
  {
    id: 'amih-sajodo',
    namaUsaha: 'Amih Sajodo',
    kategori: 'kuliner',
    dusun: 'Dusun Mekarjaya',
    unggulan: false,
    foto: imgAmihSajodo,
    fotoFit: 'contain',
    fallbackTema: 'kuliner-keripik',
    deskripsiSingkat: 'Cemilan lokal rumahan seperti keripik pisang dan aneka camilan renyah milik Nina.',
    ceritaUsaha:
      'Usaha Amih Sajodo dikelola oleh Nina di Dusun Mekarjaya, Desa Jahiang, menyediakan aneka cemilan lokal rumahan seperti keripik pisang dan camilan tradisional renyah lainnya. Untuk informasi varian produk, harga, dan pemesanan, silakan hubungi melalui WhatsApp.',
    namaPemilik: 'Nina',
    alamatLengkap: 'Dusun Mekarjaya, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Konfirmasi via WhatsApp',
    kisaranHarga: 'Tanya via WhatsApp',
    produkUnggulan: [],
    whatsapp: '628212917934',
    tiktokName: 'Amiih Sajjodo Baru',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Dusun+Mekarjaya,+Desa+Jahiang,+Salawu,+Tasikmalaya',
  },
];

/** Statistik dihitung otomatis dari data aktual agar tidak pernah tidak sinkron */
export const STATISTIK_DESA = [
  {
    angka: String(UMKM_LIST.length),
    label: 'UMKM di Katalog',
  },
  {
    angka: String(DUSUN_LIST.length),
    label: 'Dusun Terjangkau',
  },
  {
    angka: String(KATEGORI_LIST.length),
    label: 'Kategori Usaha',
  },
  {
    angka: '100%',
    label: 'Produk Warga Lokal',
  },
];

export const KONTAK_DESA = {
  namaPortal: 'UMKM Desa Jahiang',
  program: 'KKN Tematik Kelompok 130 Universitas Siliwangi 2026',
  alamat: 'Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya, Jawa Barat 46471',
  instagramHandle: '@kkn130.jahiang',
  instagramUrl: 'https://www.instagram.com/kkn130.jahiang/',
  whatsappAdmin: '6281223450130',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Desa+Jahiang,+Salawu,+Tasikmalaya,+Jawa+Barat&t=&z=14&ie=UTF8&iwloc=&output=embed',
  mapsDirectUrl:
    'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang,+Kecamatan+Salawu,+Kabupaten+Tasikmalaya',
};

export function getNamaKategori(id: KategoriId): string {
  return KATEGORI_LIST.find((k) => k.id === id)?.nama ?? id;
}

export function getNamaKategoriPendek(id: KategoriId): string {
  return KATEGORI_LIST.find((k) => k.id === id)?.namaPendek ?? id;
}

export type SortOption = 'unggulan' | 'nama-asc' | 'harga-termurah';

export function getMinPrice(kisaranHarga: string): number {
  const match = kisaranHarga.match(/\d[\d.]*/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const parsed = Number(match[0].replace(/\./g, ''));
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

/**
 * Normalisasi nomor WhatsApp: hanya mengizinkan digit 0-9 dan mengubah awalan 08 -> 628.
 */
export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Validasi URL eksternal: hanya mengizinkan URL valid berprotokol https://
 * (memblokir javascript:, data:, http:, atau URL rusak).
 */
export function getSafeHttpsUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function buildWhatsAppLink(phone: string, namaUsaha: string): string {
  const cleanPhone = normalizeWhatsAppPhone(phone);
  const pesan = `Halo ${namaUsaha}, saya menemukan usaha Anda di E-Katalog UMKM Desa Jahiang (KKN 130 UNSIL). Saya ingin bertanya mengenai produk dan pemesanan.`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(pesan)}`;
}

export function buildAdminWhatsAppLink(phone: string): string {
  const cleanPhone = normalizeWhatsAppPhone(phone);
  const pesan =
    'Halo Tim KKN 130 Desa Jahiang, saya ingin mendaftarkan atau memperbarui data UMKM saya di E-Katalog Desa Jahiang.';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(pesan)}`;
}
