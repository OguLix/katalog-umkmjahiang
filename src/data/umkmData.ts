import heroLanskap from '../assets/images/hero-desa-jahiang.jpg';
import imgAnyamanBambu from '../assets/images/anyaman-bambu.jpg';
import imgComringKeripik from '../assets/images/comring-keripik.jpg';
import imgGulaArenKopi from '../assets/images/gula-aren-kopi.jpg';
import imgRotiRumahan from '../assets/images/roti-rumahan.jpg';
import imgSalePisang from '../assets/images/sale-pisang.jpg';
import {
  BASE_UMKM_SEED,
  DUSUN_LIST,
  KATEGORI_LIST,
  type KategoriId,
  type UmkmItem,
} from './umkmShared';

export * from './umkmShared';

/** Status awal sebelum data live dimuat dari API / Supabase */
export const STATUS_DATA_SEMENTARA = true;

export const VILLAGE_ASSETS = {
  heroLanskap,
  heroKuliner: imgSalePisang,
  heroKerajinan: imgAnyamanBambu,
};

const BUNDLED_PHOTOS_BY_ID: Record<string, string> = {
  'sale-pisang-cibentang': imgSalePisang,
  'anyaman-bambu-barokah': imgAnyamanBambu,
  'comring-keripik-sindangpalay': imgComringKeripik,
  'roti-kue-rumahan-berkah': imgRotiRumahan,
  'gula-aren-kopi-salawu': imgGulaArenKopi,
};

export function attachBundledPhotoFallback(item: UmkmItem): UmkmItem {
  if (item.foto && item.foto.trim().length > 0) {
    return item;
  }
  const bundled = BUNDLED_PHOTOS_BY_ID[item.id];
  return bundled ? { ...item, foto: bundled } : item;
}

export const UMKM_LIST: UmkmItem[] = BASE_UMKM_SEED.map(
  attachBundledPhotoFallback
);

export function buildStatistikDesa(totalUmkm: number) {
  return [
    {
      angka: String(totalUmkm),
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
}

export const STATISTIK_DESA = buildStatistikDesa(UMKM_LIST.length);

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

export function buildWhatsAppLink(phone: string, namaUsaha: string): string {
  const pesan = `Halo ${namaUsaha}, saya menemukan usaha Anda di E-Katalog UMKM Desa Jahiang (KKN 130 UNSIL). Saya ingin bertanya mengenai produk dan pemesanan.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(pesan)}`;
}

export function buildAdminWhatsAppLink(phone: string): string {
  const pesan =
    'Halo Tim KKN 130 Desa Jahiang, saya ingin mendaftarkan atau memperbarui data UMKM saya di E-Katalog Desa Jahiang.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(pesan)}`;
}
