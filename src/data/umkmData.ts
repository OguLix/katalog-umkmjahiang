/**
 * ============================================================================
 * DATA MASTER UMKM DESA JAHIANG (KKN TEMATIK 130 UNIVERSITAS SILIWANGI 2026)
 * ============================================================================
 * Panduan Pengisian Data Lapangan Asli:
 * 1. Ganti setiap entri di array `UMKM_LIST` dengan hasil pendataan lapangan.
 * 2. Untuk foto asli, letakkan gambar di folder `public/images/umkm/` lalu isi
 *    properti `foto` dengan path `"/images/umkm/nama-file.jpg"`.
 *    Jika `foto` dikosongkan atau gagal dimuat, antarmuka otomatis menampilkan
 *    ilustrasi cadangan bertema kategori usaha (`fallbackTema`).
 * 3. Format `whatsapp` gunakan kode negara tanpa tanda `+` atau spasi,
 *    contoh: `"6281234567890"`.
 * 4. Field `shopeeUrl` dan `tiktokShopUrl` bersifat opsional, hapus atau
 *    kosongkan jika pelaku UMKM belum memiliki toko di platform tersebut.
 */

export type KategoriId =
  | 'kuliner'
  | 'kerajinan'
  | 'hasil-bumi'
  | 'jasa';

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
  /** Path gambar produk lokal (opsional; otomatis pakai ilustrasi fallback bila kosong/error) */
  foto?: string;
  fallbackTema: FallbackTema;
  deskripsiSingkat: string;
  ceritaUsaha: string;
  namaPemilik: string;
  alamatLengkap: string;
  jamOperasional: string;
  kisaranHarga: string;
  produkUnggulan: ProdukItem[];
  /** Nomor WhatsApp format internasional tanpa +, misal 62812xxxxxxx */
  whatsapp: string;
  shopeeUrl?: string;
  tiktokShopUrl?: string;
  googleMapsUrl: string;
  tahunBerdiri?: string;
}

export interface KategoriInfo {
  id: KategoriId;
  nomor: string;
  nama: string;
  namaPendek: string;
  deskripsi: string;
  contohProduk: string;
}

export interface DusunInfo {
  nama: NamaDusun;
  slug: string;
  karakteristik: string;
  produkKhas: string;
  estimasiTotalUmkm: number;
}

export const VILLAGE_ASSETS = {
  heroLanskap: '/src/assets/images/hero_desa_jahiang_1796896684410.jpg',
  heroKuliner: '/src/assets/images/umkm_sale_pisang_1796896686710.jpg',
  heroKerajinan: '/src/assets/images/umkm_anyaman_bambu_1796896685313.jpg',
};

export const KATEGORI_LIST: KategoriInfo[] = [
  {
    id: 'kuliner',
    nomor: '01',
    nama: 'Kuliner & Olahan Pangan',
    namaPendek: 'Kuliner',
    deskripsi:
      'Camilan tradisional khas Sunda dan roti rumahan yang diolah higienis dari hasil kebun pisang dan singkong warga.',
    contohProduk: 'Sale pisang, comring, keripik singkong, roti rumahan',
  },
  {
    id: 'kerajinan',
    nomor: '02',
    nama: 'Kerajinan Anyaman Bambu',
    namaPendek: 'Kerajinan',
    deskripsi:
      'Anyaman bambu buatan tangan para perajin berpengalaman, memadukan fungsi harian dan sentuhan dekorasi modern.',
    contohProduk: 'Boboko, nyiru, besek, tas & lampu hias bambu',
  },
  {
    id: 'hasil-bumi',
    nomor: '03',
    nama: 'Pertanian & Hasil Bumi',
    namaPendek: 'Hasil Bumi',
    deskripsi:
      'Olahan panen alam perbukitan Salawu yang murni tanpa pengawet, langsung dari petani dan penyadap nira lokal.',
    contohProduk: 'Gula aren cetak, kopi lokal Salawu, beras pulen',
  },
  {
    id: 'jasa',
    nomor: '04',
    nama: 'Jasa & Usaha Rumahan',
    namaPendek: 'Jasa & Rumahan',
    deskripsi:
      'Layanan keterampilan warga yang melayani kebutuhan sandang, jahit seragam, serta pesanan warga desa maupun luar daerah.',
    contohProduk: 'Jahit pakaian, konveksi seragam, permak busana',
  },
];

export const DUSUN_LIST: DusunInfo[] = [
  {
    nama: 'Dusun Jahiang',
    slug: 'dusun-jahiang',
    karakteristik: 'Pusat pemerintahan desa dan sentra olahan pangan tradisional berbahan dasar pisang.',
    produkKhas: 'Sale Pisang Cibentang, Keripik Pisang & Camilan',
    estimasiTotalUmkm: 7,
  },
  {
    nama: 'Dusun Wanasari',
    slug: 'dusun-wanasari',
    karakteristik: 'Sentra perajin anyaman bambu turun-temurun dengan rumpun bambu tali yang melimpah.',
    produkKhas: 'Boboko, Nyiru, Tas & Dekorasi Anyaman Bambu',
    estimasiTotalUmkm: 6,
  },
  {
    nama: 'Dusun Mekarjaya',
    slug: 'dusun-mekarjaya',
    karakteristik: 'Kawasan pemukiman produktif yang berkembang di sektor kue rumahan dan jasa konveksi.',
    produkKhas: 'Roti & Kue Rumahan, Konveksi & Jahit Rumahan',
    estimasiTotalUmkm: 5,
  },
  {
    nama: 'Dusun Sindangpalay',
    slug: 'dusun-sindangpalay',
    karakteristik: 'Hamparan sawah terasering dan kebun singkong penghasil camilan gurih serta beras lokal.',
    produkKhas: 'Comring Renyah, Keripik Singkong, Beras Lokal',
    estimasiTotalUmkm: 5,
  },
  {
    nama: 'Dusun Cikareo',
    slug: 'dusun-cikareo',
    karakteristik: 'Wilayah perbukitan sejuk dengan kebun aren dan tanaman kopi rakyat berkualitas tinggi.',
    produkKhas: 'Gula Aren Asli, Kopi Bubuk Lokal Salawu',
    estimasiTotalUmkm: 4,
  },
];

export const UMKM_LIST: UmkmItem[] = [
  {
    id: 'sale-pisang-cibentang',
    namaUsaha: 'Sale Pisang Tradisional Cibentang',
    kategori: 'kuliner',
    dusun: 'Dusun Jahiang',
    unggulan: true,
    foto: '/src/assets/images/umkm_sale_pisang_1796896686710.jpg',
    fallbackTema: 'kuliner-sale',
    deskripsiSingkat:
      'Sale pisang manis alami dari pisang siam pilihan, dijemur matahari langsung dan digoreng renyah tanpa pemanis buatan.',
    ceritaUsaha:
      'Dirintis sejak 2012 oleh keluarga Ibu Euis di Kampung Cibentang, Dusun Jahiang. Pisang matang pohon diiris tipis, dijemur di atas nyiru bambu hingga mengeluarkan karamel alaminya, lalu dibalut tepung beras tipis untuk menghasilkan rasa manis legit dan aroma khas.',
    namaPemilik: 'Ibu Euis Rohayati',
    alamatLengkap: 'Kp. Cibentang RT 02 / RW 01, Dusun Jahiang, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Setiap hari, 07.30 - 17.00 WIB',
    kisaranHarga: 'Rp 15.000 - Rp 45.000',
    produkUnggulan: [
      { nama: 'Sale Pisang Basah Original (250g)', harga: 'Rp 15.000', satuan: 'per bungkus' },
      { nama: 'Sale Pisang Goreng Renyah (250g)', harga: 'Rp 18.000', satuan: 'per bungkus' },
      { nama: 'Sale Pisang Gulung Spesial (500g)', harga: 'Rp 35.000', satuan: 'per besek' },
      { nama: 'Paket Oleh-Oleh Khas Jahiang (1 kg)', harga: 'Rp 45.000', satuan: 'per paket' },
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
    foto: '/src/assets/images/umkm_anyaman_bambu_1796896685313.jpg',
    fallbackTema: 'kerajinan-bambu',
    deskripsiSingkat:
      'Perajin boboko, nyiru, aseupan, dan besek kenduri dari bambu tali pilihan yang kuat, rapi, dan ramah lingkungan.',
    ceritaUsaha:
      'Dikelola oleh Bapak Ujang Suryana bersama kelompok perajin Dusun Wanasari. Keterampilan menganyam diwariskan secara turun-temurun, menggunakan bambu tua yang telah dikeringkan alami agar hasil anyaman kokoh, awet bertahun-tahun, dan bebas jamur.',
    namaPemilik: 'Bapak Ujang Suryana',
    alamatLengkap: 'Kp. Wanasari RT 04 / RW 03, Dusun Wanasari, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Senin - Sabtu, 08.00 - 16.30 WIB',
    kisaranHarga: 'Rp 12.000 - Rp 85.000',
    produkUnggulan: [
      { nama: 'Boboko Nasi Tradisional (Ukuran Sedang)', harga: 'Rp 25.000', satuan: 'per buah' },
      { nama: 'Nyiru / Tampah Bambu Diameter 50 cm', harga: 'Rp 35.000', satuan: 'per buah' },
      { nama: 'Besek Bambu Hantaran (20x20 cm)', harga: 'Rp 12.000', satuan: 'per pasang' },
      { nama: 'Set Perlengkapan Dapur Bambu (4 pcs)', harga: 'Rp 85.000', satuan: 'per set' },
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
    foto: '/src/assets/images/umkm_comring_keripik_1796896687919.jpg',
    fallbackTema: 'kuliner-keripik',
    deskripsiSingkat:
      'Comring singkong tipis berbumbu bawang dan daun jeruk segar, plus keripik singkong gurih pedas manis buatan rumahan.',
    ceritaUsaha:
      'Memanfaatkan hasil panen singkong mentega dari kebun warga Sindangpalay, Ibu Dedeh mengolah comring dengan teknik parut tradisional sehingga teksturnya super tipis, tidak keras, dan aromanya wangi rempah alami.',
    namaPemilik: 'Ibu Dedeh Kurniasih',
    alamatLengkap: 'Kp. Sindangpalay RT 01 / RW 05, Dusun Sindangpalay, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Setiap hari, 08.00 - 18.00 WIB',
    kisaranHarga: 'Rp 10.000 - Rp 38.000',
    produkUnggulan: [
      { nama: 'Comring Original Daun Jeruk (200g)', harga: 'Rp 12.000', satuan: 'per pouch' },
      { nama: 'Comring Pedas Cikruh (200g)', harga: 'Rp 14.000', satuan: 'per pouch' },
      { nama: 'Keripik Singkong Balado Rumahan (250g)', harga: 'Rp 15.000', satuan: 'per pouch' },
      { nama: 'Kemasan Bal Kiloan (1 kg)', harga: 'Rp 38.000', satuan: 'per bal' },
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
    foto: '/src/assets/images/umkm_roti_rumahan_1796896688024.jpg',
    fallbackTema: 'kuliner-roti',
    deskripsiSingkat:
      'Roti manis lembut, bolu panggang klasik, dan aneka kue basah segar yang dipanggang setiap pagi untuk keluarga dan hajatan.',
    ceritaUsaha:
      'Berawal dari pesanan tetangga untuk pengajian dan syukuran, Dapur Berkah milik Teh Neng Rina kini rutin memproduksi roti manis isi cokelat, kelapa, dan keju tanpa bahan pengawet serta menerima paket snack box acara desa.',
    namaPemilik: 'Ibu Rina Marlina',
    alamatLengkap: 'Kp. Mekarjaya RT 03 / RW 04, Dusun Mekarjaya, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Setiap hari, 06.00 - 17.00 WIB',
    kisaranHarga: 'Rp 5.000 - Rp 65.000',
    produkUnggulan: [
      { nama: 'Roti Manis Isi Kelapa / Cokelat', harga: 'Rp 5.000', satuan: 'per buah' },
      { nama: 'Roti Sobek Susu Lembut (Isi 8)', harga: 'Rp 28.000', satuan: 'per loyang' },
      { nama: 'Bolu Panggang Jadul (Loyang 22 cm)', harga: 'Rp 55.000', satuan: 'per loyang' },
      { nama: 'Paket Snack Box Acara (Isi 4 kue + air)', harga: 'Rp 15.000', satuan: 'per kotak' },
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
    foto: '/src/assets/images/umkm_gula_aren_kopi_1796896692912.jpg',
    fallbackTema: 'hasil-bumi-kopi',
    deskripsiSingkat:
      'Gula aren murni 100% nira kawung tanpa campuran gula pasir, serta kopi sangrai bubuk hasil kebun lereng Cikareo.',
    ceritaUsaha:
      'Setiap pagi Mang Tatang menyadap nira aren segar di kebun perbukitan Dusun Cikareo dan memasaknya dengan tungku kayu bakar hingga menjadi gula aren cetak beraroma karamel legit. Selain itu tersedia pula kopi robusta-arabika lokal sangrai rumahan.',
    namaPemilik: 'Bapak Tatang Hidayat',
    alamatLengkap: 'Kp. Cikareo RT 02 / RW 06, Dusun Cikareo, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Setiap hari, 07.00 - 17.00 WIB',
    kisaranHarga: 'Rp 22.000 - Rp 65.000',
    produkUnggulan: [
      { nama: 'Gula Aren Cetak Asli Gandu (1 kg)', harga: 'Rp 36.000', satuan: 'per ikat' },
      { nama: 'Gula Semut Aren Organik (250g)', harga: 'Rp 22.000', satuan: 'per pouch' },
      { nama: 'Kopi Bubuk Lokal Salawu Medium Roast (200g)', harga: 'Rp 32.000', satuan: 'per bungkus' },
      { nama: 'Paket Bundling Kopi & Gula Aren', harga: 'Rp 65.000', satuan: 'per paket' },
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
    deskripsiSingkat:
      'Keripik pisang nangka tipis renyah varian original gurih, manis madu, dan cokelat lumer cocok untuk oleh-oleh Tasikmalaya.',
    ceritaUsaha:
      'Dapur camilan Bu Haji Aisyah telah dikenal warga Salawu sebagai penyedia keripik pisang dan ranginang ketan yang renyah dan tahan lama. Menggunakan minyak goreng bersih dan bahan baku pisang segar dari petani sekitar.',
    namaPemilik: 'Ibu Hj. Aisyah',
    alamatLengkap: 'Kp. Jahiang Tengah RT 05 / RW 02, Dusun Jahiang, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Setiap hari, 08.00 - 17.30 WIB',
    kisaranHarga: 'Rp 14.000 - Rp 42.000',
    produkUnggulan: [
      { nama: 'Keripik Pisang Original Gurih (250g)', harga: 'Rp 14.000', satuan: 'per bungkus' },
      { nama: 'Keripik Pisang Manis Madu (250g)', harga: 'Rp 16.000', satuan: 'per bungkus' },
      { nama: 'Keripik Pisang Cokelat Lumer (200g)', harga: 'Rp 18.000', satuan: 'per pouch' },
      { nama: 'Ranginang Ketan Mentah Siap Goreng (500g)', harga: 'Rp 24.000', satuan: 'per bungkus' },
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
    deskripsiSingkat:
      'Kreasi modern anyaman bambu berupa tas jinjing estetik, kap lampu gantung kafe, dan kotak hampers bernilai jual tinggi.',
    ceritaUsaha:
      'Inovasi generasi muda perajin Dusun Wanasari yang mengangkat anyaman bambu tradisional menjadi produk gaya hidup modern. Setiap produk melalui proses pengamplasan halus dan pelapisan natural agar tampil rapi dan tahan lama.',
    namaPemilik: 'Kang Asep Saepudin',
    alamatLengkap: 'Kp. Wanasari Girang RT 02 / RW 03, Dusun Wanasari, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Senin - Sabtu, 08.30 - 17.00 WIB',
    kisaranHarga: 'Rp 35.000 - Rp 175.000',
    produkUnggulan: [
      { nama: 'Tas Jinjing Anyaman Bambu Natural', harga: 'Rp 65.000', satuan: 'per buah' },
      { nama: 'Kotak Hampers Anyaman + Pita', harga: 'Rp 35.000', satuan: 'per buah' },
      { nama: 'Kap Lampu Gantung Bambu Estetik', harga: 'Rp 120.000', satuan: 'per buah' },
      { nama: 'Keranjang Laundry Bambu Bertutup', harga: 'Rp 175.000', satuan: 'per buah' },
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
    deskripsiSingkat:
      'Melayani jahit busana harian, kebaya, seragam pengajian/sekolah, hingga produksi konveksi skala kecil dengan jahitan rapi.',
    ceritaUsaha:
      'Dikelola oleh Ibu Imas Masitoh bersama tiga penjahit lokal Dusun Mekarjaya. Mengutamakan ketepatan ukuran, kerapian obras, serta ketepatan waktu pengerjaan untuk kebutuhan keluarga maupun instansi di Kecamatan Salawu.',
    namaPemilik: 'Ibu Imas Masitoh',
    alamatLengkap: 'Kp. Mekarjaya RT 01 / RW 04, Dusun Mekarjaya, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Senin - Sabtu, 08.00 - 17.00 WIB',
    kisaranHarga: 'Rp 25.000 - Rp 150.000',
    produkUnggulan: [
      { nama: 'Jasa Permak & Penyesuaian Ukuran', harga: 'Rp 25.000', satuan: 'mulai dari' },
      { nama: 'Jahit Kemeja / Batik Pria & Wanita', harga: 'Rp 75.000', satuan: 'per potong' },
      { nama: 'Jahit Gamis / Seragam Pengajian', harga: 'Rp 95.000', satuan: 'per potong' },
      { nama: 'Paket Konveksi Seragam (Min. 12 pcs)', harga: 'Rp 150.000', satuan: 'termasuk kain' },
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
    deskripsiSingkat:
      'Beras putih pulen dan beras merah alami hasil panen sawah irigasi mata air pegunungan Salawu, segar baru giling.',
    ceritaUsaha:
      'Menghimpun hasil panen petani Dusun Sindangpalay agar dipasarkan langsung kepada konsumen tanpa perantara panjang. Digiling sesuai pesanan sehingga aroma beras tetap wangi, bersih, dan tanpa pemutih.',
    namaPemilik: 'Bapak H. Dedi Kusnadi',
    alamatLengkap: 'Kp. Sindangpalay RT 03 / RW 05, Dusun Sindangpalay, Desa Jahiang, Kec. Salawu, Kab. Tasikmalaya',
    jamOperasional: 'Setiap hari, 07.00 - 16.00 WIB',
    kisaranHarga: 'Rp 28.000 - Rp 155.000',
    produkUnggulan: [
      { nama: 'Beras Merah Alami Kemasan Vakum (1 kg)', harga: 'Rp 28.000', satuan: 'per kg' },
      { nama: 'Beras Putih Pulen Baru Giling (5 kg)', harga: 'Rp 78.000', satuan: 'per karung' },
      { nama: 'Beras Putih Pulen Kemasan Keluarga (10 kg)', harga: 'Rp 155.000', satuan: 'per karung' },
    ],
    whatsapp: '6281223450009',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang+Salawu+Tasikmalaya',
    tahunBerdiri: '2018',
  },
];

export const STATISTIK_DESA = [
  {
    angka: '25+',
    label: 'Pelaku UMKM',
    keterangan: 'Usaha Aktif Terdata',
  },
  {
    angka: '5',
    label: 'Dusun Terjangkau',
    keterangan: 'Jahiang, Wanasari, Mekarjaya, Sindangpalay, Cikareo',
  },
  {
    angka: '4',
    label: 'Kategori Utama',
    keterangan: 'Kuliner, Kerajinan, Hasil Bumi, Jasa',
  },
  {
    angka: '100%',
    label: 'Produk Lokal',
    keterangan: 'Karya Asli Warga Desa',
  },
];

export const KONTAK_DESA = {
  namaPortal: 'Portal Informasi UMKM Desa Jahiang',
  program: 'Program Utama KKN Tematik Kelompok 130 Universitas Siliwangi 2026',
  alamat: 'Desa Jahiang, Kecamatan Salawu, Kabupaten Tasikmalaya, Jawa Barat 46471',
  instagramHandle: '@kkn130.jahiang',
  instagramUrl: 'https://www.instagram.com/kkn130.jahiang/',
  whatsappAdmin: '6281223450130',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Desa+Jahiang,+Salawu,+Tasikmalaya,+Jawa+Barat&t=&z=14&ie=UTF8&iwloc=&output=embed',
  mapsDirectUrl:
    'https://www.google.com/maps/search/?api=1&query=Desa+Jahiang,+Kecamatan+Salawu,+Kabupaten+Tasikmalaya',
};

export function getNamaKategori(id: KategoriId): string {
  const found = KATEGORI_LIST.find((k) => k.id === id);
  return found ? found.nama : id;
}

export function getNamaKategoriPendek(id: KategoriId): string {
  const found = KATEGORI_LIST.find((k) => k.id === id);
  return found ? found.namaPendek : id;
}

export function buildWhatsAppLink(phone: string, namaUsaha: string): string {
  const pesan = `Halo ${namaUsaha}, saya mendapatkan informasi usaha Anda dari Portal E-Katalog UMKM Desa Jahiang (KKN 130 UNSIL). Saya ingin bertanya mengenai produk dan cara pemesanannya.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(pesan)}`;
}
