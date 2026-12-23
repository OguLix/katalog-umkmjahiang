/**
 * Tipe, konstanta, dan data awal murni (tanpa import file gambar bundler)
 * agar dapat dipakai bersama oleh Frontend (Vite), Vercel Functions (Node.js),
 * dan Cloudflare Pages Functions (Workers).
 */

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
  foto?: string;
  fallbackTema: FallbackTema;
  deskripsiSingkat: string;
  ceritaUsaha: string;
  namaPemilik: string;
  alamatLengkap: string;
  jamOperasional: string;
  kisaranHarga: string;
  produkUnggulan: ProdukItem[];
  whatsapp: string;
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

export const KATEGORI_IDS: readonly KategoriId[] = [
  'kuliner',
  'kerajinan',
  'hasil-bumi',
  'jasa',
];

export const NAMA_DUSUN_LIST: readonly NamaDusun[] = [
  'Dusun Jahiang',
  'Dusun Wanasari',
  'Dusun Mekarjaya',
  'Dusun Sindangpalay',
  'Dusun Cikareo',
];

export const FALLBACK_TEMA_LIST: readonly FallbackTema[] = [
  'kuliner-sale',
  'kuliner-keripik',
  'kuliner-roti',
  'kerajinan-bambu',
  'kerajinan-tas',
  'hasil-bumi-kopi',
  'hasil-bumi-padi',
  'jasa-konveksi',
];

export const DEFAULT_FALLBACK_BY_KATEGORI: Record<KategoriId, FallbackTema> = {
  kuliner: 'kuliner-keripik',
  kerajinan: 'kerajinan-bambu',
  'hasil-bumi': 'hasil-bumi-padi',
  jasa: 'jasa-konveksi',
};

export const KATEGORI_LIST: KategoriInfo[] = [
  {
    id: 'kuliner',
    nama: 'Kuliner & Olahan Pangan',
    namaPendek: 'Kuliner',
    contohProduk: 'Sale pisang, comring, keripik, roti',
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
    karakteristik: 'Pusat desa dan sentra olahan pisang tradisional.',
    produkKhas: 'Sale pisang & keripik pisang',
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
    karakteristik: 'Area produktif untuk kue rumahan dan jasa jahit.',
    produkKhas: 'Roti rumahan & konveksi seragam',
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
    karakteristik: 'Perbukitan sejuk penghasil nira aren dan kopi rakyat.',
    produkKhas: 'Gula aren cetak & kopi Salawu',
  },
];

export const BASE_UMKM_SEED: UmkmItem[] = [
  {
    id: 'sale-pisang-cibentang',
    namaUsaha: 'Sale Pisang Tradisional Cibentang',
    kategori: 'kuliner',
    dusun: 'Dusun Jahiang',
    unggulan: true,
    foto: '',
    fallbackTema: 'kuliner-sale',
    deskripsiSingkat: 'Sale pisang siam dijemur alami, renyah tanpa pemanis buatan.',
    ceritaUsaha:
      'Dirintis sejak 2012 oleh keluarga Ibu Euis di Kampung Cibentang. Pisang matang pohon diiris tipis, dijemur di atas nyiru bambu, lalu digoreng tipis agar manis legit alami.',
    namaPemilik: 'Ibu Euis Rohayati',
    alamatLengkap: 'Kp. Cibentang RT 02/RW 01, Dusun Jahiang, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Setiap hari, 07.30 - 17.00 WIB',
    kisaranHarga: 'Rp 15.000 - Rp 45.000',
    produkUnggulan: [
      { nama: 'Sale Pisang Basah Original (250g)', harga: 'Rp 15.000', satuan: 'bungkus' },
      { nama: 'Sale Pisang Goreng Renyah (250g)', harga: 'Rp 18.000', satuan: 'bungkus' },
      { nama: 'Sale Pisang Gulung Spesial (500g)', harga: 'Rp 35.000', satuan: 'besek' },
      { nama: 'Paket Oleh-Oleh Khas Jahiang (1 kg)', harga: 'Rp 45.000', satuan: 'paket' },
    ],
    whatsapp: '6281223450001',
    shopeeUrl: 'https://shopee.co.id',
    tiktokShopUrl: 'https://www.tiktok.com',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2012',
  },
  {
    id: 'anyaman-bambu-barokah',
    namaUsaha: 'Anyaman Bambu Barokah',
    kategori: 'kerajinan',
    dusun: 'Dusun Wanasari',
    unggulan: true,
    foto: '',
    fallbackTema: 'kerajinan-bambu',
    deskripsiSingkat: 'Boboko, nyiru, dan besek kenduri dari bambu tali pilihan.',
    ceritaUsaha:
      'Dikelola Bapak Ujang Suryana bersama kelompok perajin Dusun Wanasari. Menggunakan bambu tua kering alami sehingga hasil anyaman kuat, rapi, dan tahan jamur.',
    namaPemilik: 'Bapak Ujang Suryana',
    alamatLengkap: 'Kp. Wanasari RT 04/RW 03, Dusun Wanasari, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Senin - Sabtu, 08.00 - 16.30 WIB',
    kisaranHarga: 'Rp 12.000 - Rp 85.000',
    produkUnggulan: [
      { nama: 'Boboko Nasi Sedang', harga: 'Rp 25.000', satuan: 'buah' },
      { nama: 'Nyiru / Tampah Bambu 50 cm', harga: 'Rp 35.000', satuan: 'buah' },
      { nama: 'Besek Hantaran (20x20 cm)', harga: 'Rp 12.000', satuan: 'pasang' },
      { nama: 'Set Dapur Bambu (4 pcs)', harga: 'Rp 85.000', satuan: 'set' },
    ],
    whatsapp: '6281223450002',
    shopeeUrl: 'https://shopee.co.id',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2008',
  },
  {
    id: 'comring-keripik-sindangpalay',
    namaUsaha: 'Comring & Keripik Singkong Renyah',
    kategori: 'kuliner',
    dusun: 'Dusun Sindangpalay',
    unggulan: true,
    foto: '',
    fallbackTema: 'kuliner-keripik',
    deskripsiSingkat: 'Comring tipis wangi daun jeruk dan keripik singkong gurih.',
    ceritaUsaha:
      'Mengolah singkong mentega panen kebun Sindangpalay dengan parutan tradisional agar tekstur renyah, ringan, dan berbumbu rempah alami.',
    namaPemilik: 'Ibu Dedeh Kurniasih',
    alamatLengkap: 'Kp. Sindangpalay RT 01/RW 05, Dusun Sindangpalay, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Setiap hari, 08.00 - 18.00 WIB',
    kisaranHarga: 'Rp 10.000 - Rp 38.000',
    produkUnggulan: [
      { nama: 'Comring Original Daun Jeruk (200g)', harga: 'Rp 12.000', satuan: 'pouch' },
      { nama: 'Comring Pedas Cikruh (200g)', harga: 'Rp 14.000', satuan: 'pouch' },
      { nama: 'Keripik Singkong Balado (250g)', harga: 'Rp 15.000', satuan: 'pouch' },
      { nama: 'Kemasan Bal Kiloan (1 kg)', harga: 'Rp 38.000', satuan: 'bal' },
    ],
    whatsapp: '6281223450003',
    shopeeUrl: 'https://shopee.co.id',
    tiktokShopUrl: 'https://www.tiktok.com',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2016',
  },
  {
    id: 'roti-kue-rumahan-berkah',
    namaUsaha: 'Roti & Kue Rumahan Berkah',
    kategori: 'kuliner',
    dusun: 'Dusun Mekarjaya',
    unggulan: false,
    foto: '',
    fallbackTema: 'kuliner-roti',
    deskripsiSingkat: 'Roti manis, bolu jadul, dan snack box segar tanpa pengawet.',
    ceritaUsaha:
      'Dapur Berkah milik Ibu Rina memanggang roti isi cokelat, kelapa, dan keju setiap pagi. Melayani pesanan pengajian, syukuran, dan snack box acara desa.',
    namaPemilik: 'Ibu Rina Marlina',
    alamatLengkap: 'Kp. Mekarjaya RT 03/RW 04, Dusun Mekarjaya, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Setiap hari, 06.00 - 17.00 WIB',
    kisaranHarga: 'Rp 5.000 - Rp 65.000',
    produkUnggulan: [
      { nama: 'Roti Manis Isi Kelapa / Cokelat', harga: 'Rp 5.000', satuan: 'buah' },
      { nama: 'Roti Sobek Susu (Isi 8)', harga: 'Rp 28.000', satuan: 'loyang' },
      { nama: 'Bolu Panggang Jadul (22 cm)', harga: 'Rp 55.000', satuan: 'loyang' },
      { nama: 'Snack Box Acara (4 kue + air)', harga: 'Rp 15.000', satuan: 'kotak' },
    ],
    whatsapp: '6281223450004',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2019',
  },
  {
    id: 'gula-aren-kopi-salawu',
    namaUsaha: 'Gula Aren & Kopi Lokal Salawu',
    kategori: 'hasil-bumi',
    dusun: 'Dusun Cikareo',
    unggulan: true,
    foto: '',
    fallbackTema: 'hasil-bumi-kopi',
    deskripsiSingkat: 'Gula aren murni nira kawung dan kopi bubuk lereng Cikareo.',
    ceritaUsaha:
      'Bapak Tatang menyadap nira aren segar setiap pagi di perbukitan Cikareo dan memasaknya dengan kayu bakar. Tersedia juga kopi sangrai rumahan hasil kebun warga.',
    namaPemilik: 'Bapak Tatang Hidayat',
    alamatLengkap: 'Kp. Cikareo RT 02/RW 06, Dusun Cikareo, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Setiap hari, 07.00 - 17.00 WIB',
    kisaranHarga: 'Rp 22.000 - Rp 65.000',
    produkUnggulan: [
      { nama: 'Gula Aren Cetak Gandu (1 kg)', harga: 'Rp 36.000', satuan: 'ikat' },
      { nama: 'Gula Semut Aren Organik (250g)', harga: 'Rp 22.000', satuan: 'pouch' },
      { nama: 'Kopi Bubuk Lokal Medium Roast (200g)', harga: 'Rp 32.000', satuan: 'bungkus' },
      { nama: 'Paket Bundling Kopi & Aren', harga: 'Rp 65.000', satuan: 'paket' },
    ],
    whatsapp: '6281223450005',
    shopeeUrl: 'https://shopee.co.id',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2014',
  },
  {
    id: 'keripik-pisang-bu-haji',
    namaUsaha: 'Keripik Pisang & Camilan Bu Haji',
    kategori: 'kuliner',
    dusun: 'Dusun Jahiang',
    unggulan: false,
    foto: '',
    fallbackTema: 'kuliner-keripik',
    deskripsiSingkat: 'Keripik pisang nangka varian gurih, madu, dan cokelat.',
    ceritaUsaha:
      'Dapur camilan Ibu Hj. Aisyah menyediakan keripik pisang dan ranginang ketan dari pisang segar petani sekitar dengan minyak bersih dan kemasan rapi.',
    namaPemilik: 'Ibu Hj. Aisyah',
    alamatLengkap: 'Kp. Jahiang Tengah RT 05/RW 02, Dusun Jahiang, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Setiap hari, 08.00 - 17.30 WIB',
    kisaranHarga: 'Rp 14.000 - Rp 42.000',
    produkUnggulan: [
      { nama: 'Keripik Pisang Original (250g)', harga: 'Rp 14.000', satuan: 'bungkus' },
      { nama: 'Keripik Pisang Madu (250g)', harga: 'Rp 16.000', satuan: 'bungkus' },
      { nama: 'Keripik Pisang Cokelat (200g)', harga: 'Rp 18.000', satuan: 'pouch' },
      { nama: 'Ranginang Ketan Mentah (500g)', harga: 'Rp 24.000', satuan: 'bungkus' },
    ],
    whatsapp: '6281223450006',
    tiktokShopUrl: 'https://www.tiktok.com',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2015',
  },
  {
    id: 'tas-dekorasi-anyaman-kreatif',
    namaUsaha: 'Tas & Dekorasi Anyaman Bambu Kreatif',
    kategori: 'kerajinan',
    dusun: 'Dusun Wanasari',
    unggulan: false,
    foto: '',
    fallbackTema: 'kerajinan-tas',
    deskripsiSingkat: 'Tas jinjing, kotak hampers, dan kap lampu anyaman bambu.',
    ceritaUsaha:
      'Kreasi perajin muda Dusun Wanasari yang mengolah anyaman bambu dengan finishing halus dan pelapisan natural untuk produk gaya hidup modern.',
    namaPemilik: 'Kang Asep Saepudin',
    alamatLengkap: 'Kp. Wanasari Girang RT 02/RW 03, Dusun Wanasari, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Senin - Sabtu, 08.30 - 17.00 WIB',
    kisaranHarga: 'Rp 35.000 - Rp 175.000',
    produkUnggulan: [
      { nama: 'Tas Jinjing Anyaman Natural', harga: 'Rp 65.000', satuan: 'buah' },
      { nama: 'Kotak Hampers Anyaman + Pita', harga: 'Rp 35.000', satuan: 'buah' },
      { nama: 'Kap Lampu Gantung Bambu', harga: 'Rp 120.000', satuan: 'buah' },
      { nama: 'Keranjang Laundry Bertutup', harga: 'Rp 175.000', satuan: 'buah' },
    ],
    whatsapp: '6281223450007',
    shopeeUrl: 'https://shopee.co.id',
    tiktokShopUrl: 'https://www.tiktok.com',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2021',
  },
  {
    id: 'konveksi-jahit-rumahan-jahiang',
    namaUsaha: 'Konveksi & Jahit Rumahan Jahiang',
    kategori: 'jasa',
    dusun: 'Dusun Mekarjaya',
    unggulan: false,
    foto: '',
    fallbackTema: 'jasa-konveksi',
    deskripsiSingkat: 'Jasa permak, jahit kebaya, gamis, dan seragam skala kecil.',
    ceritaUsaha:
      'Dikelola Ibu Imas bersama tiga penjahit lokal Dusun Mekarjaya, melayani kebutuhan jahit keluarga maupun seragam instansi di Kecamatan Salawu.',
    namaPemilik: 'Ibu Imas Masitoh',
    alamatLengkap: 'Kp. Mekarjaya RT 01/RW 04, Dusun Mekarjaya, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Senin - Sabtu, 08.00 - 17.00 WIB',
    kisaranHarga: 'Rp 25.000 - Rp 150.000',
    produkUnggulan: [
      { nama: 'Permak & Penyesuaian Ukuran', harga: 'Rp 25.000', satuan: 'mulai dari' },
      { nama: 'Jahit Kemeja / Batik', harga: 'Rp 75.000', satuan: 'potong' },
      { nama: 'Jahit Gamis / Seragam Pengajian', harga: 'Rp 95.000', satuan: 'potong' },
      { nama: 'Konveksi Seragam (Min. 12 pcs)', harga: 'Rp 150.000', satuan: 'termasuk kain' },
    ],
    whatsapp: '6281223450008',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2017',
  },
  {
    id: 'beras-pulen-sindangpalay',
    namaUsaha: 'Kelompok Tani Beras Pulen Sindangpalay',
    kategori: 'hasil-bumi',
    dusun: 'Dusun Sindangpalay',
    unggulan: false,
    foto: '',
    fallbackTema: 'hasil-bumi-padi',
    deskripsiSingkat: 'Beras putih pulen dan beras merah alami, giling sesuai pesan.',
    ceritaUsaha:
      'Menghimpun panen petani Dusun Sindangpalay untuk dijual langsung ke pembeli tanpa perantara panjang. Digiling sesuai pesanan agar tetap segar dan wangi.',
    namaPemilik: 'Bapak H. Dedi Kusnadi',
    alamatLengkap: 'Kp. Sindangpalay RT 03/RW 05, Dusun Sindangpalay, Kec. Salawu, Tasikmalaya',
    jamOperasional: 'Setiap hari, 07.00 - 16.00 WIB',
    kisaranHarga: 'Rp 28.000 - Rp 155.000',
    produkUnggulan: [
      { nama: 'Beras Merah Vakum (1 kg)', harga: 'Rp 28.000', satuan: 'kg' },
      { nama: 'Beras Putih Pulen (5 kg)', harga: 'Rp 78.000', satuan: 'karung' },
      { nama: 'Beras Putih Pulen (10 kg)', harga: 'Rp 155.000', satuan: 'karung' },
    ],
    whatsapp: '6281223450009',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2018',
  },
];

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function slugifyUmkmId(namaUsaha: string): string {
  const base = namaUsaha
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 56);
  return base || `umkm-${Date.now()}`;
}
