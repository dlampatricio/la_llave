export type ImageVariant = {
  blob: Blob;
  name: string;
};

export type OptimizedImage = {
  original: ImageVariant;
  mini: ImageVariant;
  /** Nombre del archivo original sin extensión (sanitizado). */
  baseName: string;
};

const ORIGINAL_MAX_WIDTH = 1400;
const ORIGINAL_MAX_HEIGHT = 1400;
const MINI_WIDTH = 600;
const QUALITY = 0.8;

async function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen"));
    };
    img.src = url;
  });
}

async function drawToWebP(
  img: HTMLImageElement,
  quality: number,
  maxWidth: number,
  maxHeight: number,
): Promise<Blob> {
  const scale = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");

  ctx.drawImage(img, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("No se pudo generar la imagen"));
      },
      "image/webp",
      quality,
    );
  });
}

export function fileToBaseName(file: File): string {
  const base = file.name.replace(/\.[^.]+$/, "");
  const safe = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return safe || "imagen";
}

/**
 * Convierte la URL de un archivo en su variante "mini" (misma carpeta,
 * sufijo "--mini") que se usa en tarjetas y miniaturas para ahorrar bytes.
 * Si la URL ya es mini o no coincide con el patrón, la devuelve tal cual.
 */
export function toMiniUrl(url: string): string {
  if (!url || url.includes("--mini")) return url;
  const dot = url.lastIndexOf(".");
  if (dot === -1) return url;
  return `${url.slice(0, dot)}--mini${url.slice(dot)}`;
}

export async function optimizeImage(file: File): Promise<OptimizedImage> {
  const img = await loadImage(file);
  const baseName = `${fileToBaseName(file)}-${Date.now()}`;

  const originalBlob = await drawToWebP(
    img,
    QUALITY,
    ORIGINAL_MAX_WIDTH,
    ORIGINAL_MAX_HEIGHT,
  );
  const miniBlob = await drawToWebP(img, QUALITY, MINI_WIDTH, MINI_WIDTH);

  return {
    baseName,
    original: { blob: originalBlob, name: `${baseName}.webp` },
    mini: { blob: miniBlob, name: `${baseName}--mini.webp` },
  };
}
