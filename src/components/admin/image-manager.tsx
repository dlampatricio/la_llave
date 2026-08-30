'use client';

import { deleteImageAction, uploadImageAction } from '@/app/admin/actions';
import { IconButton } from '@/components/ui/icon-button';
import { optimizeImage, toMiniUrl } from '@/lib/image-resize';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type ImageManagerProps = {
  images: string[];
  onChange: (images: string[]) => void;
  max?: number;
  label: string;
};

type PendingUpload = {
  id: string;
  previewUrl: string;
};

async function uploadBlob(blob: Blob, name: string): Promise<string> {
  const form = new FormData();
  form.append('file', new File([blob], name, { type: 'image/webp' }));
  const result = await uploadImageAction(form);
  if (result.error || !result.url) {
    throw new Error(result.error ?? 'No se pudo subir la imagen');
  }
  return result.url;
}

export function ImageManager({ images, onChange, max = 4, label }: ImageManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingUpload[]>([]);

  useEffect(() => {
    return () => {
      pending.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function cancelPreviews() {
    pending.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPending([]);
  }

  async function handleFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (list.length === 0) return;

    const maxPending = max - images.length;
    const filesToUpload = list.slice(0, Math.min(list.length, maxPending));
    if (filesToUpload.length === 0) return;

    setError(null);

    const uploads = filesToUpload.map((file) => ({
      file,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    }));

    setPending((prev) => [
      ...prev,
      ...uploads.map((u) => ({
        id: u.id,
        previewUrl: URL.createObjectURL(u.file),
      })),
    ]);
    setUploading(true);

    try {
      const newUrls: string[] = [];
      for (const { file, id } of uploads) {
        const optimized = await optimizeImage(file);
        const [originalUrl, miniUrl] = await Promise.all([
          uploadBlob(optimized.original.blob, optimized.original.name),
          uploadBlob(optimized.mini.blob, optimized.mini.name),
        ]);
        void miniUrl;
        newUrls.push(originalUrl);
        setPending((prev) => {
          const target = prev.find((p) => p.id === id);
          if (target) URL.revokeObjectURL(target.previewUrl);
          return prev.filter((p) => p.id !== id);
        });
      }
      onChange([...images, ...newUrls].slice(0, max));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo subir la imagen');
      cancelPreviews();
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function removeImage(url: string) {
    await deleteImageAction(url).catch(() => {});
    onChange(images.filter((img) => img !== url));
  }

  return (
    <div className="border p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-widest">{label}</p>
        <p className="text-xs text-muted-foreground">
          {images.length + pending.length}/{max}
        </p>
      </div>

      <p className="mb-3 text-xs text-muted-foreground">Sube hasta {max} fotos desde tu equipo.</p>

      {error && <p className="mb-3 text-xs font-medium text-destructive">{error}</p>}

      {images.length + pending.length < max && (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            id={`upload-${label.replace(/\s+/g, '-').toLowerCase()}`}
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
            disabled={uploading}
          />
          <label
            htmlFor={`upload-${label.replace(/\s+/g, '-').toLowerCase()}`}
            className="flex cursor-pointer items-center justify-center gap-2 border-2 border-dashed bg-muted px-4 py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Subiendo…
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" /> Agregar fotos
              </>
            )}
          </label>
        </div>
      )}

      {(images.length > 0 || pending.length > 0) && (
        <ul className="mt-4 space-y-2.5">
          {pending.map((p) => (
            <li key={p.id} className="flex items-center gap-2.5">
              <span className="relative h-12 w-12 shrink-0 border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.previewUrl} alt="Vista previa" className="h-full w-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center bg-background/60">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </span>
              </span>
              <span className="text-xs font-medium text-muted-foreground">Subiendo…</span>
              <IconButton
                variant="destructive"
                aria-label="Cancelar subida"
                onClick={() => {
                  setPending((prev) => {
                    const target = prev.find((x) => x.id === p.id);
                    if (target) URL.revokeObjectURL(target.previewUrl);
                    return prev.filter((x) => x.id !== p.id);
                  });
                }}
                disabled={uploading}
              >
                <X className="h-3.5 w-3.5" />
              </IconButton>
            </li>
          ))}

          {images.map((img, idx) => (
            <li key={`${img}-${idx}`} className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={toMiniUrl(img)}
                alt={`Foto ${idx + 1}`}
                className="h-12 w-12 shrink-0 border object-cover"
              />
              <IconButton
                variant="destructive"
                onClick={() => removeImage(img)}
                aria-label={`Quitar foto ${idx + 1}`}
                disabled={uploading}
              >
                <X className="h-3.5 w-3.5" />
              </IconButton>
            </li>
          ))}
        </ul>
      )}

      {max - images.length - pending.length <= 0 && images.length > 0 && pending.length === 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          Llegaste al máximo de {max} fotos en este producto.
        </p>
      )}
    </div>
  );
}
