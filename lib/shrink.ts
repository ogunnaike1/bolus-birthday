const LONGEST = 2000, READS = /^image\/(jpeg|png|webp|hei[cf])$/;

/* Makes a JPEG no more than 2000px on its longest side. Drawing it again also drops
   the hidden data phones write into photos, such as where they were taken.
   Throws if this browser can't open the file. */
export async function shrink(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  if (file.type && !READS.test(file.type)) throw new Error(`can't read ${file.type}`);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, LONGEST / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/jpeg', .85));
    return { blob, width: c.width, height: c.height };
  } finally { URL.revokeObjectURL(url); }
}
