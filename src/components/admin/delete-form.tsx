"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { useToast } from "@/components/toast-provider";

type DeleteFormProps = {
  action: () => Promise<{ success: boolean; message: string }>;
  label: string;
  entity?: string;
  message?: string;
};

export function DeleteForm({ action, label, entity = "elemento", message }: DeleteFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  function close() {
    if (!pending) setConfirming(false);
  }

  async function handleConfirm() {
    setPending(true);
    try {
      const result = await action();
      if (result.success) {
        toast(message ?? result.message, "remove");
      }
      setConfirming(false);
      router.push("/admin");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <IconButton
        variant="destructive"
        aria-label={`Eliminar ${label}`}
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="h-4 w-4" />
      </IconButton>

      <Dialog
        open={confirming}
        onClose={close}
        title={`Eliminar ${entity}`}
        description={`Vas a eliminar "${label}". Esta acción no se puede deshacer.`}
        destructive
        footer={
          <>
            <Button variant="ghost" onClick={close} disabled={pending}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleConfirm} disabled={pending}>
              {pending ? "Eliminando…" : "Sí, eliminar"}
            </Button>
          </>
        }
      />
    </>
  );
}
