"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Check, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { ImageManager } from "@/components/admin/image-manager";
import { useToast } from "@/components/toast-provider";

const categoryNameSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio (mínimo 2 caracteres)"),
});

type CategoryNameValues = z.infer<typeof categoryNameSchema>;

type Props = {
  action: (input: { name: string; imageUrl?: string }) => Promise<{ success: boolean; message: string }>;
  initial?: { name: string; imageUrl?: string };
  compact?: boolean;
};

export function CategoryForm({ action, initial, compact }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [images, setImages] = useState<string[]>(initial?.imageUrl ? [initial.imageUrl] : []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryNameValues>({
    resolver: zodResolver(categoryNameSchema),
    defaultValues: { name: initial?.name ?? "" },
  });

  async function onSubmit(values: CategoryNameValues) {
    const result = await action({ name: values.name, imageUrl: images[0] || undefined });
    if (result.success) {
      toast(initial?.name ? "Categoría actualizada correctamente" : result.message, "success");
    }
    reset(values);
    setEditing(false);
    router.refresh();
  }

  function cancelEdit() {
    reset({ name: initial?.name ?? "" });
    setImages(initial?.imageUrl ? [initial.imageUrl] : []);
    setEditing(false);
  }

  if (compact && initial) {
    if (!editing) {
      return (
        <IconButton aria-label={`Editar ${initial.name}`} onClick={() => setEditing(true)}>
          <Pencil className="h-4 w-4" />
        </IconButton>
      );
    }

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
        <ImageManager images={images} onChange={setImages} max={1} label="" />
        <div>
          <Input
            autoFocus
            {...register("name")}
            aria-label="Nombre de categoría"
            aria-invalid={Boolean(errors.name)}
            className="w-40"
          />
          <FieldError message={errors.name?.message} />
        </div>
        <IconButton type="submit" disabled={isSubmitting} aria-label="Guardar nombre">
          <Check className="h-4 w-4" />
        </IconButton>
        <IconButton aria-label="Cancelar edición" onClick={cancelEdit}>
          <X className="h-4 w-4" />
        </IconButton>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div className="sm:self-start">
        <Label htmlFor="cat-name">Nombre</Label>
        <Input id="cat-name" {...register("name")} placeholder="Ej: Pinturas" />
        <FieldError message={errors.name?.message} />
        <p className="mt-1 text-xs text-muted-foreground">
          Usa un nombre claro y corto para la categoría.
        </p>
      </div>
      <div>
        <ImageManager
          images={images}
          onChange={setImages}
          max={1}
          label="Imagen de la categoría"
        />
      </div>
      <div className="flex items-end justify-end sm:col-span-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
