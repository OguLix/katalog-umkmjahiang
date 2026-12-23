/**
 * Mengompres foto kamera HP/laptop secara otomatis di browser menjadi JPEG
 * ringan (~80-140 KB, lebar maks. 960px) agar hemat kuota perangkat desa
 * dan cepat dimuat oleh pengunjung katalog.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxWidth: number = 960,
  maxHeight: number = 720,
  quality: number = 0.78
): Promise<{ dataUrl: string; sizeKb: number }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih file gambar berformat JPG, PNG, atau WebP.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Ukuran foto asli terlalu besar (maksimal 15 MB).');
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      el.src = bitmapUrl;
    });

    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;

    if (targetW > maxWidth) {
      targetH = Math.round((targetH * maxWidth) / targetW);
      targetW = maxWidth;
    }
    if (targetH > maxHeight) {
      targetW = Math.round((targetW * maxHeight) / targetH);
      targetH = maxHeight;
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, targetW);
    canvas.height = Math.max(1, targetH);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan gambar Canvas.');
    }

    // Latar terang bila gambar sumber adalah PNG transparan
    ctx.fillStyle = '#F7F5EE';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const approxBytes = Math.round(((dataUrl.length - 23) * 3) / 4);
    return {
      dataUrl,
      sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
